import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(private service: ReviewsService) {}

  @Get()
  list(@Param('bookId', ParseIntPipe) bookId: number) {
    return this.service.list(bookId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Param('bookId', ParseIntPipe) bookId: number,
    @Req() req: Request,
    @Body() dto: CreateReviewDto,
  ) {
    return this.service.create(bookId, (req.user as { userId: number }).userId, dto);
  }
}
