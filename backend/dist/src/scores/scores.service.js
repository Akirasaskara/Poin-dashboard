"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScoresService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const gateway_service_1 = require("../gateway/gateway.service");
const submit_answer_dto_1 = require("./dto/submit-answer.dto");
let ScoresService = class ScoresService {
    prisma;
    gatewayService;
    constructor(prisma, gatewayService) {
        this.prisma = prisma;
        this.gatewayService = gatewayService;
    }
    calculatePoints(answerType, correctPoint, wrongPoint, emptyPoint) {
        switch (answerType) {
            case submit_answer_dto_1.AnswerType.CORRECT:
                return correctPoint;
            case submit_answer_dto_1.AnswerType.WRONG:
                return wrongPoint;
            case submit_answer_dto_1.AnswerType.EMPTY:
                return emptyPoint;
            default:
                return 0;
        }
    }
    async submitAnswer(dto, submittedBy) {
        const team = await this.prisma.team.findUnique({
            where: { id: dto.teamId },
        });
        if (!team) {
            throw new common_1.NotFoundException(`Tim dengan ID "${dto.teamId}" tidak ditemukan`);
        }
        const round = await this.prisma.round.findUnique({
            where: { id: dto.roundId },
        });
        if (!round) {
            throw new common_1.NotFoundException(`Round dengan ID "${dto.roundId}" tidak ditemukan`);
        }
        const pointsEarned = this.calculatePoints(dto.answerType, round.correctPoint, round.wrongPoint, round.emptyPoint);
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
        const leaderboard = await this.getLeaderboard();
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
    async getLeaderboard() {
        const teams = await this.prisma.team.findMany({
            orderBy: [
                { totalScore: 'desc' },
                { createdAt: 'asc' },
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
    async getScoreLogs(teamId, roundId, limit = 100) {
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
    async deleteScoreLog(id) {
        const log = await this.prisma.scoreLog.findUnique({
            where: { id },
            include: { team: true },
        });
        if (!log) {
            throw new common_1.NotFoundException(`Log jawaban tidak ditemukan`);
        }
        await this.prisma.$transaction(async (tx) => {
            await tx.scoreLog.delete({ where: { id } });
            const remaining = await tx.scoreLog.aggregate({
                where: { teamId: log.teamId },
                _sum: { pointsEarned: true },
            });
            await tx.team.update({
                where: { id: log.teamId },
                data: { totalScore: remaining._sum.pointsEarned ?? 0 },
            });
        });
        const leaderboard = await this.getLeaderboard();
        this.gatewayService.broadcastLeaderboard(leaderboard);
        return { message: 'Entri jawaban berhasil dihapus', deletedLog: log };
    }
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
    async resetTeamScore(teamId) {
        const team = await this.prisma.team.findUnique({ where: { id: teamId } });
        if (!team)
            throw new common_1.NotFoundException('Tim tidak ditemukan');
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
};
exports.ScoresService = ScoresService;
exports.ScoresService = ScoresService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        gateway_service_1.GatewayService])
], ScoresService);
//# sourceMappingURL=scores.service.js.map