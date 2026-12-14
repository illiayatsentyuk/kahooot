import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";
import {
  ANSWER_SLOT_COUNT,
  MAX_QUESTIONS,
  TIME_LIMITS,
} from "../game.constants";
import type { TimeLimit } from "../game.types";

const PIN_PATTERN = /^\d{6}$/;

const trim = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

export class QuestionDto {
  @Transform(trim)
  @IsString()
  @Length(1, 120)
  text!: string;

  @IsArray()
  @ArrayMinSize(ANSWER_SLOT_COUNT)
  @ArrayMaxSize(ANSWER_SLOT_COUNT)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  options!: string[];

  @IsInt()
  @Min(0)
  @Max(ANSWER_SLOT_COUNT - 1)
  correctIndex!: number;

  @IsIn(TIME_LIMITS)
  timeLimit!: TimeLimit;
}

export class CreateRoomDto {
  @Transform(trim)
  @IsString()
  @Length(1, 80)
  title!: string;

  @Transform(trim)
  @IsString()
  @MaxLength(20)
  className!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_QUESTIONS)
  @ValidateNested({ each: true })
  @Type(() => QuestionDto)
  questions!: QuestionDto[];
}

export class RoomPinDto {
  @Matches(PIN_PATTERN)
  pin!: string;
}

export class ResumeHostDto extends RoomPinDto {
  @IsUUID()
  hostToken!: string;
}

export class SetJoinClosedDto {
  @IsBoolean()
  isClosed!: boolean;
}

export class KickPlayerDto {
  @IsUUID()
  playerId!: string;
}

export class PlayerProfileDto {
  @Transform(trim)
  @IsString()
  @Length(1, 30)
  firstName!: string;

  @Transform(trim)
  @IsString()
  @Length(1, 30)
  lastName!: string;

  @Transform(trim)
  @IsString()
  @MaxLength(10)
  className!: string;
}

export class JoinRoomDto extends PlayerProfileDto {
  @Matches(PIN_PATTERN)
  pin!: string;
}

export class ResumePlayerDto extends RoomPinDto {
  @IsUUID()
  playerId!: string;

  @IsUUID()
  playerToken!: string;
}

export class SubmitAnswerDto {
  @IsInt()
  @Min(0)
  @Max(ANSWER_SLOT_COUNT - 1)
  optionIndex!: number;
}
