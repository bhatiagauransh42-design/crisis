import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { generateCaseId } from '@/lib/case-id';
import { createCaseSchema } from '@/lib/validators/case';
import { logAuditEvent } from '@/lib/audit';
import { mockStore, MockCase } from '@/lib/mock-store';

// GET /api/cases - List, search, and filter cases
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search')?.toLowerCase().trim();
  const status = searchParams.get('status');
  const category = searchParams.get('category');
  const coordinatorId = searchParams.get('coordinatorId');

  try {
    const where: Record<string, unknown> = { deletedAt: null };
    if (status && status !== 'All') where.status = status;
    if (category && category !== 'All') where.category = category;
    if (coordinatorId && coordinatorId !== 'All') where.coordinatorId = coordinatorId;
    if (search) {
      where.OR = [
        { caseId: { contains: search } },
        { category: { contains: search } },
      ];
    }

    const cases = await prisma.case.findMany({
      where,
      include: {
        coordinator: { select: { id: true, code: true, displayLabel: true } },
        _count: {
          select: { interventions: true, progressUpdates: true, followUps: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({ success: true, data: cases });
  } catch {
    // Graceful fallback to persistent mock data provider when DB is offline
    let cases = mockStore.getCases();

    if (status && status !== 'All') {
      cases = cases.filter((c) => c.status === status);
    }
    if (category && category !== 'All') {
      cases = cases.filter((c) => c.category === category);
    }
    if (coordinatorId && coordinatorId !== 'All') {
      cases = cases.filter((c) => c.coordinatorId === coordinatorId);
    }
    if (search) {
      cases = cases.filter(
        (c) =>
          c.caseId.toLowerCase().includes(search) ||
          c.category.toLowerCase().includes(search)
      );
    }

    const formatted = cases.map((c) => ({
      ...c,
      _count: {
        interventions: c.interventions.length,
        progressUpdates: c.progressUpdates.length,
        followUps: c.followUps.length,
      },
    }));

    return NextResponse.json({ success: true, data: formatted });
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
    const newCaseId = generateCaseId();

    try {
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
        include: { coordinator: true },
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
    } catch (dbErr) {
      console.warn('Database write failed, storing in memory session store:', dbErr);
      // Offline / serverless fallback
      const coordinators = mockStore.getCoordinators();
      const coord =
        coordinators.find((c) => c.id === coordinatorId) ||
        coordinators[0] || {
          id: coordinatorId || 'coord-1',
          code: 'COORD-A1',
          displayLabel: 'Coordinator Alpha',
        };

      const newMock: MockCase = {
        id: `mock-${Date.now()}`,
        caseId: newCaseId,
        category,
        status: 'Active',
        severity: severity as any,
        coordinatorId: coord.id,
        coordinator: coord,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        interventions: initialNotes
          ? [
              {
                id: `int-${Date.now()}`,
                interventionType: 'Intake Registration Note',
                description: initialNotes,
                createdAt: new Date().toISOString(),
                createdBy: { username: 'crisis_operator' },
              },
            ]
          : [],
        progressUpdates: [],
        followUps: [],
        statusHistory: [
          {
            id: `sh-${Date.now()}`,
            previousStatus: null,
            newStatus: 'Active',
            reason: 'Initial case intake registration.',
            changedAt: new Date().toISOString(),
            changedBy: { username: 'crisis_operator' },
          },
        ],
        closureRecord: null,
      };

      mockStore.addCase(newMock);
      return NextResponse.json({ success: true, data: newMock }, { status: 201 });
    }
  } catch (error) {
    console.error('Failed to create case:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to record case.' },
      { status: 500 }
    );
  }
}
