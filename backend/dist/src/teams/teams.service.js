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
exports.TeamsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let TeamsService = class TeamsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createTeamDto) {
        const existing = await this.prisma.team.findUnique({
            where: { name: createTeamDto.name },
        });
        if (existing) {
            throw new common_1.ConflictException(`Tim dengan nama "${createTeamDto.name}" sudah ada`);
        }
        return this.prisma.team.create({
            data: {
                name: createTeamDto.name,
                schoolName: createTeamDto.schoolName,
            },
        });
    }
    async findAll() {
        return this.prisma.team.findMany({
            orderBy: { totalScore: 'desc' },
            include: {
                _count: {
                    select: { scoreLogs: true },
                },
            },
        });
    }
    async findOne(id) {
        const team = await this.prisma.team.findUnique({
            where: { id },
            include: {
                scoreLogs: {
                    include: { round: true },
                    orderBy: { createdAt: 'desc' },
                    take: 50,
                },
            },
        });
        if (!team) {
            throw new common_1.NotFoundException(`Tim dengan ID "${id}" tidak ditemukan`);
        }
        return team;
    }
    async update(id, updateTeamDto) {
        await this.findOne(id);
        if (updateTeamDto.name) {
            const existing = await this.prisma.team.findFirst({
                where: {
                    name: updateTeamDto.name,
                    NOT: { id },
                },
            });
            if (existing) {
                throw new common_1.ConflictException(`Tim dengan nama "${updateTeamDto.name}" sudah ada`);
            }
        }
        return this.prisma.team.update({
            where: { id },
            data: updateTeamDto,
        });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.team.delete({ where: { id } });
    }
    async resetScore(id) {
        await this.findOne(id);
        await this.prisma.$transaction([
            this.prisma.scoreLog.deleteMany({ where: { teamId: id } }),
            this.prisma.team.update({
                where: { id },
                data: { totalScore: 0 },
            }),
        ]);
        return { message: `Score tim berhasil direset` };
    }
    async resetAllScores() {
        await this.prisma.$transaction([
            this.prisma.scoreLog.deleteMany({}),
            this.prisma.team.updateMany({ data: { totalScore: 0 } }),
        ]);
        return { message: 'Semua score berhasil direset' };
    }
};
exports.TeamsService = TeamsService;
exports.TeamsService = TeamsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TeamsService);
//# sourceMappingURL=teams.service.js.map