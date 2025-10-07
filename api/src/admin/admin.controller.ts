import { Body, Controller, Get, Put } from '@nestjs/common';
import { AdminService } from './admin.service';
import { Roles } from 'src/auth/roles.decorator';

@Controller('admin')
export class AdminController {
  constructor(private readonly svc: AdminService) {}
  @Roles('admin')
  @Get('config')
  get() {
    return this.svc.getConfig();
  }
  @Roles('admin')
  @Put('config')
  put(@Body() body: any) {
    return this.svc.update(body);
  }
}
