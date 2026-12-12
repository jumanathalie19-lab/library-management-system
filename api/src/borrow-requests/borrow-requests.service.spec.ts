import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { BorrowRequestsService } from './borrow-requests.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BorrowRequestsService.updateStatus', () => {
  let service: BorrowRequestsService;
  const prisma: any = {
    borrowRequest: { findUnique: jest.fn(), update: jest.fn() },
    book: { update: jest.fn(), updateMany: jest.fn() },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    prisma.$transaction.mockImplementation((cb: any) => cb(prisma));
    prisma.borrowRequest.update.mockImplementation(async (args: any) => args.data);
    const moduleRef = await Test.createTestingModule({
      providers: [BorrowRequestsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(BorrowRequestsService);
  });

  it('computes the fine on the server when a book is returned late', async () => {
    const dueDate = new Date(Date.now() - 2.5 * 24 * 60 * 60 * 1000);
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1, bookId: 7, status: 'BORROWED', dueDate,
    });
    const result: any = await service.updateStatus(1, { status: 'RETURNED' } as any);
    expect(result.fineAmount).toBe(30);
    expect(result.status).toBe('RETURNED');
  });

  it('charges no fine when returned on time', async () => {
    const dueDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1, bookId: 7, status: 'BORROWED', dueDate,
    });
    const result: any = await service.updateStatus(1, { status: 'RETURNED' } as any);
    expect(result.fineAmount).toBe(0);
  });

  it('rejects an invalid status jump', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1, bookId: 7, status: 'REQUESTED', dueDate: null,
    });
    await expect(
      service.updateStatus(1, { status: 'RETURNED' } as any),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
