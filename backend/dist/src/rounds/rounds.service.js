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
exports.RoundsService = exports.DEFAULT_ROUNDS = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
exports.DEFAULT_ROUNDS = [
    {
        name: 'Knowledge Gate',
        correctPoint: 50,
        wrongPoint: -10,
        emptyPoint: 0,
    },
    {
        name: 'Speed Arena',
        correctPoint: 100,
        wrongPoint: -50,
        emptyPoint: 0,
    },
    {
        name: 'Survivor Battle',
        correctPoint: 200,
        wrongPoint: -100,
        emptyPoint: 0,
    },
];
let RoundsService = class RoundsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createRoundDto) {
        const existing = await this.prisma.round.findUnique({
            where: { name: createRoundDto.name },
        });
        if (existing) {
            throw new common_1.ConflictException(`Round dengan nama "${createRoundDto.name}" sudah ada`);
        }
        return this.prisma.round.create({
            data: {
                name: createRoundDto.name,
                correctPoint: createRoundDto.correctPoint,
                wrongPoint: createRoundDto.wrongPoint,
                emptyPoint: createRoundDto.emptyPoint ?? 0,
                isActive: createRoundDto.isActive ?? true,
            },
        });
    }
    async findAll() {
        return this.prisma.round.findMany({
            orderBy: { createdAt: 'asc' },
        });
    }
    async findOne(id) {
        const round = await this.prisma.round.findUnique({
            where: { id },
        });
        if (!round) {
            throw new common_1.NotFoundException(`Round dengan ID "${id}" tidak ditemukan`);
        }
        return round;
    }
    async update(id, updateRoundDto) {
        await this.findOne(id);
        if (updateRoundDto.name) {
            const existing = await this.prisma.round.findFirst({
                where: {
                    name: updateRoundDto.name,
                    NOT: { id },
                },
            });
            if (existing) {
                throw new common_1.ConflictException(`Round dengan nama "${updateRoundDto.name}" sudah ada`);
            }
        }
        return this.prisma.round.update({
            where: { id },
            data: updateRoundDto,
        });
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.round.delete({ where: { id } });
    }
    async setActive(id) {
        await this.findOne(id);
        await this.prisma.$transaction([
            this.prisma.round.updateMany({ data: { isActive: false } }),
            this.prisma.round.update({
                where: { id },
                data: { isActive: true },
            }),
        ]);
        return this.findOne(id);
    }
    async getActiveRound() {
        const activeRound = await this.prisma.round.findFirst({
            where: { isActive: true },
        });
        if (!activeRound) {
            throw new common_1.NotFoundException('Tidak ada round yang aktif saat ini');
        }
        return activeRound;
    }
    async seedDefaultRounds() {
        for (const roundData of exports.DEFAULT_ROUNDS) {
            await this.prisma.round.upsert({
                where: { name: roundData.name },
                update: {},
                create: roundData,
            });
        }
        return this.findAll();
    }
};
exports.RoundsService = RoundsService;
exports.RoundsService = RoundsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], RoundsService);
//# sourceMappingURL=rounds.service.js.map