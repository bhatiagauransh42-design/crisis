import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- INITIALIZING CLEAN CRISIS SQLITE DATABASE ---');

  // 1. Clear any old data for a pristine clean slate (Zero Generic Cases)
  await prisma.auditLog.deleteMany({});
  await prisma.closureRecord.deleteMany({});
  await prisma.followUp.deleteMany({});
  await prisma.progressUpdate.deleteMany({});
  await prisma.intervention.deleteMany({});
  await prisma.caseStatusHistory.deleteMany({});
  await prisma.case.deleteMany({});
  await prisma.coordinator.deleteMany({});
  await prisma.user.deleteMany({});

  // 2. Create Authorized System Operators (Role-based access, zero PII)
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

  await prisma.user.create({
    data: {
      username: 'crisis_coordinator',
      passwordHash: coordPasswordHash,
      role: 'coordinator',
    },
  });

  console.log('✓ Created authorized operator credentials.');

  // 3. Create Anonymous Coordinator Profiles for Case Intake
  await prisma.coordinator.createMany({
    data: [
      {
        id: 'coord-1',
        code: 'COORD-A1',
        displayLabel: 'Coordinator Alpha',
        department: 'Crisis Intervention Unit',
      },
      {
        id: 'coord-2',
        code: 'COORD-B2',
        displayLabel: 'Coordinator Beta',
        department: 'Mental Health Triage',
      },
      {
        id: 'coord-3',
        code: 'COORD-C3',
        displayLabel: 'Coordinator Gamma',
        department: 'Emergency & Resource Dispatch',
      },
    ],
  });

  console.log('✓ Created anonymous coordinator call-signs (COORD-A1, COORD-B2, COORD-C3).');

  // 4. Initial Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: adminUser.id,
      action: 'LOGIN',
      targetTable: 'system',
      targetRecordId: 'INIT',
      details: 'Fresh clean database initialized with absolute zero generic cases.',
    },
  });

  console.log('✓ Database ready with ABSOLUTE ZERO generic data.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
