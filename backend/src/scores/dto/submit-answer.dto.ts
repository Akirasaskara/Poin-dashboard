import { IsNotEmpty, IsEnum, IsUUID } from 'class-validator';

export enum AnswerType {
  CORRECT = 'CORRECT',
  WRONG = 'WRONG',
  EMPTY = 'EMPTY',
}

export class SubmitAnswerDto {
  @IsUUID()
  @IsNotEmpty()
  teamId: string;

  @IsUUID()
  @IsNotEmpty()
  roundId: string;

  @IsEnum(AnswerType)
  @IsNotEmpty()
  answerType: AnswerType;
}
