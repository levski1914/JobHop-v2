import { Body, Controller, Get,Param, Post, Req, UseGuards } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-jobs.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Roles } from 'src/auth/roles.decorator';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Get()
  list() {
    return this.jobs.findOpen();
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @Roles('employer')
  create(@Req() req: any, @Body() dto: CreateJobDto) {
    return this.jobs.create(req.user.sub, dto);
  }
  @Get(':id')
  getOne(@Param('id') id: string) {
  return this.jobs.findById(id);
}
}
