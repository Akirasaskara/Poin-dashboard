import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';

@Injectable()
export class TeamsService {
  constructor(private prisma: PrismaService) {}

  async create(createTeamDto: CreateTeamDto) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const existing = await this.prisma.team.findUnique({
      where: { name: createTeamDto.name },
    });

    if (existing) {
      throw new ConflictException(
        `Tim dengan nama "${createTeamDto.name}" sudah ada`,
      );
    }

    return this.prisma.team.create({
      data: {
        name: createTeamDto.name,
        schoolName: createTeamDto.schoolName,
      },
    });
  }

  async findAll() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.prisma.team.findMany({
      orderBy: { totalScore: 'desc' },
      include: {
        _count: {
          select: { scoreLogs: true },
        },
      },
    });
  }

  async findOne(id: string) {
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
      throw new NotFoundException(`Tim dengan ID "${id}" tidak ditemukan`);
    }

    return team;
  }

  async update(id: string, updateTeamDto: UpdateTeamDto) {
    await this.findOne(id);

    if (updateTeamDto.name) {
      const existing = await this.prisma.team.findFirst({
        where: {
          name: updateTeamDto.name,
          NOT: { id },
        },
      });

      if (existing) {
        throw new ConflictException(
          `Tim dengan nama "${updateTeamDto.name}" sudah ada`,
        );
      }
    }

    return this.prisma.team.update({
      where: { id },
      data: updateTeamDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.team.delete({ where: { id } });
  }

  async resetScore(id: string) {
    await this.findOne(id);

    // Hapus semua score logs tim ini lalu reset totalScore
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
}
