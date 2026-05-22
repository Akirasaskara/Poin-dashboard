import { PartialType } from '@nestjs/mapped-types';
import { CreateRoundDto } from './create-round.dto';

// eslint-disable-next-line @typescript-eslint/no-unsafe-call
export class UpdateRoundDto extends PartialType(CreateRoundDto) {}
