export type PermissionCode = string;

export interface RoleDefinition {
  id: string;
  code: string;
  name: string;
  description?: string;
  /** Permission vocabulary and role policy remain configurable and unapproved. */
  permissions: readonly PermissionCode[];
}

/** Application permissions belong to a login account and an explicit scope. */
export interface AccountRoleAssignment {
  id: string;
  accountId: string;
  roleId: string;
  scopeUnitId: string;
  effectiveFrom: string;
  effectiveUntil?: string | null;
}

/** Client request shape: deliberately has no actor/account id field. */
export interface DelegatedActionRequest {
  subjectEmployeeId: string;
  scopeUnitId: string;
  /** Whether a reason is mandatory must be decided by the approved policy. */
  reason?: string;
}

/** Server-created after authentication and authorization checks. */
export interface AuthorizedActionContext {
  actorAccountId: string;
  actorEmployeeId?: string;
  subjectEmployeeId: string;
  scopeUnitId: string;
  permission: PermissionCode;
  requestId: string;
  reason?: string;
  delegationId?: string;
}

export type AuditOutcome = "succeeded" | "denied" | "failed";

/** Minimal audit contract; persistence, tamper resistance, retention and access are not implemented here. */
export interface AuditEvent {
  id: string;
  actorAccountId: string;
  subjectEmployeeId?: string;
  action: string;
  resourceType: string;
  resourceId: string;
  scopeUnitId?: string;
  outcome: AuditOutcome;
  occurredAt: string;
  requestId: string;
}
