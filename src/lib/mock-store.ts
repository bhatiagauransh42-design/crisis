// Mock Database Storage Provider for Local Dev / Offline Mode
// Enables full instant dashboard, case creation, timeline, interventions, follow-ups, and closures
// without requiring an active external PostgreSQL instance on localhost:5432.

export interface MockCase {
  id: string;
  caseId: string;
  category: string;
  status: 'Active' | 'On Hold' | 'Closed';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  coordinatorId: string;
  coordinator: {
    id: string;
    code: string;
    displayLabel: string;
    department?: string;
  };
  createdAt: string;
  updatedAt: string;
  interventions: Array<{
    id: string;
    interventionType: string;
    description: string;
    outcome?: string;
    createdAt: string;
    createdBy: { username: string };
  }>;
  progressUpdates: Array<{
    id: string;
    notes: string;
    rating?: string;
    createdAt: string;
    createdBy: { username: string };
  }>;
  followUps: Array<{
    id: string;
    scheduledDate: string;
    notes?: string;
    isCompleted: boolean;
    completedAt?: string;
    completionNotes?: string;
    createdAt: string;
    createdBy: { username: string };
  }>;
  statusHistory: Array<{
    id: string;
    previousStatus?: string | null;
    newStatus: string;
    reason?: string;
    changedAt: string;
    changedBy: { username: string };
  }>;
  closureRecord?: {
    outcome: string;
    reason: string;
    finalObservations?: string;
    concludingNotes?: string;
    closureDate: string;
    closedBy: { username: string };
  } | null;
}

const initialCoordinators = [
  { id: 'coord-1', code: 'COORD-A1', displayLabel: 'Coordinator Alpha', department: 'Mental Health Triage' },
  { id: 'coord-2', code: 'COORD-B2', displayLabel: 'Coordinator Beta', department: 'Crisis Intervention Unit' },
  { id: 'coord-3', code: 'COORD-C3', displayLabel: 'Coordinator Gamma', department: 'Emergency & Resource Dispatch' },
];

let mockCases: MockCase[] = [
  {
    id: 'case-1',
    caseId: 'CRS-7K3NPR',
    category: 'Mental Health Support',
    status: 'Active',
    severity: 'High',
    coordinatorId: 'coord-1',
    coordinator: initialCoordinators[0],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 60 * 1000).toISOString(),
    interventions: [
      {
        id: 'int-1',
        interventionType: 'Crisis Triage Session',
        description: 'Conducted initial non-identifiable distress intake and safety assessment protocol.',
        outcome: 'De-escalation protocol completed successfully.',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: { username: 'crisis_coordinator' },
      },
    ],
    progressUpdates: [
      {
        id: 'prog-1',
        notes: 'Follow-up intake reveals stabilization after primary emergency counseling referral.',
        rating: 'Improving',
        createdAt: new Date(Date.now() - 24 * 60 * 1000).toISOString(),
        createdBy: { username: 'crisis_coordinator' },
      },
    ],
    followUps: [
      {
        id: 'foll-1',
        scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        notes: 'Secondary wellness confirmation follow-up.',
        isCompleted: false,
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: { username: 'crisis_coordinator' },
      },
    ],
    statusHistory: [
      {
        id: 'sh-1',
        previousStatus: null,
        newStatus: 'Active',
        reason: 'Initial case intake registration.',
        changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        changedBy: { username: 'crisis_admin' },
      },
    ],
    closureRecord: null,
  },
  {
    id: 'case-2',
    caseId: 'CRS-9W2MBL',
    category: 'Substance Triage',
    status: 'On Hold',
    severity: 'Critical',
    coordinatorId: 'coord-2',
    coordinator: initialCoordinators[1],
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    interventions: [
      {
        id: 'int-2',
        interventionType: 'Partner Resource Referral',
        description: 'Initiated referral with specialized regional rehabilitation partner.',
        outcome: 'Pending intake slot confirmation from facility.',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: { username: 'crisis_coordinator' },
      },
    ],
    progressUpdates: [],
    followUps: [
      {
        id: 'foll-2',
        scheduledDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Overdue
        notes: 'Facility coordinator confirmation check.',
        isCompleted: false,
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: { username: 'crisis_coordinator' },
      },
    ],
    statusHistory: [
      {
        id: 'sh-2',
        previousStatus: 'Active',
        newStatus: 'On Hold',
        reason: 'Awaiting specialized facility intake capacity.',
        changedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        changedBy: { username: 'crisis_coordinator' },
      },
    ],
    closureRecord: null,
  },
  {
    id: 'case-3',
    caseId: 'CRS-3K1TVX',
    category: 'Family Intervention',
    status: 'Closed',
    severity: 'Medium',
    coordinatorId: 'coord-3',
    coordinator: initialCoordinators[2],
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    interventions: [],
    progressUpdates: [],
    followUps: [],
    statusHistory: [
      {
        id: 'sh-3',
        previousStatus: 'Active',
        newStatus: 'Closed',
        reason: 'Intervention outcomes met.',
        changedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        changedBy: { username: 'crisis_admin' },
      },
    ],
    closureRecord: {
      outcome: 'Resolved',
      reason: 'All designated safety milestones fulfilled and sustained support plan operational.',
      finalObservations: 'Individual has reported stability and continuous external support network access.',
      concludingNotes: 'Formal closure signed off with institutional oversight.',
      closureDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      closedBy: { username: 'crisis_admin' },
    },
  },
];

export const mockStore = {
  getCoordinators: () => initialCoordinators,
  getCases: () => mockCases,
  getCaseById: (idOrCaseId: string) =>
    mockCases.find((c) => c.id === idOrCaseId || c.caseId === idOrCaseId),
  addCase: (newCase: MockCase) => {
    mockCases.unshift(newCase);
    return newCase;
  },
  updateCase: (id: string, updates: Partial<MockCase>) => {
    const idx = mockCases.findIndex((c) => c.id === id || c.caseId === id);
    if (idx !== -1) {
      mockCases[idx] = { ...mockCases[idx], ...updates, updatedAt: new Date().toISOString() };
      return mockCases[idx];
    }
    return null;
  },
};

