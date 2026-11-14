import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { createProgressSchema } from '@/lib/validators/case';
import { mockStore } from '@/lib/mock-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createProgressSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { caseId, notes, rating } = parsed.data;

    try {
      const caseRecord = await prisma.case.findFirst({
        where: { OR: [{ id: caseId }, { caseId }], deletedAt: null },
      });

      if (!caseRecord) throw new Error('FallbackToMock');

      let user = await prisma.user.findFirst();
      if (!user) {
        user = await prisma.user.create({
          data: { username: 'default_operator', passwordHash: 'none', role: 'coordinator' },
        });
      }

      const progressUpdate = await prisma.progressUpdate.create({
        data: {
          caseId: caseRecord.id,
          notes,
          rating,
          createdById: user.id,
        },
      });

      return NextResponse.json({ success: true, data: progressUpdate }, { status: 201 });
    } catch {
      const targetCase = mockStore.getCaseById(caseId);
      if (!targetCase) {
        return NextResponse.json({ success: false, error: 'Case not found' }, { status: 404 });
      }

      const newProg = {
        id: `prog-${Date.now()}`,
        notes,
        rating,
        createdAt: new Date().toISOString(),
        createdBy: { username: 'crisis_coordinator' },
      };

      targetCase.progressUpdates.unshift(newProg);
      mockStore.updateCase(targetCase.id, targetCase);

      return NextResponse.json({ success: true, data: newProg }, { status: 201 });
    }
  } catch (error) {
    console.error('Failed to log progress update:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
