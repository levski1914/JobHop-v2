import { IsNotEmpty } from 'class-validator';

export class CreateApplicationDto {
  @IsNotEmpty() jobId: string;
}
