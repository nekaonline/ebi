export type UnitTypeCategory =
  | "university"
  | "headquarters"
  | "deputy"
  | "hospital"
  | "health"
  | "department"
  | "administration"
  | "custom";

/** Configurable dictionary entry; this is not an authorization role. */
export interface OrganizationUnitType {
  id: string;
  label: string;
  category: UnitTypeCategory;
  isScope: boolean;
  description?: string;
}

/** A node in a configurable organizational forest. */
export interface OrganizationUnit {
  id: string;
  name: string;
  typeId: string;
  parentId: string | null;
  active: boolean;
  location?: string;
}

export type HierarchyIssueCode =
  | "duplicate-unit-id"
  | "unknown-unit-type"
  | "missing-parent"
  | "self-parent"
  | "cycle";

export interface HierarchyIssue {
  code: HierarchyIssueCode;
  unitId: string;
  relatedId?: string;
}

/**
 * Checks structural consistency without imposing a university-specific chart.
 * Multiple roots and arbitrary configured unit types are valid.
 */
export function validateOrganizationHierarchy(
  units: readonly OrganizationUnit[],
  types: readonly OrganizationUnitType[]
): HierarchyIssue[] {
  const issues: HierarchyIssue[] = [];
  const typeIds = new Set(types.map((type) => type.id));
  const unitById = new Map<string, OrganizationUnit>();
  const duplicateIds = new Set<string>();

  for (const unit of units) {
    if (unitById.has(unit.id)) {
      if (!duplicateIds.has(unit.id)) {
        issues.push({ code: "duplicate-unit-id", unitId: unit.id });
        duplicateIds.add(unit.id);
      }
    } else {
      unitById.set(unit.id, unit);
    }

    if (!typeIds.has(unit.typeId)) {
      issues.push({ code: "unknown-unit-type", unitId: unit.id, relatedId: unit.typeId });
    }
  }

  for (const unit of unitById.values()) {
    if (unit.parentId === unit.id) {
      issues.push({ code: "self-parent", unitId: unit.id, relatedId: unit.parentId });
      continue;
    }
    if (unit.parentId !== null && !unitById.has(unit.parentId)) {
      issues.push({ code: "missing-parent", unitId: unit.id, relatedId: unit.parentId });
    }
  }

  const settled = new Set<string>();
  const reportedCycles = new Set<string>();

  for (const startId of unitById.keys()) {
    if (settled.has(startId)) continue;

    const path: string[] = [];
    const positionInPath = new Map<string, number>();
    let currentId: string | null = startId;

    while (currentId !== null && unitById.has(currentId) && !settled.has(currentId)) {
      const cycleStart = positionInPath.get(currentId);
      if (cycleStart !== undefined) {
        const cycleIds = path.slice(cycleStart);
        const cycleKey = [...cycleIds].sort().join("\u0000");
        if (!reportedCycles.has(cycleKey)) {
          const parentId = unitById.get(currentId)?.parentId;
          issues.push(parentId === null || parentId === undefined
            ? { code: "cycle", unitId: currentId }
            : { code: "cycle", unitId: currentId, relatedId: parentId });
          reportedCycles.add(cycleKey);
        }
        break;
      }

      positionInPath.set(currentId, path.length);
      path.push(currentId);
      currentId = unitById.get(currentId)?.parentId ?? null;
    }

    for (const id of path) settled.add(id);
  }

  return issues;
}

function indexFirstUnitById(units: readonly OrganizationUnit[]): Map<string, OrganizationUnit> {
  const byId = new Map<string, OrganizationUnit>();
  for (const unit of units) {
    if (!byId.has(unit.id)) byId.set(unit.id, unit);
  }
  return byId;
}

/** Returns the unit and its ancestors, ordered root-to-leaf; unknown ids return []. */
export function getAncestorUnits(
  unitId: string,
  units: readonly OrganizationUnit[]
): OrganizationUnit[] {
  const byId = indexFirstUnitById(units);
  const chain: OrganizationUnit[] = [];
  const visited = new Set<string>();
  let currentId: string | null = unitId;

  while (currentId !== null && !visited.has(currentId)) {
    visited.add(currentId);
    const current = byId.get(currentId);
    if (!current) break;
    chain.unshift(current);
    currentId = current.parentId;
  }

  return chain;
}

/** Returns descendant ids; the input id is excluded unless includeSelf is true. */
export function getDescendantUnitIds(
  unitId: string,
  units: readonly OrganizationUnit[],
  includeSelf = false
): string[] {
  const byId = indexFirstUnitById(units);
  if (!byId.has(unitId)) return [];

  const childrenByParent = new Map<string, string[]>();
  for (const unit of byId.values()) {
    if (unit.parentId === null) continue;
    const children = childrenByParent.get(unit.parentId) ?? [];
    children.push(unit.id);
    childrenByParent.set(unit.parentId, children);
  }

  const visited = new Set<string>([unitId]);
  const result: string[] = includeSelf ? [unitId] : [];
  const queue = [...(childrenByParent.get(unitId) ?? [])];

  for (let index = 0; index < queue.length; index += 1) {
    const childId = queue[index];
    if (childId === undefined || visited.has(childId)) continue;
    visited.add(childId);
    result.push(childId);
    queue.push(...(childrenByParent.get(childId) ?? []));
  }

  return result;
}

/**
 * Pure hierarchy helper for validated data. It is not a replacement for a
 * server-side authorization query or a database-enforced scope check.
 */
export function isUnitWithinScope(
  unitId: string,
  scopeUnitId: string,
  units: readonly OrganizationUnit[]
): boolean {
  return getAncestorUnits(unitId, units).some((unit) => unit.id === scopeUnitId);
}
