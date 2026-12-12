import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowStatusDto } from './dto/update-borrow-status.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const ACTIVE: BorrowStatus[] = ['REQUESTED', 'APPROVED', 'BORROWED', 'OVERDUE'];

const TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  REQUESTED: ['APPROVED', 'CANCELLED'],
  APPROVED: ['BORROWED', 'CANCELLED'],
  BORROWED: ['RETURNED', 'OVERDUE'],
  OVERDUE: ['RETURNED'],
  RETURNED: [],
  CANCELLED: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const ids = [...new Set(dto.bookIds)];

    const books = await this.prisma.book.findMany({
      where: { id: { in: ids } },
    });
    if (books.length !== ids.length) {
      throw new NotFoundException('One or more books were not found');
    }

    const unavailable = books.filter((b) => b.availableCopies < 1);
    if (unavailable.length) {
      throw new BadRequestException(
        `No copies available: ${unavailable.map((b) => b.title).join(', ')}`,
      );
    }

    const existing = await this.prisma.borrowRequest.findMany({
      where: { userId, bookId: { in: ids }, status: { in: ACTIVE } },
    });
    if (existing.length) {
      throw new ConflictException(
        `You already have an open request for: ${existing
          .map((r) => r.bookTitle)
          .join(', ')}`,
      );
    }

    return this.prisma.$transaction(
      books.map((b) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId: b.id,
            bookTitle: b.title,
            bookAuthor: b.author,
          },
        }),
      ),
    );
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
    });
  }

  findAll(status?: string) {
    const valid = Object.values(BorrowStatus) as string[];
    if (status && !valid.includes(status)) {
      throw new BadRequestException(`status must be one of: ${valid.join(', ')}`);
    }
    return this.prisma.borrowRequest.findMany({
      where: status ? { status: status as BorrowStatus } : {},
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowStatusDto) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`);

    if (!TRANSITIONS[request.status].includes(dto.status)) {
      throw new BadRequestException(
        `Cannot change status from ${request.status} to ${dto.status}`,
      );
    }

    const now = new Date();

    return this.prisma.$transaction(async (tx) => {
      const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };

      if (dto.status === 'BORROWED') {
        const taken = await tx.book.updateMany({
          where: { id: request.bookId, availableCopies: { gt: 0 } },
          data: { availableCopies: { decrement: 1 } },
        });
        if (taken.count === 0) {
          throw new ConflictException('No copies available to lend');
        }
        data.dueDate = new Date(now.getTime() + LOAN_DAYS * 24 * 60 * 60 * 1000);
      }

      if (dto.status === 'RETURNED') {
        data.returnDate = now;
        data.fineAmount = request.dueDate
          ? calculateFine(request.dueDate, now)
          : 0;
        await tx.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      return tx.borrowRequest.update({ where: { id }, data });
    });
  }
}
