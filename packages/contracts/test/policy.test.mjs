import assert from "node:assert/strict";
import test from "node:test";
import { evaluateDelegatedAction } from "../dist/index.js";

const unitTypes = [
  { id: "university", label: "دانشگاه", category: "university", isScope: true },
  { id: "hospital", label: "بیمارستان", category: "hospital", isScope: true },
  { id: "department", label: "بخش", category: "department", isScope: false }
];

const units = [
  { id: "university", name: "دانشگاه نمونه", typeId: "university", parentId: null, active: true },
  { id: "hospital-a", name: "مرکز الف", typeId: "hospital", parentId: "university", active: true },
  { id: "department-a", name: "واحد الف", typeId: "department", parentId: "hospital-a", active: true },
  { id: "hospital-b", name: "مرکز ب", typeId: "hospital", parentId: "university", active: true },
  { id: "department-b", name: "واحد ب", typeId: "department", parentId: "hospital-b", active: true }
];

const roles = [
  {
    id: "role-hr-review",
    code: "hr-review",
    name: "بررسی‌کننده نمونه",
    permissions: ["leave.request.review"]
  }
];

const roleAssignments = [
  {
    id: "role-assignment-1",
    accountId: "account-manager",
    roleId: "role-hr-review",
    scopeUnitId: "hospital-a",
    effectiveFrom: "2026-01-01T00:00:00.000Z",
    effectiveUntil: null
  }
];

const employeeAssignments = [
  {
    id: "employment-1",
    employeeId: "employee-1",
    unitId: "department-a",
    positionTitle: "کارمند نمونه",
    isPrimary: true,
    effectiveFrom: "2026-01-01T00:00:00.000Z",
    effectiveUntil: null
  },
  {
    id: "employment-2",
    employeeId: "employee-2",
    unitId: "department-b",
    positionTitle: "کارمند مرکز دیگر",
    isPrimary: true,
    effectiveFrom: "2026-01-01T00:00:00.000Z",
    effectiveUntil: null
  }
];

const baseInput = {
  actorAccountId: "account-manager",
  actorEmployeeId: "manager-employee",
  requestId: "request-123",
  permission: "leave.request.review",
  now: "2026-12-15T12:00:00.000Z",
  request: {
    subjectEmployeeId: "employee-1",
    scopeUnitId: "hospital-a",
    reason: "بررسی نمونه"
  },
  roles,
  roleAssignments,
  employeeAssignments,
  units,
  unitTypes
};

function evaluate(overrides = {}) {
  return evaluateDelegatedAction({
    ...baseInput,
    ...overrides,
    request: { ...baseInput.request, ...overrides.request }
  });
}

test("allows an in-scope delegated action and builds server actor separately", () => {
  const result = evaluate({
    request: { actorAccountId: "spoofed-client-account" }
  });

  assert.equal(result.allowed, true);
  assert.deepEqual(result.context, {
    actorAccountId: "account-manager",
    actorEmployeeId: "manager-employee",
    subjectEmployeeId: "employee-1",
    scopeUnitId: "hospital-a",
    permission: "leave.request.review",
    requestId: "request-123",
    reason: "بررسی نمونه"
  });
});

test("denies an employee assigned outside the requested organization scope", () => {
  const result = evaluate({ request: { subjectEmployeeId: "employee-2" } });
  assert.deepEqual(result, { allowed: false, code: "subject_outside_scope" });
});

test("denies a request for a different center outside the account's role scope", () => {
  const result = evaluate({ request: { scopeUnitId: "hospital-b" } });
  assert.deepEqual(result, { allowed: false, code: "outside_role_scope" });
});

test("denies permissions not granted by an active role assignment", () => {
  const result = evaluate({ permission: "letter.sign" });
  assert.deepEqual(result, { allowed: false, code: "permission_not_granted" });
});

test("denies expired role assignments and missing subject assignments", () => {
  const expired = evaluate({
    roleAssignments: [{ ...roleAssignments[0], effectiveUntil: "2026-12-01T00:00:00.000Z" }]
  });
  const noEmployment = evaluate({ employeeAssignments: [] });

  assert.deepEqual(expired, { allowed: false, code: "no_active_role_assignment" });
  assert.deepEqual(noEmployment, { allowed: false, code: "no_active_subject_assignment" });
});

test("fails closed when the organization hierarchy is malformed", () => {
  const malformedUnits = [
    { id: "cycle-a", name: "الف", typeId: "hospital", parentId: "cycle-b", active: true },
    { id: "cycle-b", name: "ب", typeId: "hospital", parentId: "cycle-a", active: true }
  ];

  const result = evaluate({ units: malformedUnits });
  assert.deepEqual(result, { allowed: false, code: "invalid_organization_hierarchy" });
});
