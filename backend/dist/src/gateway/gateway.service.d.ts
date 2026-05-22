export interface LeaderboardEntry {
    id: string;
    name: string;
    schoolName: string | null;
    totalScore: number;
    rank: number;
    answersCount: number;
}
export interface ScoreSubmittedEvent {
    teamId: string;
    teamName: string;
    roundName: string;
    answerType: 'CORRECT' | 'WRONG' | 'EMPTY';
    pointsEarned: number;
    totalScore: number;
}
export declare class GatewayService {
    private gateway;
    setGateway(gateway: any): void;
    broadcastLeaderboard(leaderboard: LeaderboardEntry[]): void;
    broadcastScoreSubmitted(event: ScoreSubmittedEvent): void;
    broadcastActiveRound(round: any): void;
    broadcastScoreReset(): void;
}
