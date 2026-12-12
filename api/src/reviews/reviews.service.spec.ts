import { ConflictException, ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ReviewsService } from './reviews.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ReviewsService.create', () => {
  let service: ReviewsService;
  const prisma = {
    book: { findUnique: jest.fn() },
    borrowRequest: { findFirst: jest.fn() },
    review: { findUnique: jest.fn(), create: jest.fn() },
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [ReviewsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(ReviewsService);
    prisma.book.findUnique.mockResolvedValue({ id: 1 });
  });

  it('blocks reviews from users who never returned the book', async () => {
    prisma.borrowRequest.findFirst.mockResolvedValue(null);
    await expect(service.create(1, 5, { rating: 5 })).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('blocks a second review of the same book', async () => {
    prisma.borrowRequest.findFirst.mockResolvedValue({ id: 1 });
    prisma.review.findUnique.mockResolvedValue({ id: 3 });
    await expect(service.create(1, 5, { rating: 4 })).rejects.toBeInstanceOf(ConflictException);
  });

  it('creates a review for a returned book', async () => {
    prisma.borrowRequest.findFirst.mockResolvedValue({ id: 1 });
    prisma.review.findUnique.mockResolvedValue(null);
    prisma.review.create.mockResolvedValue({ id: 1 });
    await service.create(1, 5, { rating: 4, comment: 'Great' });
    expect(prisma.review.create).toHaveBeenCalled();
  });
});
