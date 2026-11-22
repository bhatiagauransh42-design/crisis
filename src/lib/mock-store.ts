// In-Memory Database Fallback Provider (Clean Slate - Absolute Zero Generic Data)
// Maintains real cases created during live runtime session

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
  { id: 'coord-1', code: 'COORD-A1', displayLabel: 'Coordinator Alpha', department: 'Crisis Intervention Unit' },
  { id: 'coord-2', code: 'COORD-B2', displayLabel: 'Coordinator Beta', department: 'Mental Health Triage' },
  { id: 'coord-3', code: 'COORD-C3', displayLabel: 'Coordinator Gamma', department: 'Emergency & Resource Dispatch' },
];

// Clean Slate: Zero generic/fake cases
let mockCases: MockCase[] = [];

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
  clearAll: () => {
    mockCases = [];
  },
};
