import type { EmployeeRecord, EmployeeUnitAssignment } from "./people.js";
import type { OrganizationUnit, OrganizationUnitType } from "./organization.js";
import { validateOrganizationHierarchy } from "./organization.js";

export interface DirectorySnapshot {
  unitTypes: readonly OrganizationUnitType[];
  units: readonly OrganizationUnit[];
  employees: readonly EmployeeRecord[];
  assignments: readonly EmployeeUnitAssignment[];
}

export type DirectorySnapshotEntity = "unit-type" | "unit" | "employee" | "assignment";

export type DirectorySnapshotIssueCode =
  | "empty-id"
  | "duplicate-id"
  | "duplicate-unit-id"
  | "unknown-unit-type"
  | "missing-parent"
  | "self-parent"
  | "cycle"
  | "empty-assignment-employee-id"
  | "unknown-assignment-employee"
  | "empty-assignment-unit-id"
  | "unknown-assignment-unit";

/**
 * Structural problems that make a synthetic or imported directory snapshot
 * internally inconsistent. This deliberately does not evaluate authorization,
 * official identifiers, field visibility, employment-date semantics, or data
 * retention policy.
 */
export interface DirectorySnapshotIssue {
  code: DirectorySnapshotIssueCode;
  entity: DirectorySnapshotEntity;
  entityId: string;
  relatedId?: string;
}

function hasNonEmptyId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function collectIdIssues<T>(
  items: readonly T[],
  entity: DirectorySnapshotEntity,
  getId: (item: T) => unknown,
  issues: DirectorySnapshotIssue[]
): Set<string> {
  const ids = new Set<string>();

  for (const item of items) {
    const value = getId(item);
    if (!hasNonEmptyId(value)) {
      issues.push({ code: "empty-id", entity, entityId: typeof value === "string" ? value : "" });
      continue;
    }
    if (ids.has(value)) {
      issues.push({ code: "duplicate-id", entity, entityId: value });
      continue;
    }
    ids.add(value);
  }

  return ids;
}

/**
 * Checks non-empty/unique record keys, hierarchy integrity and assignment
 * references for a read-only directory snapshot. This is a pure data-contract check, not a
 * repository, business endpoint, authorization policy, or import mechanism.
 */
export function validateDirectorySnapshot(snapshot: DirectorySnapshot): DirectorySnapshotIssue[] {
  const issues: DirectorySnapshotIssue[] = [];

  collectIdIssues(snapshot.unitTypes, "unit-type", (item) => item.id, issues);
  const unitIds = new Set<string>();
  for (const unit of snapshot.units) {
    if (!hasNonEmptyId(unit.id)) {
      issues.push({ code: "empty-id", entity: "unit", entityId: unit.id });
    } else {
      unitIds.add(unit.id);
    }
  }
  const employeeIds = collectIdIssues(snapshot.employees, "employee", (item) => item.id, issues);
  collectIdIssues(snapshot.assignments, "assignment", (item) => item.id, issues);

  for (const hierarchyIssue of validateOrganizationHierarchy(snapshot.units, snapshot.unitTypes)) {
    issues.push({
      code: hierarchyIssue.code,
      entity: "unit",
      entityId: hierarchyIssue.unitId,
      ...(hierarchyIssue.relatedId !== undefined ? { relatedId: hierarchyIssue.relatedId } : {})
    });
  }

  for (const assignment of snapshot.assignments) {
    if (!hasNonEmptyId(assignment.employeeId)) {
      issues.push({
        code: "empty-assignment-employee-id",
        entity: "assignment",
        entityId: assignment.id
      });
    } else if (!employeeIds.has(assignment.employeeId)) {
      issues.push({
        code: "unknown-assignment-employee",
        entity: "assignment",
        entityId: assignment.id,
        relatedId: assignment.employeeId
      });
    }

    if (!hasNonEmptyId(assignment.unitId)) {
      issues.push({
        code: "empty-assignment-unit-id",
        entity: "assignment",
        entityId: assignment.id
      });
    } else if (!unitIds.has(assignment.unitId)) {
      issues.push({
        code: "unknown-assignment-unit",
        entity: "assignment",
        entityId: assignment.id,
        relatedId: assignment.unitId
      });
    }
  }

  return issues;
}
