import { z } from 'zod';
import { scanForPii } from '@/lib/pii-guard';

export const createCaseSchema = z.object({
  category: z.enum([
    'Mental Health Support',
    'Substance Triage',
    'Disaster Emergency',
    'Family Intervention',
    'Academic Distress',
    'Financial Emergency',
    'Other Crisis',
  ]),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']).default('Medium'),
  coordinatorId: z.string().min(1, 'Coordinator is required'),
  initialNotes: z
    .string()
    .optional()
    .refine((val) => !val || !scanForPii(val).hasPii, {
      message: 'Initial notes contain potential PII (email, phone number, or roll number). Remove before submitting.',
    }),
});

export const createInterventionSchema = z.object({
  caseId: z.string().min(1, 'Case ID is required'),
  interventionType: z.string().min(2, 'Intervention type is required'),
  description: z
    .string()
    .min(5, 'Description must be at least 5 characters')
    .refine((val) => !scanForPii(val).hasPii, {
      message: 'Description contains potential PII. Please sanitize before saving.',
    }),
  outcome: z
    .string()
    .optional()
    .refine((val) => !val || !scanForPii(val).hasPii, {
      message: 'Outcome contains potential PII. Please sanitize before saving.',
    }),
});

export const createProgressSchema = z.object({
  caseId: z.string().min(1, 'Case ID is required'),
  notes: z
    .string()
    .min(5, 'Progress note must be at least 5 characters')
    .refine((val) => !scanForPii(val).hasPii, {
      message: 'Progress notes contain potential PII. Please sanitize before saving.',
    }),
  rating: z.enum(['Improving', 'Stable', 'Declining', 'Resolved']).optional(),
});

export const createFollowUpSchema = z.object({
  caseId: z.string().min(1, 'Case ID is required'),
  scheduledDate: z.string().min(1, 'Follow-up date is required'),
  notes: z
    .string()
    .optional()
    .refine((val) => !val || !scanForPii(val).hasPii, {
      message: 'Follow-up notes contain potential PII. Please sanitize before saving.',
    }),
});

export const updateCaseStatusSchema = z.object({
  status: z.enum(['Active', 'On Hold', 'Closed']),
  reason: z
    .string()
    .min(3, 'Reason for status change is required')
    .refine((val) => !scanForPii(val).hasPii, {
      message: 'Reason contains potential PII. Please sanitize before saving.',
    }),
});

export const closeCaseSchema = z.object({
  outcome: z.string().min(2, 'Outcome is required'),
  reason: z.string().min(5, 'Reason for closure is required'),
  finalObservations: z
    .string()
    .optional()
    .refine((val) => !val || !scanForPii(val).hasPii, {
      message: 'Final observations contain potential PII.',
    }),
  concludingNotes: z
    .string()
    .optional()
    .refine((val) => !val || !scanForPii(val).hasPii, {
      message: 'Concluding notes contain potential PII.',
    }),
});

