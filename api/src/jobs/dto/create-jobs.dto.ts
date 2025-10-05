import { IsDateString, IsIn, IsInt, IsNumber, IsOptional, IsPositive, IsString, Min } from 'class-validator';

export class CreateJobDto {
  @IsString() title: string;
  @IsString() description: string;
  @IsOptional() @IsString() locationText?: string;
  @IsDateString() dateFrom: string;
  @IsDateString() dateTo: string;
  @IsInt() @Min(1) hours: number;
  @IsNumber() @IsPositive() grossAmount: number;

  @IsIn(['service_25','creative_40','agri_60'])
  incomeCategory: 'service_25'|'creative_40'|'agri_60';
}
