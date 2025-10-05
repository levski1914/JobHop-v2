import { IsBoolean, IsIn, IsOptional } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsBoolean()
  isStudentFullTime?: boolean;

  @IsOptional()
  @IsBoolean()
  insuredElsewhere?: boolean;

  @IsOptional()
  @IsIn(['service_25_npr', 'authors_40_npr', 'agri_60_npr'])
  incomeTypeDefault?: 'service_25_npr' | 'authors_40_npr' | 'agri_60_npr';
}
