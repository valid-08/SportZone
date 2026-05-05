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

// GET my favorites
export async function GET(request: NextRequest) {
  try {
    const user = await verifyToken(request);
    if (!user) return NextResponse.json({ success: false, message: 'Not authorized' }, { status: 401 });

    const favorites = await prisma.favorite.findMany({
      where: { userId: user.id },
      include: {
        stadium: {
          include: { reviews: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, data: favorites });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

// POST toggle favorite (add/remove)
export async function POST(request: NextRequest) {
  try {
    const user = await verifyToken(request);
    if (!user) return NextResponse.json({ success: false, message: 'Please sign in' }, { status: 401 });

    const { stadiumId } = await request.json();
    if (!stadiumId) return NextResponse.json({ success: false, message: 'stadiumId is required' }, { status: 400 });

    // Check if already favorited
    const existing = await prisma.favorite.findUnique({
      where: { userId_stadiumId: { userId: user.id, stadiumId } }
    });

    if (existing) {
      // Remove from favorites
      await prisma.favorite.delete({ where: { id: existing.id } });
      return NextResponse.json({ success: true, favorited: false, message: 'Removed from favorites' });
    } else {
      // Add to favorites
      const fav = await prisma.favorite.create({
        data: { userId: user.id, stadiumId }
      });
      return NextResponse.json({ success: true, favorited: true, data: fav, message: 'Added to favorites' });
    }
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
