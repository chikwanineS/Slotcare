import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsString } from 'class-validator';
export class CreateSlotDto {
  @ApiProperty() @IsString() clinicName: string;
  @ApiProperty() @IsString() serviceType: string;
  @ApiProperty({ format: 'date-time' }) @IsDateString() startsAt: string;
}
