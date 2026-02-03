import { IsNotEmpty, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MarkPaidDto {
  @ApiProperty({ example: '2024-02-15T10:30:00.000Z' })
  @IsNotEmpty()
  @IsDateString()
  paidDate: string;
}
