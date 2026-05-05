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

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await verifyToken(request);
    if (!user) return NextResponse.json({ success: false, message: 'Must be logged in to leave a review' }, { status: 401 });

    const stadiumExists = await prisma.stadium.findUnique({ where: { id } });
    if (!stadiumExists) return NextResponse.json({ success: false, message: 'Stadium not found' }, { status: 404 });

    const body = await request.json();
    const { text, rating } = body;

    if (!text || rating === undefined) {
      return NextResponse.json({ success: false, message: 'Text and rating are required' }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        text,
        rating: parseInt(rating),
        stadiumId: id,
        authorId: user.id
      }
    });

    // Update stadium average rating
    const allReviews = await prisma.review.findMany({ where: { stadiumId: id } });
    const avgRating = allReviews.reduce((acc, curr) => acc + curr.rating, 0) / allReviews.length;

    await prisma.stadium.update({
      where: { id },
      data: {
        rating: avgRating,
        reviewCount: allReviews.length
      }
    });

    return NextResponse.json({ success: true, data: review }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
}
