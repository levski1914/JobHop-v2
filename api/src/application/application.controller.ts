import { Controller, Post, Get, Patch, Param, Body, Req } from '@nestjs/common';
import { ApplicationsService } from './application.service';
import { CreateApplicationDto } from './dto/create-application.dto';

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly service: ApplicationsService) {}

  @Post(':jobId/apply')
  async apply(@Param('jobId') jobId: string, @Req() req) {
    return this.service.apply(jobId, req.user._id);
  }

  @Get('/job/:jobId')
  async byJob(@Param('jobId') jobId: string) {
    return this.service.findByJob(jobId);
  }

  @Patch('/:id/status')
  async setStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.service.updateStatus(id, body.status);
  }
}
