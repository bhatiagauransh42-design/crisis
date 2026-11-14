import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { createFollowUpSchema } from '@/lib/validators/case';
import { logAuditEvent } from '@/lib/audit';

// GET /api/follow-ups - List pending and upcoming follow-ups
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
  } catch (error) {
    console.error('Failed to retrieve follow-ups:', error);
    return NextResponse.json({ success: false, error: 'Database query failure' }, { status: 500 });
  }
}

// POST /api/follow-ups - Schedule a new follow-up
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

    const caseRecord = await prisma.case.findFirst({
      where: { OR: [{ id: caseId }, { caseId }], deletedAt: null },
    });

    if (!caseRecord) {
      return NextResponse.json({ success: false, error: 'Case not found' }, { status: 404 });
    }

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

    await logAuditEvent({
      actorId: user.id,
      action: 'INSERT',
      targetTable: 'follow_ups',
      targetRecordId: followUp.id,
      newData: { scheduledDate, caseId: caseRecord.caseId },
      details: 'Scheduled case follow-up.',
    });

    return NextResponse.json({ success: true, data: followUp }, { status: 201 });
  } catch (error) {
    console.error('Failed to schedule follow-up:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// PATCH /api/follow-ups - Complete a follow-up
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { followUpId, completionNotes } = body;

    if (!followUpId) {
      return NextResponse.json({ success: false, error: 'Follow-up ID required' }, { status: 400 });
    }

    const updated = await prisma.followUp.update({
      where: { id: followUpId },
      data: {
        isCompleted: true,
        completedAt: new Date(),
        completionNotes: completionNotes || 'Marked completed by coordinator.',
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Failed to complete follow-up:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

