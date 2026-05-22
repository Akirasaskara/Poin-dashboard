import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsBoolean,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class CreateRoundDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsInt()
  correctPoint: number;

  @IsInt()
  wrongPoint: number;

  @IsInt()
  @IsOptional()
  emptyPoint?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
