import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { RoundsService } from './rounds.service';
import { CreateRoundDto } from './dto/create-round.dto';
import { UpdateRoundDto } from './dto/update-round.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('rounds')
export class RoundsController {
  constructor(private readonly roundsService: RoundsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createRoundDto: CreateRoundDto) {
    return this.roundsService.create(createRoundDto);
  }

  // Public endpoint — frontend display juga butuh data round
  @Get()
  findAll() {
    return this.roundsService.findAll();
  }

  // Public endpoint — display TV butuh tahu round aktif
  @Get('active')
  getActiveRound() {
    return this.roundsService.getActiveRound();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.roundsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateRoundDto: UpdateRoundDto,
  ) {
    return this.roundsService.update(id, updateRoundDto);
  }

  @Post(':id/set-active')
  @UseGuards(JwtAuthGuard)
  setActive(@Param('id', ParseUUIDPipe) id: string) {
    return this.roundsService.setActive(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.roundsService.remove(id);
  }
}
