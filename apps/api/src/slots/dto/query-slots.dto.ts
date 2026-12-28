import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { SlotStatus } from '../schemas/slot.schema.js';
export class QuerySlotsDto {
  @ApiPropertyOptional({ default: 1 }) @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @ApiPropertyOptional({ default: 10 }) @IsOptional() @Type(() => Number) @IsInt() @Min(1) limit = 10;
  @ApiPropertyOptional() @IsOptional() @IsString() serviceType?: string;
  @ApiPropertyOptional({ enum: SlotStatus }) @IsOptional() @IsEnum(SlotStatus) status?: SlotStatus;
  @ApiPropertyOptional() @IsOptional() @IsString() clinicName?: string;
}
