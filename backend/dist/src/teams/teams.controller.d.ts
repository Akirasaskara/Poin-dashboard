import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
export declare class TeamsController {
    private readonly teamsService;
    constructor(teamsService: TeamsService);
    create(createTeamDto: CreateTeamDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        schoolName: string | null;
        totalScore: number;
    }>;
    findAll(): Promise<({
        _count: {
            scoreLogs: number;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        schoolName: string | null;
        totalScore: number;
    })[]>;
    findOne(id: string): Promise<{
        scoreLogs: ({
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
        } & {
            id: string;
            createdAt: Date;
            teamId: string;
            roundId: string;
            answerType: import("@prisma/client").$Enums.AnswerType;
            pointsEarned: number;
            createdBy: string | null;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        schoolName: string | null;
        totalScore: number;
    }>;
    update(id: string, updateTeamDto: UpdateTeamDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        schoolName: string | null;
        totalScore: number;
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        schoolName: string | null;
        totalScore: number;
    }>;
    resetScore(id: string): Promise<{
        message: string;
    }>;
    resetAllScores(): Promise<{
        message: string;
    }>;
}
