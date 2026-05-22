import { PartialType } from '@nestjs/mapped-types';
import { CreateTeamDto } from './create-team.dto';

// eslint-disable-next-line @typescript-eslint/no-unsafe-call
export class UpdateTeamDto extends PartialType(CreateTeamDto) {}
