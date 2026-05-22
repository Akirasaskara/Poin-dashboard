import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
  ParseUUIDPipe,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ScoresService } from './scores.service';
import { SubmitAnswerDto } from './dto/submit-answer.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('scores')
export class ScoresController {
  constructor(private readonly scoresService: ScoresService) {}

  /**
   * Submit jawaban tim — endpoint paling sering dipanggil
   * Harus authenticated agar hanya admin/operator yang bisa input
   */
  @Post('submit')
  @UseGuards(JwtAuthGuard)
  submitAnswer(
    @Body() submitAnswerDto: SubmitAnswerDto,

    @Request() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const userId = req.user?.id;
    return this.scoresService.submitAnswer(
      submitAnswerDto,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      userId,
    );
  }

  /**
   * Leaderboard — public agar TV display bisa polling jika WS putus
   */
  @Get('leaderboard')
  getLeaderboard() {
    return this.scoresService.getLeaderboard();
  }

  /**
   * Stats ringkasan untuk dashboard admin
   */
  @Get('stats')
  @UseGuards(JwtAuthGuard)
  getStats() {
    return this.scoresService.getStats();
  }

  /**
   * Riwayat jawaban dengan filter opsional
   */
  @Get('logs')
  @UseGuards(JwtAuthGuard)
  getScoreLogs(
    @Query('teamId') teamId?: string,
    @Query('roundId') roundId?: string,
    @Query('limit', new DefaultValuePipe(100), ParseIntPipe) limit?: number,
  ) {
    return this.scoresService.getScoreLogs(teamId, roundId, limit);
  }

  /**
   * Hapus satu log jawaban (fitur undo)
   */
  @Delete('logs/:id')
  @UseGuards(JwtAuthGuard)
  deleteScoreLog(@Param('id', ParseUUIDPipe) id: string) {
    return this.scoresService.deleteScoreLog(id);
  }

  /**
   * Reset semua skor
   */
  @Post('reset-all')
  @UseGuards(JwtAuthGuard)
  resetAllScores() {
    return this.scoresService.resetAllScores();
  }

  /**
   * Reset skor satu tim
   */
  @Post('reset-team/:teamId')
  @UseGuards(JwtAuthGuard)
  resetTeamScore(@Param('teamId', ParseUUIDPipe) teamId: string) {
    return this.scoresService.resetTeamScore(teamId);
  }
}
