import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { createFollowUpSchema } from '@/lib/validators/case';
import { mockStore } from '@/lib/mock-store';

// GET /api/follow-ups
export async function GET() {
  try {
    const followUps = await prisma.followUp.findMany({
      include: {
        case: {
          select: {
            caseId: true,
            category: true,
            status: true,
            coordinator: { select: { code: true, displayLabel: true } },
          },
        },
      },
      orderBy: { scheduledDate: 'asc' },
    });

    return NextResponse.json({ success: true, data: followUps });
  } catch {
    // Offline Mock Fallback
    const cases = mockStore.getCases();
    const allFollowUps = cases.flatMap((c) =>
      c.followUps.map((f) => ({
        ...f,
        case: {
          caseId: c.caseId,
          category: c.category,
          status: c.status,
          coordinator: c.coordinator,
        },
      }))
    );

    return NextResponse.json({ success: true, data: allFollowUps });
  }
}

// POST /api/follow-ups
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createFollowUpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { caseId, scheduledDate, notes } = parsed.data;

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

      const followUp = await prisma.followUp.create({
        data: {
          caseId: caseRecord.id,
          scheduledDate: new Date(scheduledDate),
          notes,
          createdById: user.id,
        },
      });

      return NextResponse.json({ success: true, data: followUp }, { status: 201 });
    } catch {
      const targetCase = mockStore.getCaseById(caseId);
      if (!targetCase) {
        return NextResponse.json({ success: false, error: 'Case not found' }, { status: 404 });
      }

      const newFoll = {
        id: `foll-${Date.now()}`,
        scheduledDate: new Date(scheduledDate).toISOString(),
        notes,
        isCompleted: false,
        createdAt: new Date().toISOString(),
        createdBy: { username: 'crisis_coordinator' },
      };

      targetCase.followUps.push(newFoll);
      mockStore.updateCase(targetCase.id, targetCase);

      return NextResponse.json({ success: true, data: newFoll }, { status: 201 });
    }
  } catch (error) {
    console.error('Failed to schedule follow-up:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PATCH /api/follow-ups
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { followUpId, completionNotes } = body;

    try {
      const updated = await prisma.followUp.update({
        where: { id: followUpId },
        data: {
          isCompleted: true,
          completedAt: new Date(),
          completionNotes: completionNotes || 'Marked completed by coordinator.',
        },
      });

      return NextResponse.json({ success: true, data: updated });
    } catch {
      // Mock Fallback
      const cases = mockStore.getCases();
      for (const c of cases) {
        const found = c.followUps.find((f) => f.id === followUpId);
        if (found) {
          found.isCompleted = true;
          found.completedAt = new Date().toISOString();
          found.completionNotes = completionNotes || 'Marked completed by coordinator.';
          mockStore.updateCase(c.id, c);
          return NextResponse.json({ success: true, data: found });
        }
      }
      return NextResponse.json({ success: false, error: 'Follow-up not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('Failed to complete follow-up:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
