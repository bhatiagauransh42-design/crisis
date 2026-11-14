import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { updateCaseStatusSchema, closeCaseSchema } from '@/lib/validators/case';
import { logAuditEvent } from '@/lib/audit';

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET /api/cases/[id] - Fetch complete chronological case dossier
export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;

    const caseRecord = await prisma.case.findFirst({
      where: {
        OR: [{ id }, { caseId: id }],
        deletedAt: null,
      },
      include: {
        coordinator: true,
        createdBy: {
          select: { id: true, username: true, role: true },
        },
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
      return NextResponse.json({ success: false, error: 'Case not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: caseRecord });
  } catch (error) {
    console.error('Failed to retrieve case details:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PATCH /api/cases/[id] - Update status or close case
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const currentCase = await prisma.case.findFirst({
      where: { OR: [{ id }, { caseId: id }], deletedAt: null },
    });

    if (!currentCase) {
      return NextResponse.json({ success: false, error: 'Case not found' }, { status: 404 });
    }

    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: { username: 'default_operator', passwordHash: 'none', role: 'admin' },
      });
    }

    // Handle Closure Request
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

    // Handle Standard Status Transition (Active <-> On Hold <-> Closed)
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

    await logAuditEvent({
      actorId: user.id,
      action: 'STATUS_CHANGE',
      targetTable: 'cases',
      targetRecordId: currentCase.caseId,
      oldData: { status: currentCase.status },
      newData: { status, reason },
      details: `Case status changed to ${status}.`,
    });

    return NextResponse.json({ success: true, data: updatedCase });
  } catch (error) {
    console.error('Failed to update case:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

