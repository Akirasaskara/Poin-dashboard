import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GatewayService } from '../gateway/gateway.service';
import { SubmitAnswerDto, AnswerType } from './dto/submit-answer.dto';

@Injectable()
export class ScoresService {
  constructor(
    private prisma: PrismaService,
    private gatewayService: GatewayService,
  ) {}

  /**
   * Hitung poin berdasarkan tipe jawaban dan aturan round
   * Ini adalah inti dari scoring logic
   */
  private calculatePoints(
    answerType: AnswerType,
    correctPoint: number,
    wrongPoint: number,
    emptyPoint: number,
  ): number {
    switch (answerType) {
      case AnswerType.CORRECT:
        return correctPoint;
      case AnswerType.WRONG:
        return wrongPoint;
      case AnswerType.EMPTY:
        return emptyPoint;
      default:
        return 0;
    }
  }

  /**
   * Submit jawaban tim — core endpoint
   * Flow:
   * 1. Validasi tim & round exist
   * 2. Hitung poin sesuai aturan round
   * 3. Simpan ScoreLog
   * 4. Update totalScore tim (cached field untuk performa)
   * 5. Get leaderboard terbaru
   * 6. Broadcast ke semua client via WebSocket
   */
  async submitAnswer(dto: SubmitAnswerDto, submittedBy?: string) {
    // 1. Validasi tim
    const team = await this.prisma.team.findUnique({
      where: { id: dto.teamId },
    });
    if (!team) {
      throw new NotFoundException(
        `Tim dengan ID "${dto.teamId}" tidak ditemukan`,
      );
    }

    // 2. Validasi round
    const round = await this.prisma.round.findUnique({
      where: { id: dto.roundId },
    });
    if (!round) {
      throw new NotFoundException(
        `Round dengan ID "${dto.roundId}" tidak ditemukan`,
      );
    }

    // 3. Hitung poin
    const pointsEarned = this.calculatePoints(
      dto.answerType,
      round.correctPoint,
      round.wrongPoint,
      round.emptyPoint,
    );

    // 4. Simpan log & update total score dalam satu transaksi
    const [scoreLog] = await this.prisma.$transaction([
      this.prisma.scoreLog.create({
        data: {
          teamId: dto.teamId,
          roundId: dto.roundId,
          answerType: dto.answerType,
          pointsEarned,
          createdBy: submittedBy ?? null,
        },
        include: {
          team: true,
          round: true,
        },
      }),
      this.prisma.team.update({
        where: { id: dto.teamId },
        data: { totalScore: { increment: pointsEarned } },
      }),
    ]);

    // 5. Ambil leaderboard terbaru setelah update
    const leaderboard = await this.getLeaderboard();

    // 6. Broadcast ke semua WebSocket client
    this.gatewayService.broadcastScoreSubmitted({
      teamId: team.id,
      teamName: team.name,
      roundName: round.name,
      answerType: dto.answerType,
      pointsEarned,
      totalScore: team.totalScore + pointsEarned,
    });

    this.gatewayService.broadcastLeaderboard(leaderboard);

    return {
      scoreLog,
      pointsEarned,
      leaderboard,
    };
  }

  /**
   * Ambil leaderboard terurut dari skor tertinggi
   * Rank otomatis berdasarkan urutan
   */
  async getLeaderboard() {
    const teams = await this.prisma.team.findMany({
      orderBy: [
        { totalScore: 'desc' },
        { createdAt: 'asc' }, // Tiebreaker: tim yang dibuat lebih awal
      ],
      include: {
        _count: {
          select: { scoreLogs: true },
        },
      },
    });

    return teams.map((team, index) => ({
      id: team.id,
      name: team.name,
      schoolName: team.schoolName,
      totalScore: team.totalScore,
      rank: index + 1,
      answersCount: team._count.scoreLogs,
    }));
  }

  /**
   * Ambil riwayat semua jawaban dengan filter optional
   */
  async getScoreLogs(teamId?: string, roundId?: string, limit: number = 100) {
    return this.prisma.scoreLog.findMany({
      where: {
        ...(teamId && { teamId }),
        ...(roundId && { roundId }),
      },
      include: {
        team: { select: { id: true, name: true } },
        round: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  /**
   * Hapus satu entri jawaban (undo)
   * Recalculate total score tim dari semua logs
   */
  async deleteScoreLog(id: string) {
    const log = await this.prisma.scoreLog.findUnique({
      where: { id },
      include: { team: true },
    });

    if (!log) {
      throw new NotFoundException(`Log jawaban tidak ditemukan`);
    }

    // Hapus log dan recalculate totalScore
    await this.prisma.$transaction(async (tx) => {
      await tx.scoreLog.delete({ where: { id } });

      // Hitung ulang total score dari semua log yang tersisa
      const remaining = await tx.scoreLog.aggregate({
        where: { teamId: log.teamId },
        _sum: { pointsEarned: true },
      });

      await tx.team.update({
        where: { id: log.teamId },
        data: { totalScore: remaining._sum.pointsEarned ?? 0 },
      });
    });

    // Broadcast leaderboard yang sudah diupdate
    const leaderboard = await this.getLeaderboard();
    this.gatewayService.broadcastLeaderboard(leaderboard);

    return { message: 'Entri jawaban berhasil dihapus', deletedLog: log };
  }

  /**
   * Reset semua skor — broadcast notifikasi ke display
   */
  async resetAllScores() {
    await this.prisma.$transaction([
      this.prisma.scoreLog.deleteMany({}),
      this.prisma.team.updateMany({ data: { totalScore: 0 } }),
    ]);

    const leaderboard = await this.getLeaderboard();
    this.gatewayService.broadcastScoreReset();
    this.gatewayService.broadcastLeaderboard(leaderboard);

    return { message: 'Semua score berhasil direset' };
  }

  /**
   * Reset skor satu tim saja
   */
  async resetTeamScore(teamId: string) {
    const team = await this.prisma.team.findUnique({ where: { id: teamId } });
    if (!team) throw new NotFoundException('Tim tidak ditemukan');

    await this.prisma.$transaction([
      this.prisma.scoreLog.deleteMany({ where: { teamId } }),
      this.prisma.team.update({
        where: { id: teamId },
        data: { totalScore: 0 },
      }),
    ]);

    const leaderboard = await this.getLeaderboard();
    this.gatewayService.broadcastLeaderboard(leaderboard);

    return { message: `Score tim "${team.name}" berhasil direset` };
  }

  /**
   * Statistik ringkasan untuk dashboard admin
   */
  async getStats() {
    const [totalTeams, totalAnswers, roundStats] = await Promise.all([
      this.prisma.team.count(),
      this.prisma.scoreLog.count(),
      this.prisma.scoreLog.groupBy({
        by: ['answerType'],
        _count: { id: true },
      }),
    ]);

    const stats = {
      CORRECT: 0,
      WRONG: 0,
      EMPTY: 0,
    };

    roundStats.forEach((s) => {
      stats[s.answerType] = s._count.id;
    });

    return {
      totalTeams,
      totalAnswers,
      correctAnswers: stats.CORRECT,
      wrongAnswers: stats.WRONG,
      emptyAnswers: stats.EMPTY,
    };
  }
}
