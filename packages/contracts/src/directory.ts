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
export type DirectorySnapshotField = "id" | "typeId" | "parentId" | "employeeId" | "unitId";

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
 * internally inconsistent. Issues identify row indexes, never raw record IDs.
 * This deliberately does not evaluate authorization, official identifiers,
 * field visibility, employment-date semantics, or data retention policy.
 */
export interface DirectorySnapshotIssue {
  code: DirectorySnapshotIssueCode;
  entity: DirectorySnapshotEntity;
  index: number;
  field?: DirectorySnapshotField;
  relatedIndex?: number;
}

function hasNonEmptyId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function collectIdIssues<T>(
  items: readonly T[],
  entity: DirectorySnapshotEntity,
  getId: (item: T) => unknown,
  issues: DirectorySnapshotIssue[],
  duplicateCode: DirectorySnapshotIssueCode = "duplicate-id"
): Map<string, number> {
  const indexById = new Map<string, number>();

  items.forEach((item, index) => {
    const value = getId(item);
    if (!hasNonEmptyId(value)) {
      issues.push({ code: "empty-id", entity, index, field: "id" });
      return;
    }

    const firstIndex = indexById.get(value);
    if (firstIndex !== undefined) {
      issues.push({
        code: duplicateCode,
        entity,
        index,
        field: "id",
        relatedIndex: firstIndex
      });
      return;
    }

    indexById.set(value, index);
  });

  return indexById;
}

/**
 * Checks non-empty/unique record keys, hierarchy integrity and assignment
 * references for a read-only directory snapshot. This is a pure data-contract
 * check, not a repository, business endpoint, authorization policy, or import
 * mechanism.
 */
export function validateDirectorySnapshot(snapshot: DirectorySnapshot): DirectorySnapshotIssue[] {
  const issues: DirectorySnapshotIssue[] = [];

  collectIdIssues(snapshot.unitTypes, "unit-type", (item) => item.id, issues);
  const unitIndexById = collectIdIssues(
    snapshot.units,
    "unit",
    (item) => item.id,
    issues,
    "duplicate-unit-id"
  );
  const employeeIndexById = collectIdIssues(snapshot.employees, "employee", (item) => item.id, issues);
  collectIdIssues(snapshot.assignments, "assignment", (item) => item.id, issues);

  const uniquelyIdentifiedUnits = snapshot.units.filter((unit, index) =>
    hasNonEmptyId(unit.id) && unitIndexById.get(unit.id) === index
  );
  for (const hierarchyIssue of validateOrganizationHierarchy(uniquelyIdentifiedUnits, snapshot.unitTypes)) {
    const index = unitIndexById.get(hierarchyIssue.unitId);
    if (index === undefined) continue;

    const field: DirectorySnapshotField | undefined = hierarchyIssue.code === "unknown-unit-type"
      ? "typeId"
      : hierarchyIssue.code === "missing-parent"
        || hierarchyIssue.code === "self-parent"
        || hierarchyIssue.code === "cycle"
        ? "parentId"
        : undefined;
    const relatedIndex = hierarchyIssue.relatedId !== undefined
      && (hierarchyIssue.code === "missing-parent"
        || hierarchyIssue.code === "self-parent"
        || hierarchyIssue.code === "cycle")
      ? unitIndexById.get(hierarchyIssue.relatedId)
      : undefined;

    issues.push({
      code: hierarchyIssue.code,
      entity: "unit",
      index,
      ...(field ? { field } : {}),
      ...(relatedIndex !== undefined ? { relatedIndex } : {})
    });
  }

  snapshot.assignments.forEach((assignment, index) => {
    if (!hasNonEmptyId(assignment.employeeId)) {
      issues.push({ code: "empty-assignment-employee-id", entity: "assignment", index, field: "employeeId" });
    } else if (!employeeIndexById.has(assignment.employeeId)) {
      issues.push({ code: "unknown-assignment-employee", entity: "assignment", index, field: "employeeId" });
    }

    if (!hasNonEmptyId(assignment.unitId)) {
      issues.push({ code: "empty-assignment-unit-id", entity: "assignment", index, field: "unitId" });
    } else if (!unitIndexById.has(assignment.unitId)) {
      issues.push({ code: "unknown-assignment-unit", entity: "assignment", index, field: "unitId" });
    }
  });

  return issues;
}
