"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode
} from "react";
import {
  defaultEmployees,
  defaultOrganizationUnits,
  defaultRoleAssignments,
  defaultRoles,
  defaultUnitTypes,
  type DemoEmployee,
  type DemoRole,
  type DemoRoleAssignment,
  type OrganizationUnit,
  type OrganizationUnitType
} from "@/lib/demo-data";
import type { ToastMessage, ToastTone } from "@/lib/ui-types";

interface NewUnitInput {
  name: string;
  typeId: string;
  parentId: string;
  location?: string;
}

interface NewEmployeeInput {
  personnelCode: string;
  fullName: string;
  title: string;
  unitId: string;
  hasAccount: boolean;
  roleId?: string;
}

interface AppDataValue {
  units: OrganizationUnit[];
  unitTypes: OrganizationUnitType[];
  employees: DemoEmployee[];
  roles: DemoRole[];
  roleAssignments: DemoRoleAssignment[];
  selectableUnits: OrganizationUnit[];
  selectedCenterId: string;
  selectedCenter?: OrganizationUnit;
  setSelectedCenterId: (id: string) => void;
  addUnitType: (label: string, isScope: boolean) => string;
  addUnit: (input: NewUnitInput) => string;
  addRole: (name: string, description: string, scopeUnitId: string | null) => string;
  addEmployee: (input: NewEmployeeInput) => string;
  assignRole: (employeeId: string, roleId: string, unitId: string) => void;
  notify: (message: string, tone?: ToastTone) => void;
}

const AppDataContext = createContext<AppDataValue | null>(null);

function createId(prefix: string): string {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`}`;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [units, setUnits] = useState(defaultOrganizationUnits);
  const [unitTypes, setUnitTypes] = useState(defaultUnitTypes);
  const [employees, setEmployees] = useState(defaultEmployees);
  const [roles, setRoles] = useState(defaultRoles);
  const [roleAssignments, setRoleAssignments] = useState(defaultRoleAssignments);
  const [selectedCenterId, setSelectedCenterId] = useState("hospital-buali");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((message: string, tone: ToastTone = "success") => {
    const id = createId("toast");
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3600);
  }, []);

  const addUnitType = useCallback((label: string, isScope: boolean) => {
    const id = `custom-${createId("type").replace(/[^a-zA-Z0-9-]/g, "").slice(-10).toLowerCase()}`;
    setUnitTypes((current) => [...current, { id, label, category: "custom", isScope }]);
    return id;
  }, []);

  const addUnit = useCallback((input: NewUnitInput) => {
    const id = createId("unit");
    const newUnit: OrganizationUnit = {
      id,
      name: input.name,
      typeId: input.typeId,
      parentId: input.parentId,
      active: true,
      location: input.location
    };
    setUnits((current) => [...current, newUnit]);
    return id;
  }, []);

  const addRole = useCallback((name: string, description: string, scopeUnitId: string | null) => {
    const id = createId("role");
    setRoles((current) => [...current, { id, name, description, scopeUnitId }]);
    return id;
  }, []);

  const assignRole = useCallback((employeeId: string, roleId: string, unitId: string) => {
    setRoleAssignments((current) => {
      const exists = current.some((assignment) =>
        assignment.employeeId === employeeId && assignment.roleId === roleId && assignment.unitId === unitId
      );
      if (exists) return current;
      return [...current, { id: createId("assignment"), employeeId, roleId, unitId }];
    });
  }, []);

  const addEmployee = useCallback((input: NewEmployeeInput) => {
    const id = createId("employee");
    setEmployees((current) => [
      {
        id,
        personnelCode: input.personnelCode,
        fullName: input.fullName,
        title: input.title,
        unitId: input.unitId,
        hasAccount: input.hasAccount,
        status: "فعال"
      },
      ...current
    ]);
    if (input.roleId) {
      setRoleAssignments((current) => [
        ...current,
        { id: createId("assignment"), employeeId: id, roleId: input.roleId!, unitId: input.unitId }
      ]);
    }
    return id;
  }, []);

  const selectableUnits = useMemo(() => {
    const selectableTypeIds = new Set(unitTypes.filter((type) => type.isScope).map((type) => type.id));
    return units.filter((unit) => selectableTypeIds.has(unit.typeId));
  }, [unitTypes, units]);

  const selectedCenter = units.find((unit) => unit.id === selectedCenterId);

  const value = useMemo<AppDataValue>(() => ({
    units,
    unitTypes,
    employees,
    roles,
    roleAssignments,
    selectableUnits,
    selectedCenterId,
    selectedCenter,
    setSelectedCenterId,
    addUnitType,
    addUnit,
    addRole,
    addEmployee,
    assignRole,
    notify
  }), [
    units,
    unitTypes,
    employees,
    roles,
    roleAssignments,
    selectableUnits,
    selectedCenterId,
    selectedCenter,
    addUnitType,
    addUnit,
    addRole,
    addEmployee,
    assignRole,
    notify
  ]);

  return (
    <AppDataContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={(id) => setToasts((current) => current.filter((toast) => toast.id !== id))} />
    </AppDataContext.Provider>
  );
}

export function useAppData(): AppDataValue {
  const context = useContext(AppDataContext);
  if (!context) throw new Error("useAppData must be used inside AppProviders");
  return context;
}

function ToastViewport({ toasts, onDismiss }: { toasts: ToastMessage[]; onDismiss: (id: string) => void }) {
  return (
    <div className="toast-viewport" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.tone}`} role="status">
          <span>{toast.message}</span>
          <button type="button" aria-label="بستن پیام" onClick={() => onDismiss(toast.id)}>×</button>
        </div>
      ))}
    </div>
  );
}
