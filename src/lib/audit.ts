import prisma from './db';

export interface AuditLogParams {
  actorId?: string | null;
  action: 'INSERT' | 'UPDATE' | 'DELETE' | 'ACCESS' | 'LOGIN' | 'LOGIN_FAILED' | 'LOGOUT' | 'EXPORT' | 'STATUS_CHANGE';
  targetTable: string;
  targetRecordId?: string | null;
  oldData?: unknown;
  newData?: unknown;
  clientIp?: string | null;
  userAgent?: string | null;
  details?: string | null;
}

/**
 * Records an immutable, append-only security audit event.
 */
export async function logAuditEvent(params: AuditLogParams) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: params.actorId ?? undefined,
        action: params.action,
        targetTable: params.targetTable,
        targetRecordId: params.targetRecordId ?? undefined,
        oldData: params.oldData ? JSON.parse(JSON.stringify(params.oldData)) : undefined,
        newData: params.newData ? JSON.parse(JSON.stringify(params.newData)) : undefined,
        clientIp: params.clientIp ?? undefined,
        userAgent: params.userAgent ?? undefined,
        details: params.details ?? undefined,
      },
    });
  } catch (error) {
    // Non-blocking in dev, but logged to stderr for security tracking
    console.error('[AUDIT_LOG_ERROR] Failed to write audit event:', error);
  }
}

