import assert from "node:assert/strict";
import test from "node:test";
import { validateDirectorySnapshot } from "../dist/index.js";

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

  assert.deepEqual(
    issues.map(({ code, entity, relatedId }) => ({ code, entity, relatedId })),
    [
      { code: "unknown-assignment-employee", entity: "assignment", relatedId: "missing-employee" },
      { code: "unknown-assignment-unit", entity: "assignment", relatedId: "missing-unit" }
    ]
  );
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
      parentId: "missing-parent",
      active: true
    }],
    assignments: []
  });

  assert.deepEqual(
    issues.map(({ code, entity, relatedId }) => ({ code, entity, relatedId })),
    [
      { code: "unknown-unit-type", entity: "unit", relatedId: "unapproved-type" },
      { code: "missing-parent", entity: "unit", relatedId: "missing-parent" }
    ]
  );
});
