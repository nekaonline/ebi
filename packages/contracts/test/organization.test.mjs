import assert from "node:assert/strict";
import test from "node:test";
import {
  getAncestorUnits,
  getDescendantUnitIds,
  isUnitWithinScope,
  validateOrganizationHierarchy
} from "../dist/index.js";

const unitTypes = [
  { id: "university", label: "دانشگاه", category: "university", isScope: true },
  { id: "headquarters", label: "ستاد", category: "headquarters", isScope: true },
  { id: "custom-lab", label: "نوع قابل تعریف", category: "custom", isScope: false }
];

const units = [
  { id: "university-root", name: "دانشگاه نمونه", typeId: "university", parentId: null, active: true },
  { id: "buali", name: "بیمارستان بوعلی‌سینا ساری", typeId: "custom-lab", parentId: "university-root", active: true },
  { id: "emergency", name: "اورژانس", typeId: "custom-lab", parentId: "buali", active: true },
  { id: "headquarters-root", name: "ستاد نمونه", typeId: "headquarters", parentId: null, active: true }
];

test("accepts multiple roots and configurable unit types", () => {
  assert.deepEqual(validateOrganizationHierarchy(units, unitTypes), []);
});

test("reports duplicate ids, unknown types, missing parents, self-parenting and cycles", () => {
  const invalidUnits = [
    { id: "duplicate", name: "اول", typeId: "university", parentId: null, active: true },
    { id: "duplicate", name: "تکراری", typeId: "university", parentId: null, active: true },
    { id: "orphan", name: "والد ناموجود", typeId: "not-configured", parentId: "missing", active: true },
    { id: "self", name: "والد خود", typeId: "university", parentId: "self", active: true },
    { id: "cycle-a", name: "چرخه الف", typeId: "university", parentId: "cycle-b", active: true },
    { id: "cycle-b", name: "چرخه ب", typeId: "university", parentId: "cycle-a", active: true }
  ];

  const issues = validateOrganizationHierarchy(invalidUnits, unitTypes);
  const codes = new Set(issues.map((issue) => issue.code));

  assert.deepEqual(
    [...codes].sort(),
    ["cycle", "duplicate-unit-id", "missing-parent", "self-parent", "unknown-unit-type"].sort()
  );
});

test("returns stable ancestor and descendant order and checks a selected scope", () => {
  assert.deepEqual(
    getAncestorUnits("emergency", units).map((unit) => unit.id),
    ["university-root", "buali", "emergency"]
  );
  assert.deepEqual(getDescendantUnitIds("buali", units), ["emergency"]);
  assert.deepEqual(getDescendantUnitIds("buali", units, true), ["buali", "emergency"]);
  assert.equal(isUnitWithinScope("emergency", "buali", units), true);
  assert.equal(isUnitWithinScope("headquarters-root", "buali", units), false);
  assert.deepEqual(getAncestorUnits("unknown", units), []);
});

test("hierarchy traversal terminates safely for malformed cyclic input", () => {
  const cyclicUnits = [
    { id: "a", name: "الف", typeId: "university", parentId: "b", active: true },
    { id: "b", name: "ب", typeId: "university", parentId: "a", active: true }
  ];

  assert.deepEqual(getAncestorUnits("a", cyclicUnits).map((unit) => unit.id), ["b", "a"]);
  assert.deepEqual(new Set(getDescendantUnitIds("a", cyclicUnits)), new Set(["b"]));
});
