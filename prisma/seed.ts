import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- CRISIS SYSTEM SEEDING STARTED ---');

  if (process.env.NODE_ENV === 'production') {
    throw new Error('FATAL: Seed script cannot run in production environment.');
  }

  // 1. Clear existing records for clean development state
  await prisma.auditLog.deleteMany({});
  await prisma.closureRecord.deleteMany({});
  await prisma.followUp.deleteMany({});
  await prisma.progressUpdate.deleteMany({});
  await prisma.intervention.deleteMany({});
  await prisma.caseStatusHistory.deleteMany({});
  await prisma.case.deleteMany({});
  await prisma.coordinator.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Authorized System Operators (Zero PII - role accounts)
  const salt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash('adminSecure123!', salt);
  const coordPasswordHash = await bcrypt.hash('coordSecure123!', salt);

  const adminUser = await prisma.user.create({
    data: {
      username: 'crisis_admin',
      passwordHash: adminPasswordHash,
      role: 'admin',
    },
  });

  const coordUser = await prisma.user.create({
    data: {
      username: 'crisis_coordinator',
      passwordHash: coordPasswordHash,
      role: 'coordinator',
    },
  });

  console.log('✓ Created authorized system users.');

  // 3. Create Anonymous Coordinator Profiles
  const coordAlpha = await prisma.coordinator.create({
    data: {
      code: 'COORD-A1',
      displayLabel: 'Coordinator Alpha',
      department: 'Mental Health Triage',
    },
  });

  const coordBeta = await prisma.coordinator.create({
    data: {
      code: 'COORD-B2',
      displayLabel: 'Coordinator Beta',
      department: 'Crisis Intervention Unit',
    },
  });

  const coordGamma = await prisma.coordinator.create({
    data: {
      code: 'COORD-C3',
      displayLabel: 'Coordinator Gamma',
      department: 'Emergency & Resource Dispatch',
    },
  });

  console.log('✓ Created anonymous coordinator profiles.');

  // 4. Create Initial Cases (Opaque Case IDs with strictly zero PII)
  const case1 = await prisma.case.create({
    data: {
      caseId: 'CRS-7K3NPR',
      category: 'Mental Health Support',
      status: 'Active',
      severity: 'High',
      coordinatorId: coordAlpha.id,
      createdById: adminUser.id,
      interventions: {
        create: [
          {
            interventionType: 'Crisis Triage Session',
            description: 'Conducted initial non-identifiable distress intake and safety assessment protocol.',
            outcome: 'De-escalation protocol completed successfully.',
            createdById: coordUser.id,
          },
        ],
      },
      progressUpdates: {
        create: [
          {
            notes: 'Follow-up intake reveals stabilization after primary emergency counseling referral.',
            rating: 'Improving',
            createdById: coordUser.id,
          },
        ],
      },
      followUps: {
        create: [
          {
            scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // In 2 days
            notes: 'Secondary wellness confirmation follow-up.',
            isCompleted: false,
            createdById: coordUser.id,
          },
        ],
      },
      statusHistory: {
        create: [
          {
            previousStatus: null,
            newStatus: 'Active',
            reason: 'Initial case intake registration.',
            changedById: adminUser.id,
          },
        ],
      },
    },
  });

  const case2 = await prisma.case.create({
    data: {
      caseId: 'CRS-9W2MBL',
      category: 'Substance Triage',
      status: 'On Hold',
      severity: 'Critical',
      coordinatorId: coordBeta.id,
      createdById: coordUser.id,
      interventions: {
        create: [
          {
            interventionType: 'Partner Detox Resource Referral',
            description: 'Initiated referral with specialized regional rehabilitation partner.',
            outcome: 'Pending intake slot confirmation from facility.',
            createdById: coordUser.id,
          },
        ],
      },
      followUps: {
        create: [
          {
            scheduledDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Overdue by 1 day
            notes: 'Facility coordinator confirmation check.',
            isCompleted: false,
            createdById: coordUser.id,
          },
        ],
      },
      statusHistory: {
        create: [
          {
            previousStatus: 'Active',
            newStatus: 'On Hold',
            reason: 'Awaiting specialized facility intake capacity.',
            changedById: coordUser.id,
          },
        ],
      },
    },
  });

  const case3 = await prisma.case.create({
    data: {
      caseId: 'CRS-3K1TVX',
      category: 'Family Intervention',
      status: 'Closed',
      severity: 'Medium',
      coordinatorId: coordGamma.id,
      createdById: adminUser.id,
      closureRecord: {
        create: {
          outcome: 'Resolved',
          reason: 'All designated safety milestones fulfilled and sustained support plan operational.',
          finalObservations: 'Individual has reported stability and continuous external support network access.',
          concludingNotes: 'Formal closure signed off with institutional oversight.',
          closedById: adminUser.id,
        },
      },
      statusHistory: {
        create: [
          {
            previousStatus: 'Active',
            newStatus: 'Closed',
            reason: 'Intervention outcomes met.',
            changedById: adminUser.id,
          },
        ],
      },
    },
  });

  // 5. Initial Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: adminUser.id,
      action: 'INSERT',
      targetTable: 'cases',
      targetRecordId: case1.caseId,
      details: 'Synthetic development environment seed executed successfully.',
    },
  });

  console.log('✓ Created seed cases, interventions, progress updates, follow-ups, and closures.');
  console.log('--- SEEDING COMPLETE: Zero PII, Full Relational Integrity ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

