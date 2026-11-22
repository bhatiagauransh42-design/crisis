import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { mockStore } from '@/lib/mock-store';

export async function GET() {
  try {
    const coordinators = await prisma.coordinator.findMany({
      where: { deletedAt: null, isActive: true },
      orderBy: { code: 'asc' },
    });

    if (coordinators && coordinators.length > 0) {
      return NextResponse.json({ success: true, data: coordinators });
    }
  } catch (error) {
    console.warn('Database coordinator query fallback to memory store:', error);
  }

  // Resilient fallback: provides initial confidential coordinators for intake
  return NextResponse.json({ success: true, data: mockStore.getCoordinators() });
}
