import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';

async function verifyToken(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as { id: string };
    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    return user;
  } catch (error) {
    return null;
  }
}

// GET all bookings for current user
export async function GET(request: NextRequest) {
  try {
    const user = await verifyToken(request);
    if (!user) return NextResponse.json({ success: false, message: 'Not authorized' }, { status: 401 });

    const bookings = await prisma.booking.findMany({
      where: { userId: user.id },
      include: {
        stadium: {
          select: { name: true, address: true, phone: true, photos: true, price: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, data: bookings });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

// POST create booking(s) — supports multiple time slots
export async function POST(request: NextRequest) {
  try {
    const user = await verifyToken(request);
    if (!user) return NextResponse.json({ success: false, message: 'Please sign in to book a field' }, { status: 401 });

    const { stadiumId, date, timeSlots } = await request.json();

    if (!stadiumId || !date || !timeSlots || timeSlots.length === 0) {
      return NextResponse.json({ success: false, message: 'Stadium, date, and at least one time slot are required' }, { status: 400 });
    }

    // Check if any slot is already booked
    const existing = await prisma.booking.findMany({
      where: { stadiumId, date, timeSlot: { in: timeSlots }, status: 'confirmed' }
    });

    if (existing.length > 0) {
      const taken = existing.map(b => b.timeSlot).join(', ');
      return NextResponse.json({ success: false, message: `These slots are already booked: ${taken}` }, { status: 400 });
    }

    // Create a booking for each slot
    const bookings = [];
    for (const slot of timeSlots) {
      const booking = await prisma.booking.create({
        data: { stadiumId, date, timeSlot: slot, userId: user.id, status: 'confirmed' }
      });
      bookings.push(booking);
    }

    // Update stadium booked_hours to include these new slots
    const stadium = await prisma.stadium.findUnique({ where: { id: stadiumId } });
    if (stadium) {
      const currentBooked = stadium.booked_hours || [];
      const newBooked = [...new Set([...currentBooked, ...timeSlots])];
      await prisma.stadium.update({
        where: { id: stadiumId },
        data: { booked_hours: newBooked }
      });
    }

    return NextResponse.json({ success: true, data: bookings }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
