import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    login(dto: LoginDto): Promise<{
        access_token: string;
        user: {
            id: string;
            username: string;
            role: string;
        };
    }>;
    validateUser(userId: string): Promise<{
        id: string;
        username: string;
        role: string;
    } | null>;
    createAdminUser(username: string, password: string): Promise<{
        id: string;
        username: string;
        role: string;
        createdAt: Date;
    }>;
}
