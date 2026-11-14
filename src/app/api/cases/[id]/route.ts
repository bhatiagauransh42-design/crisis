import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { updateCaseStatusSchema, closeCaseSchema } from '@/lib/validators/case';
import { logAuditEvent } from '@/lib/audit';
import { mockStore } from '@/lib/mock-store';

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET /api/cases/[id]
export async function GET(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  try {
    const caseRecord = await prisma.case.findFirst({
      where: { OR: [{ id }, { caseId: id }], deletedAt: null },
      include: {
        coordinator: true,
        createdBy: { select: { id: true, username: true, role: true } },
        interventions: {
          orderBy: { createdAt: 'desc' },
          include: { createdBy: { select: { username: true } } },
        },
        progressUpdates: {
          orderBy: { createdAt: 'desc' },
          include: { createdBy: { select: { username: true } } },
        },
        followUps: {
          orderBy: { scheduledDate: 'asc' },
          include: { createdBy: { select: { username: true } } },
        },
        statusHistory: {
          orderBy: { changedAt: 'desc' },
          include: { changedBy: { select: { username: true } } },
        },
        closureRecord: {
          include: { closedBy: { select: { username: true } } },
        },
      },
    });

    if (!caseRecord) {
      // Check mock store fallback
      const mockRecord = mockStore.getCaseById(id);
      if (mockRecord) return NextResponse.json({ success: true, data: mockRecord });
      return NextResponse.json({ success: false, error: 'Case not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: caseRecord });
  } catch {
    const mockRecord = mockStore.getCaseById(id);
    if (mockRecord) return NextResponse.json({ success: true, data: mockRecord });
    return NextResponse.json({ success: false, error: 'Case not found' }, { status: 404 });
  }
}

// PATCH /api/cases/[id]
export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const body = await request.json();

  try {
    const currentCase = await prisma.case.findFirst({
      where: { OR: [{ id }, { caseId: id }], deletedAt: null },
    });

    if (!currentCase) {
      throw new Error('FallbackToMock');
    }

    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: { username: 'default_operator', passwordHash: 'none', role: 'admin' },
      });
    }

    if (body.action === 'CLOSE') {
      const parsedClosure = closeCaseSchema.safeParse(body);
      if (!parsedClosure.success) {
        return NextResponse.json(
          { success: false, errors: parsedClosure.error.flatten().fieldErrors },
          { status: 400 }
        );
      }

      const { outcome, reason, finalObservations, concludingNotes } = parsedClosure.data;

      const [updatedCase, closureRecord] = await prisma.$transaction([
        prisma.case.update({
          where: { id: currentCase.id },
          data: { status: 'Closed' },
        }),
        prisma.closureRecord.create({
          data: {
            caseId: currentCase.id,
            outcome,
            reason,
            finalObservations,
            concludingNotes,
            closedById: user.id,
          },
        }),
        prisma.caseStatusHistory.create({
          data: {
            caseId: currentCase.id,
            previousStatus: currentCase.status,
            newStatus: 'Closed',
            reason: `Case formally closed: ${reason}`,
            changedById: user.id,
          },
        }),
      ]);

      await logAuditEvent({
        actorId: user.id,
        action: 'STATUS_CHANGE',
        targetTable: 'cases',
        targetRecordId: currentCase.caseId,
        oldData: { status: currentCase.status },
        newData: { status: 'Closed', outcome },
        details: 'Case successfully closed.',
      });

      return NextResponse.json({ success: true, data: { updatedCase, closureRecord } });
    }

    const parsedStatus = updateCaseStatusSchema.safeParse(body);
    if (!parsedStatus.success) {
      return NextResponse.json(
        { success: false, errors: parsedStatus.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { status, reason } = parsedStatus.data;
    const [updatedCase] = await prisma.$transaction([
      prisma.case.update({
        where: { id: currentCase.id },
        data: { status },
      }),
      prisma.caseStatusHistory.create({
        data: {
          caseId: currentCase.id,
          previousStatus: currentCase.status,
          newStatus: status,
          reason,
          changedById: user.id,
        },
      }),
    ]);

    return NextResponse.json({ success: true, data: updatedCase });
  } catch {
    // Offline Mock Fallback
    const existing = mockStore.getCaseById(id);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Case not found' }, { status: 404 });
    }

    if (body.action === 'CLOSE') {
      const parsedClosure = closeCaseSchema.safeParse(body);
      if (!parsedClosure.success) {
        return NextResponse.json(
          { success: false, errors: parsedClosure.error.flatten().fieldErrors },
          { status: 400 }
        );
      }

      const { outcome, reason, finalObservations, concludingNotes } = parsedClosure.data;
      existing.status = 'Closed';
      existing.closureRecord = {
        outcome,
        reason,
        finalObservations,
        concludingNotes,
        closureDate: new Date().toISOString(),
        closedBy: { username: 'crisis_operator' },
      };
      existing.statusHistory.unshift({
        id: `sh-${Date.now()}`,
        previousStatus: 'Active',
        newStatus: 'Closed',
        reason: `Case formally closed: ${reason}`,
        changedAt: new Date().toISOString(),
        changedBy: { username: 'crisis_operator' },
      });

      mockStore.updateCase(existing.id, existing);
      return NextResponse.json({ success: true, data: existing });
    }

    const parsedStatus = updateCaseStatusSchema.safeParse(body);
    if (!parsedStatus.success) {
      return NextResponse.json(
        { success: false, errors: parsedStatus.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { status, reason } = parsedStatus.data;
    existing.statusHistory.unshift({
      id: `sh-${Date.now()}`,
      previousStatus: existing.status,
      newStatus: status,
      reason,
      changedAt: new Date().toISOString(),
      changedBy: { username: 'crisis_operator' },
    });
    existing.status = status;

    mockStore.updateCase(existing.id, existing);
    return NextResponse.json({ success: true, data: existing });
  }
}
