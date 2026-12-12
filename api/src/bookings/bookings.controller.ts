import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

const currentUserId = (req: Request) =>
  (req.user as { userId: number }).userId;

@Controller()
export class BookingsController {
  constructor(private service: BookingsService) {}

  @Get('spaces')
  listSpaces() {
    return this.service.listSpaces();
  }

  @Post('bookings')
  @UseGuards(JwtAuthGuard)
  create(@Req() req: Request, @Body() dto: CreateBookingDto) {
    return this.service.create(currentUserId(req), dto);
  }

  @Get('bookings/mine')
  @UseGuards(JwtAuthGuard)
  findMine(@Req() req: Request) {
    return this.service.findMine(currentUserId(req));
  }

  @Get('admin/bookings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('LIBRARIAN')
  findAll(@Query('date') date?: string) {
    return this.service.findAll(date);
  }

  @Patch('admin/bookings/:id/cancel')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('LIBRARIAN')
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.service.cancel(id);
  }
}
