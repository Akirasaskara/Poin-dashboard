import { PrismaService } from '../prisma/prisma.service';
import { GatewayService } from '../gateway/gateway.service';
import { SubmitAnswerDto } from './dto/submit-answer.dto';
export declare class ScoresService {
    private prisma;
    private gatewayService;
    constructor(prisma: PrismaService, gatewayService: GatewayService);
    private calculatePoints;
    submitAnswer(dto: SubmitAnswerDto, submittedBy?: string): Promise<{
        scoreLog: {
            round: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                correctPoint: number;
                wrongPoint: number;
                emptyPoint: number;
                isActive: boolean;
            };
            team: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                schoolName: string | null;
                totalScore: number;
            };
        } & {
            id: string;
            createdAt: Date;
            teamId: string;
            roundId: string;
            answerType: import("@prisma/client").$Enums.AnswerType;
            pointsEarned: number;
            createdBy: string | null;
        };
        pointsEarned: number;
        leaderboard: {
            id: string;
            name: string;
            schoolName: string | null;
            totalScore: number;
            rank: number;
            answersCount: number;
        }[];
    }>;
    getLeaderboard(): Promise<{
        id: string;
        name: string;
        schoolName: string | null;
        totalScore: number;
        rank: number;
        answersCount: number;
    }[]>;
    getScoreLogs(teamId?: string, roundId?: string, limit?: number): Promise<({
        round: {
            id: string;
            name: string;
        };
        team: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        createdAt: Date;
        teamId: string;
        roundId: string;
        answerType: import("@prisma/client").$Enums.AnswerType;
        pointsEarned: number;
        createdBy: string | null;
    })[]>;
    deleteScoreLog(id: string): Promise<{
        message: string;
        deletedLog: {
            team: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                name: string;
                schoolName: string | null;
                totalScore: number;
            };
        } & {
            id: string;
            createdAt: Date;
            teamId: string;
            roundId: string;
            answerType: import("@prisma/client").$Enums.AnswerType;
            pointsEarned: number;
            createdBy: string | null;
        };
    }>;
    resetAllScores(): Promise<{
        message: string;
    }>;
    resetTeamScore(teamId: string): Promise<{
        message: string;
    }>;
    getStats(): Promise<{
        totalTeams: number;
        totalAnswers: number;
        correctAnswers: number;
        wrongAnswers: number;
        emptyAnswers: number;
    }>;
}
