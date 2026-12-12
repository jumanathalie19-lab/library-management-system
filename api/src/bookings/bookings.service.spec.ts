import { BadRequestException, ConflictException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { BookingsService } from './bookings.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BookingsService.create', () => {
  let service: BookingsService;
  const prisma = {
    space: { findUnique: jest.fn() },
    booking: { findFirst: jest.fn(), create: jest.fn() },
  };
  const dto = { spaceId: 1, date: '2026-12-20', startTime: '10:00', endTime: '11:00' };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [BookingsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(BookingsService);
    prisma.space.findUnique.mockResolvedValue({ id: 1 });
  });

  it('rejects an overlapping booking with ConflictException', async () => {
    prisma.booking.findFirst.mockResolvedValue({ id: 9 });
    await expect(service.create(5, dto)).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it('creates a booking when there is no overlap', async () => {
    prisma.booking.findFirst.mockResolvedValue(null);
    prisma.booking.create.mockResolvedValue({ id: 1 });
    await service.create(5, dto);
    expect(prisma.booking.create).toHaveBeenCalled();
  });

  it('checks overlap with start < newEnd and end > newStart on confirmed bookings', async () => {
    prisma.booking.findFirst.mockResolvedValue(null);
    prisma.booking.create.mockResolvedValue({ id: 1 });
    await service.create(5, dto);
    expect(prisma.booking.findFirst).toHaveBeenCalledWith({
      where: expect.objectContaining({
        status: 'CONFIRMED',
        startTime: { lt: '11:00' },
        endTime: { gt: '10:00' },
      }),
    });
  });

  it('rejects an end time before the start time', async () => {
    await expect(
      service.create(5, { ...dto, startTime: '12:00', endTime: '11:00' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
