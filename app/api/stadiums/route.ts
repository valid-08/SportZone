import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';

async function verifyToken(request: Request) {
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

export async function GET() {
  try {
    const stadiums = await prisma.stadium.findMany({
      include: {
        reviews: true
      }
    });
    return NextResponse.json({ success: true, count: stadiums.length, data: stadiums }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await verifyToken(request);
    if (!user || user.role !== 'OWNER') {
      return NextResponse.json({ success: false, message: 'Not authorized. Must be an OWNER.' }, { status: 401 });
    }

    const body = await request.json();
    const { length, width, price, is_occupied, is_indoor, booked_hours, ...rest } = body;

    const stadiumData = {
      ...rest,
      length: length ? parseFloat(length) : 0,
      width: width ? parseFloat(width) : 0,
      price: price ? parseFloat(price) : 0,
      is_occupied: is_occupied === 'true' || is_occupied === true,
      is_indoor: is_indoor === 'true' || is_indoor === true,
      photos: body.photos || [],
      booked_hours: booked_hours || [],
      ownerId: user.id
    };

    const stadium = await prisma.stadium.create({ data: stadiumData });
    return NextResponse.json({ success: true, data: stadium }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
}
