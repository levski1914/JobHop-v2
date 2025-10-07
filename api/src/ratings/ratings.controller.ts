import { Controller, Post, Body, Get, Query, Req } from '@nestjs/common';
import { RatingsService } from './ratings.service';

@Controller('ratings')
export class RatingsController {
  constructor(private readonly service: RatingsService) {}

  @Post()
  async create(@Body() body, @Req() req) {
    return this.service.create(req.user._id, body);
  }

  @Get()
  async get(@Query('userId') userId: string) {
    return this.service.getForUser(userId);
  }
}
