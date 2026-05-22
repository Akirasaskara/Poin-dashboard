/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';

// Interface untuk leaderboard entry yang dikirim ke semua client
export interface LeaderboardEntry {
  id: string;
  name: string;
  schoolName: string | null;
  totalScore: number;
  rank: number;
  answersCount: number;
}

// Interface untuk score event
export interface ScoreSubmittedEvent {
  teamId: string;
  teamName: string;
  roundName: string;
  answerType: 'CORRECT' | 'WRONG' | 'EMPTY';
  pointsEarned: number;
  totalScore: number;
}

@Injectable()
export class GatewayService {
  private gateway: any;

  setGateway(gateway: any) {
    this.gateway = gateway;
  }

  broadcastLeaderboard(leaderboard: LeaderboardEntry[]) {
    if (this.gateway) {
      this.gateway.broadcastLeaderboard(leaderboard);
    }
  }

  broadcastScoreSubmitted(event: ScoreSubmittedEvent) {
    if (this.gateway) {
      this.gateway.broadcastScoreSubmitted(event);
    }
  }

  broadcastActiveRound(round: any) {
    if (this.gateway) {
      this.gateway.broadcastActiveRound(round);
    }
  }

  broadcastScoreReset() {
    if (this.gateway) {
      this.gateway.broadcastScoreReset();
    }
  }
}
