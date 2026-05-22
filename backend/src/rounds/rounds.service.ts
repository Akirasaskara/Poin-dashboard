import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoundDto } from './dto/create-round.dto';
import { UpdateRoundDto } from './dto/update-round.dto';

// Default rounds sesuai spec proyek
export const DEFAULT_ROUNDS = [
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

@Injectable()
export class RoundsService {
  constructor(private prisma: PrismaService) {}

  async create(createRoundDto: CreateRoundDto) {
    const existing = await this.prisma.round.findUnique({
      where: { name: createRoundDto.name },
    });

    if (existing) {
      throw new ConflictException(
        `Round dengan nama "${createRoundDto.name}" sudah ada`,
      );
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

  async findOne(id: string) {
    const round = await this.prisma.round.findUnique({
      where: { id },
    });

    if (!round) {
      throw new NotFoundException(`Round dengan ID "${id}" tidak ditemukan`);
    }

    return round;
  }

  async update(id: string, updateRoundDto: UpdateRoundDto) {
    await this.findOne(id);

    if (updateRoundDto.name) {
      const existing = await this.prisma.round.findFirst({
        where: {
          name: updateRoundDto.name,
          NOT: { id },
        },
      });

      if (existing) {
        throw new ConflictException(
          `Round dengan nama "${updateRoundDto.name}" sudah ada`,
        );
      }
    }

    return this.prisma.round.update({
      where: { id },
      data: updateRoundDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.round.delete({ where: { id } });
  }

  async setActive(id: string) {
    await this.findOne(id);

    // Set semua non-active dulu, baru aktifkan yang dipilih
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
      throw new NotFoundException('Tidak ada round yang aktif saat ini');
    }

    return activeRound;
  }

  /**
   * Seed default rounds ke database jika belum ada
   */
  async seedDefaultRounds() {
    for (const roundData of DEFAULT_ROUNDS) {
      await this.prisma.round.upsert({
        where: { name: roundData.name },
        update: {},
        create: roundData,
      });
    }
    return this.findAll();
  }
}
