import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { UpdateProfileDto } from './dto/update-user.dto';
import { Public } from 'src/auth/public.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Public()
  @Post()
  async create(@Body() dto: CreateUserDto) {
    const user = await this.users.createWithProfile(
      dto.email,
      dto.password,
      dto.role ?? 'worker',
      dto.name,
    );
    return { id: user._id, email: user.email, role: user.role };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Req() req: any) {
    const profile = await this.users.getProfile(req.user.sub);
    return {
      userId: req.user.sub,
      email: req.user.email,
      role: req.user.role,
      profile,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  async updateMe(@Req() req: any, @Body() dto: UpdateProfileDto) {
    const profile = await this.users.updateProfile(req.user.sub, dto);
    return { ok: true, profile };
  }
}
