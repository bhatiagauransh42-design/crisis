import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET() {
  try {
    let coordinators = await prisma.coordinator.findMany({
      where: { deletedAt: null, isActive: true },
      orderBy: { code: 'asc' },
    });

    // Provide default fallback coordinators if none exist
    if (coordinators.length === 0) {
      coordinators = [
        {
          id: 'demo-coord-1',
          code: 'COORD-A1',
          displayLabel: 'Coordinator Alpha',
          department: 'Crisis Intervention',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
        },
        {
          id: 'demo-coord-2',
          code: 'COORD-B2',
          displayLabel: 'Coordinator Beta',
          department: 'Mental Health Triage',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: null,
        },
      ];
    }

    return NextResponse.json({ success: true, data: coordinators });
  } catch (error) {
    console.error('Failed to fetch coordinators:', error);
    return NextResponse.json({ success: false, error: 'Database query failure' }, { status: 500 });
  }
}

