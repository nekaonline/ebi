import assert from "node:assert/strict";
import test from "node:test";
import {
  buildOrganizationForest,
  validateDirectorySnapshot,
  validateOrganizationSnapshot
} from "../dist/index.js";

const snapshot = {
  unitTypes: [
    { id: "hospital", label: "بیمارستان نمونه", category: "hospital", isScope: true },
    { id: "department", label: "واحد نمونه", category: "department", isScope: false }
  ],
  units: [
    { id: "hospital-1", name: "مرکز مصنوعی الف", typeId: "hospital", parentId: null, active: true },
    { id: "department-1", name: "واحد مصنوعی الف", typeId: "department", parentId: "hospital-1", active: true }
  ],
  employees: [
    { id: "employee-test-1", fullName: "کارمند آزمایشی یک" },
    { id: "employee-test-2", fullName: "کارمند آزمایشی دو" }
  ],
  assignments: [
    {
      id: "assignment-test-1",
      employeeId: "employee-test-1",
      unitId: "department-1",
      positionTitle: "عنوان آزمایشی",
      isPrimary: true,
      effectiveFrom: "2026-01-01T00:00:00.000Z",
      effectiveUntil: null
    }
  ]
};

test("accepts a structurally consistent synthetic directory snapshot", () => {
  assert.deepEqual(validateDirectorySnapshot(snapshot), []);
  assert.deepEqual(validateOrganizationSnapshot(snapshot.units, snapshot.unitTypes), []);
});

test("builds an organization forest in source order without mutating input", () => {
  const units = [
    { id: "root-a", name: "ریشه مصنوعی الف", typeId: "hospital", parentId: null, active: true },
    { id: "child-a1", name: "زیرواحد مصنوعی الف یک", typeId: "department", parentId: "root-a", active: true },
    { id: "root-b", name: "ریشه مصنوعی ب", typeId: "hospital", parentId: null, active: true },
    { id: "child-a2", name: "زیرواحد مصنوعی الف دو", typeId: "department", parentId: "root-a", active: true }
  ];
  const before = structuredClone(units);

  const result = buildOrganizationForest(units, snapshot.unitTypes);

  assert.equal(result.ok, true);
  if (!result.ok) assert.fail("Expected a valid organization forest.");
  assert.deepEqual(result.roots, [
    {
      unit: units[0],
      children: [
        { unit: units[1], children: [] },
        { unit: units[3], children: [] }
      ]
    },
    { unit: units[2], children: [] }
  ]);
  assert.notEqual(result.roots[0]?.unit, units[0]);
  assert.deepEqual(units, before);
});

test("returns sanitized issues instead of a partial forest for invalid organization data", () => {
  const result = buildOrganizationForest([{
    id: "private-unit-id",
    name: "واحد آزمایشی",
    typeId: "unknown-type-id",
    parentId: "private-parent-id",
    active: true
  }], snapshot.unitTypes);

  assert.equal(result.ok, false);
  if (result.ok) assert.fail("Expected malformed hierarchy to be rejected.");
  assert.deepEqual(result.issues, [
    { code: "unknown-unit-type", entity: "unit", index: 0, field: "typeId" },
    { code: "missing-parent", entity: "unit", index: 0, field: "parentId" }
  ]);
  assert.equal(JSON.stringify(result.issues).includes("private-unit-id"), false);
  assert.equal(JSON.stringify(result.issues).includes("private-parent-id"), false);
});

test("reports assignment references to missing employees and units", () => {
  const issues = validateDirectorySnapshot({
    ...snapshot,
    assignments: [{
      ...snapshot.assignments[0],
      employeeId: "missing-employee",
      unitId: "missing-unit"
    }]
  });

  assert.deepEqual(issues, [
    { code: "unknown-assignment-employee", entity: "assignment", index: 0, field: "employeeId" },
    { code: "unknown-assignment-unit", entity: "assignment", index: 0, field: "unitId" }
  ]);
  assert.equal(JSON.stringify(issues).includes("missing-employee"), false);
  assert.equal(JSON.stringify(issues).includes("missing-unit"), false);
});

test("reports empty and duplicate record ids without selecting source identifiers", () => {
  const issues = validateDirectorySnapshot({
    ...snapshot,
    unitTypes: [...snapshot.unitTypes, { ...snapshot.unitTypes[0] }],
    units: [...snapshot.units, { ...snapshot.units[0] }],
    employees: [...snapshot.employees, { ...snapshot.employees[0] }, { id: " ", fullName: "ردیف آزمایشی" }],
    assignments: [...snapshot.assignments, { ...snapshot.assignments[0] }]
  });

  assert.deepEqual(
    issues.map(({ code, entity }) => `${entity}:${code}`).sort(),
    [
      "assignment:duplicate-id",
      "employee:duplicate-id",
      "employee:empty-id",
      "unit-type:duplicate-id",
      "unit:duplicate-unit-id"
    ].sort()
  );
  assert.deepEqual(
    issues.find(({ code, entity }) => code === "duplicate-id" && entity === "employee"),
    { code: "duplicate-id", entity: "employee", index: 2, field: "id", relatedIndex: 0 }
  );
  assert.equal(JSON.stringify(issues).includes("employee-test-1"), false);
  assert.equal(JSON.stringify(issues).includes("hospital-1"), false);
  assert.equal(JSON.stringify(issues).includes("department-1"), false);
});

test("reports empty assignment identifiers and references", () => {
  const issues = validateDirectorySnapshot({
    ...snapshot,
    assignments: [{
      ...snapshot.assignments[0],
      id: " ",
      employeeId: " ",
      unitId: ""
    }]
  });

  assert.deepEqual(
    issues.map(({ code, entity }) => `${entity}:${code}`).sort(),
    [
      "assignment:empty-assignment-employee-id",
      "assignment:empty-assignment-unit-id",
      "assignment:empty-id"
    ].sort()
  );
});

test("reports malformed hierarchy and unknown unit types in the snapshot", () => {
  const issues = validateDirectorySnapshot({
    ...snapshot,
    units: [{
      id: "orphan-unit",
      name: "واحد مصنوعی یتیم",
      typeId: "unapproved-type",
      parentId: "sensitive-parent-id",
      active: true
    }],
    assignments: []
  });

  assert.deepEqual(issues, [
    { code: "unknown-unit-type", entity: "unit", index: 0, field: "typeId" },
    { code: "missing-parent", entity: "unit", index: 0, field: "parentId" }
  ]);
  assert.equal(JSON.stringify(issues).includes("orphan-unit"), false);
  assert.equal(JSON.stringify(issues).includes("sensitive-parent-id"), false);
});
