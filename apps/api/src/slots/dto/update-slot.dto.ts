import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CreateSlotDto } from './create-slot.dto.js';
import { SlotStatus } from '../schemas/slot.schema.js';
export class UpdateSlotDto extends PartialType(CreateSlotDto) {
  @ApiPropertyOptional({ enum: SlotStatus }) @IsOptional() @IsEnum(SlotStatus) status?: SlotStatus;
}
