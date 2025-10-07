import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApplicationsService } from './application.service';
import { UpdateStatusDto } from './dto/update-status.dto';
import { Roles } from 'src/auth/roles.decorator';
import { JobOwnerGuard } from 'src/common/guards/job-owner.guard';

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly service: ApplicationsService) {}

  @Roles('candidate')
  @Post(':jobId/apply')
  apply(@Param('jobId') jobId: string, @Req() req: any) {
    return this.service.apply(jobId, req.user._id);
  }

  @Get('/job/:jobId')
  list(@Param('jobId') jobId: string) {
    return this.service.findByJob(jobId);
  }

  @Roles('employer')
  @UseGuards(JobOwnerGuard)
  @Patch(':id/status')
  setStatus(
    @Param('id') id: string,
    @Body() dto: UpdateStatusDto,
    @Req() req: any,
  ) {
    // req.jobOwnerId трябва да идва от guard/pipe, който валидира, че текущият user е employer-собственик на job-а.
    return this.service.setStatus(id, dto.status, req.user._id, req.jobOwnerId);
  }
}
