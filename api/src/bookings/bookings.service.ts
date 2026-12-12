import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  listSpaces() {
    return this.prisma.space.findMany({ orderBy: { name: 'asc' } });
  }

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('endTime must be after startTime');
    }

    const space = await this.prisma.space.findUnique({
      where: { id: dto.spaceId },
    });
    if (!space) throw new NotFoundException(`Space ${dto.spaceId} not found`);

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: dto.date,
        status: 'CONFIRMED',
        startTime: { lt: dto.endTime },
        endTime: { gt: dto.startTime },
      },
    });
    if (conflict) {
      throw new ConflictException('This space is already booked for that time');
    }

    return this.prisma.booking.create({
      data: { ...dto, userId },
      include: { space: true },
    });
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  findAll(date?: string) {
    return this.prisma.booking.findMany({
      where: date ? { date } : {},
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  async cancel(id: number) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException(`Booking ${id} not found`);
    return this.prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
  }
}
