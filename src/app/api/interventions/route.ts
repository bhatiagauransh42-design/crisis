import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { createInterventionSchema } from '@/lib/validators/case';
import { logAuditEvent } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createInterventionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { caseId, interventionType, description, outcome } = parsed.data;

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

    const intervention = await prisma.intervention.create({
      data: {
        caseId: caseRecord.id,
        interventionType,
        description,
        outcome,
        createdById: user.id,
      },
    });

    // Touch case updatedAt timestamp
    await prisma.case.update({
      where: { id: caseRecord.id },
      data: { updatedAt: new Date() },
    });

    await logAuditEvent({
      actorId: user.id,
      action: 'INSERT',
      targetTable: 'interventions',
      targetRecordId: intervention.id,
      newData: { interventionType, caseId: caseRecord.caseId },
      details: 'Recorded chronological intervention.',
    });

    return NextResponse.json({ success: true, data: intervention }, { status: 201 });
  } catch (error) {
    console.error('Failed to log intervention:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

