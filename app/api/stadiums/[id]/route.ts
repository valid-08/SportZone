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

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const stadium = await prisma.stadium.findUnique({ 
      where: { id },
      include: {
        reviews: {
          include: {
            author: {
              select: { username: true }
            }
          }
        }
      }
    });
    if (!stadium) return NextResponse.json({ success: false, message: 'Stadium not found' }, { status: 404 });
    return NextResponse.json({ success: true, data: stadium }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await verifyToken(request);
    if (!user || user.role !== 'OWNER') return NextResponse.json({ success: false, message: 'Not authorized' }, { status: 401 });

    const stadiumExists = await prisma.stadium.findUnique({ where: { id } });
    if (!stadiumExists) return NextResponse.json({ success: false, message: 'Stadium not found' }, { status: 404 });

    if (stadiumExists.ownerId !== user.id) {
      return NextResponse.json({ success: false, message: 'Not your stadium' }, { status: 403 });
    }

    const body = await request.json();
    const { length, width, price, is_occupied, booked_hours, ...rest } = body;
    
    const updateData: any = { ...rest };
    if (length !== undefined) updateData.length = parseFloat(length);
    if (width !== undefined) updateData.width = parseFloat(width);
    if (price !== undefined) updateData.price = parseFloat(price);
    if (is_occupied !== undefined) updateData.is_occupied = is_occupied === 'true' || is_occupied === true;
    if (body.photos) updateData.photos = body.photos;
    if (booked_hours !== undefined) updateData.booked_hours = booked_hours;

    const stadium = await prisma.stadium.update({
      where: { id },
      data: updateData
    });
    return NextResponse.json({ success: true, data: stadium }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await verifyToken(request);
    if (!user || user.role !== 'OWNER') return NextResponse.json({ success: false, message: 'Not authorized' }, { status: 401 });

    const stadium = await prisma.stadium.findUnique({ where: { id } });
    if (!stadium) return NextResponse.json({ success: false, message: 'Stadium not found' }, { status: 404 });

    if (stadium.ownerId !== user.id) {
      return NextResponse.json({ success: false, message: 'Not your stadium' }, { status: 403 });
    }

    // Delete all related records first (cascade)
    await prisma.booking.deleteMany({ where: { stadiumId: id } });
    await prisma.review.deleteMany({ where: { stadiumId: id } });
    await prisma.stadium.delete({ where: { id } });
    return NextResponse.json({ success: true, data: {} }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
