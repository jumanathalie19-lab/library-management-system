import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async list(bookId: number) {
    const reviews = await this.prisma.review.findMany({
      where: { bookId },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    const average = reviews.length
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : null;
    return { average, count: reviews.length, reviews };
  }

  async create(bookId: number, userId: number, dto: CreateReviewDto) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) throw new NotFoundException(`Book ${bookId} not found`);

    const returned = await this.prisma.borrowRequest.findFirst({
      where: { bookId, userId, status: 'RETURNED' },
    });
    if (!returned) {
      throw new ForbiddenException('You can only review books you have borrowed and returned');
    }

    const existing = await this.prisma.review.findUnique({
      where: { bookId_userId: { bookId, userId } },
    });
    if (existing) throw new ConflictException('You already reviewed this book');

    return this.prisma.review.create({ data: { ...dto, bookId, userId } });
  }
}
