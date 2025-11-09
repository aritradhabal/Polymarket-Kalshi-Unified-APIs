import {
  Matches,
  IsOptional,
  IsString,
  IsNumber,
  Max,
  Min,
  IsEnum,
  IsInt,
  IsArray,
  IsUrl,
  ValidateNested,
  IsBoolean,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum MarketStatus {
  OPEN = 'open',
  CLOSED = 'closed',
}

export class GetMarketsDto {
  @IsOptional()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  market_slug: string[];

  @IsOptional()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  event_slug: string[];

  @IsOptional()
  @Matches(/^0x/, { each: true })
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  condition_id: string[];

  @IsOptional()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  tags: string[];

  @IsOptional()
  @IsEnum(MarketStatus)
  status?: MarketStatus | null;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  min_volume?: number | null;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 10;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset = 0;
}

export class MarketSideDto {
  @IsString()
  id: string;

  @IsString()
  label: string;
}

export class MarketDto {
  @IsString()
  @IsNotEmpty()
  market_slug: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  condition_id: string;

  @IsInt()
  @IsNotEmpty()
  start_time: number;

  @IsInt()
  @IsNotEmpty()
  end_time: number;

  @IsOptional()
  @IsInt()
  completed_time?: number | null;

  @IsOptional()
  @IsInt()
  close_time?: number | null;

  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  tags: string[];

  @IsNumber()
  volume_1_week: number;

  @IsNumber()
  volume_1_month: number;

  @IsNumber()
  volume_1_year: number;

  @IsNumber()
  volume_total: number;

  @IsUrl()
  resolution_source: string;

  @IsUrl()
  image: string;

  @ValidateNested()
  @Type(() => MarketSideDto)
  side_a: MarketSideDto;

  @ValidateNested()
  @Type(() => MarketSideDto)
  side_b: MarketSideDto;

  @IsOptional()
  @IsString()
  winning_side?: string | null;

  @IsEnum(MarketStatus)
  status: MarketStatus;
}

export class PaginationDto {
  @IsInt()
  limit: number;
  @IsInt()
  offset: number;
  @IsInt()
  total: number;
  @IsBoolean()
  has_more: boolean;
}

export class GetMarketsResponseDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MarketDto)
  markets: MarketDto[];

  @ValidateNested()
  @Type(() => PaginationDto)
  pagination: PaginationDto;
}
