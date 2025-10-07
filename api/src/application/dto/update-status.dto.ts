import { IsIn } from 'class-validator';
export class UpdateStatusDto {
  @IsIn(['accepted', 'rejected', 'completed', 'cancelled'])
  status: 'accepted' | 'rejected' | 'completed' | 'cancelled';
}
