import type {
  AccountRoleAssignment,
  AuthorizedActionContext,
  DelegatedActionRequest,
  PermissionCode,
  RoleDefinition
} from "./access.js";
import type { OrganizationUnit, OrganizationUnitType } from "./organization.js";
import { isUnitWithinScope, validateOrganizationHierarchy } from "./organization.js";
import type { EmployeeUnitAssignment } from "./people.js";

export type AuthorizationFailureCode =
  | "invalid_context"
  | "invalid_organization_hierarchy"
  | "scope_not_found_or_inactive"
  | "no_active_role_assignment"
  | "permission_not_granted"
  | "outside_role_scope"
  | "no_active_subject_assignment"
  | "subject_outside_scope";

export type AuthorizationEvaluation =
  | { allowed: true; context: AuthorizedActionContext }
  | { allowed: false; code: AuthorizationFailureCode };

/**
 * Input boundary for a pure policy evaluation. actorAccountId, actorEmployeeId,
 * roles, assignments, and hierarchy MUST be loaded/verified by trusted server
 * code; they must never be copied from request JSON or client-controlled headers.
 */
export interface DelegatedPolicyInput {
  actorAccountId: string;
  actorEmployeeId?: string;
  requestId: string;
  permission: PermissionCode;
  now: string;
  request: DelegatedActionRequest;
  roles: readonly RoleDefinition[];
  roleAssignments: readonly AccountRoleAssignment[];
  employeeAssignments: readonly EmployeeUnitAssignment[];
  units: readonly OrganizationUnit[];
  unitTypes: readonly OrganizationUnitType[];
}

function isActiveAt(start: string, end: string | null | undefined, now: number): boolean {
  const startTime = Date.parse(start);
  if (!Number.isFinite(startTime) || startTime > now) return false;
  if (end === undefined || end === null) return true;
  const endTime = Date.parse(end);
  return Number.isFinite(endTime) && endTime > now;
}

/**
 * Evaluates a minimal configurable role + organizational-scope policy for a
 * delegated action. This pure helper is not yet wired into Nest guards,
 * persistence, an identity provider, separation-of-duties rules, or audit.
 */
export function evaluateDelegatedAction(input: DelegatedPolicyInput): AuthorizationEvaluation {
  const { request } = input;
  const now = Date.parse(input.now);
  if (
    !input.actorAccountId.trim()
    || !input.requestId.trim()
    || !input.permission.trim()
    || !request.subjectEmployeeId.trim()
    || !request.scopeUnitId.trim()
    || !Number.isFinite(now)
  ) {
    return { allowed: false, code: "invalid_context" };
  }

  if (validateOrganizationHierarchy(input.units, input.unitTypes).length > 0) {
    return { allowed: false, code: "invalid_organization_hierarchy" };
  }

  const unitById = new Map(input.units.map((unit) => [unit.id, unit]));
  const requestedScope = unitById.get(request.scopeUnitId);
  if (!requestedScope?.active) {
    return { allowed: false, code: "scope_not_found_or_inactive" };
  }

  const roleById = new Map(input.roles.map((role) => [role.id, role]));
  const activeAssignments = input.roleAssignments.filter((assignment) =>
    assignment.accountId === input.actorAccountId
    && isActiveAt(assignment.effectiveFrom, assignment.effectiveUntil, now)
  );
  if (activeAssignments.length === 0) {
    return { allowed: false, code: "no_active_role_assignment" };
  }

  const permissionAssignments = activeAssignments.filter((assignment) =>
    roleById.get(assignment.roleId)?.permissions.includes(input.permission) ?? false
  );
  if (permissionAssignments.length === 0) {
    return { allowed: false, code: "permission_not_granted" };
  }

  const inScopeAssignments = permissionAssignments.filter((assignment) => {
    const grantedScope = unitById.get(assignment.scopeUnitId);
    return Boolean(
      grantedScope?.active
      && isUnitWithinScope(request.scopeUnitId, assignment.scopeUnitId, input.units)
    );
  });
  if (inScopeAssignments.length === 0) {
    return { allowed: false, code: "outside_role_scope" };
  }

  const activeSubjectAssignments = input.employeeAssignments.filter((assignment) =>
    assignment.employeeId === request.subjectEmployeeId
    && isActiveAt(assignment.effectiveFrom, assignment.effectiveUntil, now)
  );
  if (activeSubjectAssignments.length === 0) {
    return { allowed: false, code: "no_active_subject_assignment" };
  }

  const subjectWithinScope = activeSubjectAssignments.some((assignment) => {
    const assignedUnit = unitById.get(assignment.unitId);
    return Boolean(
      assignedUnit?.active
      && isUnitWithinScope(assignment.unitId, request.scopeUnitId, input.units)
    );
  });
  if (!subjectWithinScope) {
    return { allowed: false, code: "subject_outside_scope" };
  }

  const context: AuthorizedActionContext = {
    actorAccountId: input.actorAccountId,
    ...(input.actorEmployeeId ? { actorEmployeeId: input.actorEmployeeId } : {}),
    subjectEmployeeId: request.subjectEmployeeId,
    scopeUnitId: request.scopeUnitId,
    permission: input.permission,
    requestId: input.requestId,
    ...(request.reason ? { reason: request.reason } : {})
  };

  return { allowed: true, context };
}
