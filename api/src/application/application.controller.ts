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
import { Public } from 'src/auth/public.decorator';
import { JwtAuthGuard } from 'src/auth/jwt.guard';
import { RolesGuard } from 'src/auth/roles.guard';
function uid(req: any) {
  return req.user?._id ?? req.user?.sub ?? req.user?.id;
}
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('applications')
export class ApplicationsController {
  constructor(private readonly service: ApplicationsService) {}

  @Roles('candidate')
  @Post(':jobId/apply')
  apply(@Param('jobId') jobId: string, @Req() req: any) {
    return this.service.apply(jobId, uid(req));
  }

  @Get('/job/:jobId')
  list(@Param('jobId') jobId: string) {
    return this.service.findByJob(jobId);
  }

  @Roles('employer')
  @UseGuards(JobOwnerGuard)
  @Patch(':id/status')
  setStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.service.setStatus(id, dto.status);
  }

  @Roles('candidate')
  @Get('me')
  myApplications(@Req() req: any) {
    const id = uid(req);
    // console.log('myApplications for user:', id);
    return this.service.findByCandidate(id);
  }
}
