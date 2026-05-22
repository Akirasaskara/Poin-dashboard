import { RoundsService } from './rounds.service';
import { CreateRoundDto } from './dto/create-round.dto';
import { UpdateRoundDto } from './dto/update-round.dto';
export declare class RoundsController {
    private readonly roundsService;
    constructor(roundsService: RoundsService);
    create(createRoundDto: CreateRoundDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        correctPoint: number;
        wrongPoint: number;
        emptyPoint: number;
        isActive: boolean;
    }>;
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        correctPoint: number;
        wrongPoint: number;
        emptyPoint: number;
        isActive: boolean;
    }[]>;
    getActiveRound(): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        correctPoint: number;
        wrongPoint: number;
        emptyPoint: number;
        isActive: boolean;
    }>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        correctPoint: number;
        wrongPoint: number;
        emptyPoint: number;
        isActive: boolean;
    }>;
    update(id: string, updateRoundDto: UpdateRoundDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        correctPoint: number;
        wrongPoint: number;
        emptyPoint: number;
        isActive: boolean;
    }>;
    setActive(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        correctPoint: number;
        wrongPoint: number;
        emptyPoint: number;
        isActive: boolean;
    }>;
    remove(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        correctPoint: number;
        wrongPoint: number;
        emptyPoint: number;
        isActive: boolean;
    }>;
}
