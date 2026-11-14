import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { generateCaseId } from '@/lib/case-id';
import { createCaseSchema } from '@/lib/validators/case';
import { logAuditEvent } from '@/lib/audit';

// GET /api/cases - List, search, and filter cases
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim();
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const coordinatorId = searchParams.get('coordinatorId');

    const where: Record<string, unknown> = {
      deletedAt: null,
    };

    if (status && status !== 'All') {
      where.status = status;
    }

    if (category && category !== 'All') {
      where.category = category;
    }

    if (coordinatorId && coordinatorId !== 'All') {
      where.coordinatorId = coordinatorId;
    }

    if (search) {
      where.OR = [
        { caseId: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
      ];
    }

    const cases = await prisma.case.findMany({
      where,
      include: {
        coordinator: {
          select: { id: true, code: true, displayLabel: true },
        },
        _count: {
          select: {
            interventions: true,
            progressUpdates: true,
            followUps: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ success: true, data: cases });
  } catch (error) {
    console.error('Failed to fetch cases:', error);
    return NextResponse.json(
      { success: false, error: 'Database query failure. Please verify connection.' },
      { status: 500 }
    );
  }
}

// POST /api/cases - Register a new confidential case
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createCaseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, errors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { category, severity, coordinatorId, initialNotes } = parsed.data;

    // Resolve or find a default operator user
    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          username: 'default_operator',
          passwordHash: 'not_for_direct_login',
          role: 'admin',
        },
      });
    }

    // Auto-generate unique opaque Case ID (CRS-XXXXXX)
    let newCaseId = generateCaseId();
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 5) {
      const existing = await prisma.case.findUnique({ where: { caseId: newCaseId } });
      if (!existing) {
        isUnique = true;
      } else {
        newCaseId = generateCaseId();
        attempts++;
      }
    }

    const createdCase = await prisma.case.create({
      data: {
        caseId: newCaseId,
        category,
        severity,
        coordinatorId,
        createdById: user.id,
        statusHistory: {
          create: {
            previousStatus: null,
            newStatus: 'Active',
            reason: 'Initial case intake registration.',
            changedById: user.id,
          },
        },
        ...(initialNotes
          ? {
              interventions: {
                create: {
                  interventionType: 'Intake Registration Note',
                  description: initialNotes,
                  createdById: user.id,
                },
              },
            }
          : {}),
      },
      include: {
        coordinator: true,
      },
    });

    await logAuditEvent({
      actorId: user.id,
      action: 'INSERT',
      targetTable: 'cases',
      targetRecordId: createdCase.caseId,
      newData: { caseId: createdCase.caseId, category, severity },
      details: 'New anonymous case registered successfully.',
    });

    return NextResponse.json({ success: true, data: createdCase }, { status: 201 });
  } catch (error) {
    console.error('Failed to create case:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to record case. Please try again.' },
      { status: 500 }
    );
  }
}

