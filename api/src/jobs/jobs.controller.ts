import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-jobs.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { Roles } from 'src/auth/roles.decorator';
import { Public } from 'src/auth/public.decorator';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Public()
  @Get()
  list() {
    return this.jobs.findOpen();
  }

  @UseGuards(JwtAuthGuard)
  @Roles('employer')
  @Post()
  create(@Req() req: any, @Body() dto: CreateJobDto) {
    const uid = req.user?._id ?? req.user?.sub ?? req.user?.id;
    return this.jobs.create(uid, dto);
  }

  // 👉 ПО-СПЕЦИФИЧНИЯТ РУТ ПРЕДИ ПАРАМЕТРИЗИРАНИЯ
  @UseGuards(JwtAuthGuard)
  @Roles('employer')
  @Get('me')
  myJobs(@Req() req: any) {
    const uid = req.user?._id ?? req.user?.sub ?? req.user?.id;
    return this.jobs.findByEmployer(uid);
  }

  @Public()
  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.jobs.findById(id);
  }
}
