export interface EmployeeIdentifier {
  /** Identifier namespace from an approved source; the official source is not selected yet. */
  system: string;
  value: string;
  displayLabel?: string;
}

/** A staff/person record. It does not imply that a login account exists. */
export interface EmployeeRecord {
  id: string;
  fullName: string;
  identifiers?: readonly EmployeeIdentifier[];
}

/** A time-bounded organizational/job assignment; distinct from access roles. */
export interface EmployeeUnitAssignment {
  id: string;
  employeeId: string;
  unitId: string;
  positionTitle: string;
  isPrimary: boolean;
  /** ISO date/time string; timezone and calendar policy must be finalized before persistence. */
  effectiveFrom: string;
  effectiveUntil?: string | null;
}

/** Login identity is separate from EmployeeRecord so staff may have no account. */
export interface UserAccount {
  id: string;
  issuer: string;
  subject: string;
  employeeId: string | null;
  status: "active" | "disabled";
}
