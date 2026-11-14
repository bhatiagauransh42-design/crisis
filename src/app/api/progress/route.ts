import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { createProgressSchema } from '@/lib/validators/case';
import { logAuditEvent } from '@/lib/audit';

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

    const progressUpdate = await prisma.progressUpdate.create({
      data: {
        caseId: caseRecord.id,
        notes,
        rating,
        createdById: user.id,
      },
    });

    await prisma.case.update({
      where: { id: caseRecord.id },
      data: { updatedAt: new Date() },
    });

    await logAuditEvent({
      actorId: user.id,
      action: 'INSERT',
      targetTable: 'progress_updates',
      targetRecordId: progressUpdate.id,
      newData: { rating, caseId: caseRecord.caseId },
      details: 'Recorded chronological progress update.',
    });

    return NextResponse.json({ success: true, data: progressUpdate }, { status: 201 });
  } catch (error) {
    console.error('Failed to log progress update:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

