import { getAncestorUnits, isUnitWithinScope } from "@ebi/contracts";
import type {
  OrganizationUnit,
  OrganizationUnitType,
  UnitTypeCategory
} from "@ebi/contracts";

export type { OrganizationUnit, OrganizationUnitType, UnitTypeCategory } from "@ebi/contracts";

export interface DemoEmployee {
  id: string;
  personnelCode: string;
  fullName: string;
  title: string;
  unitId: string;
  hasAccount: boolean;
  status: "فعال" | "مرخصی" | "غیرفعال";
}

export interface DemoRole {
  id: string;
  name: string;
  description: string;
  scopeUnitId: string | null;
}

export interface DemoRoleAssignment {
  id: string;
  employeeId: string;
  roleId: string;
  unitId: string;
}

export const defaultUnitTypes: OrganizationUnitType[] = [
  { id: "university", label: "دانشگاه", category: "university", isScope: true },
  { id: "headquarters", label: "ستاد", category: "headquarters", isScope: true },
  { id: "deputy", label: "معاونت", category: "deputy", isScope: false },
  { id: "hospital", label: "بیمارستان", category: "hospital", isScope: true },
  { id: "health-network", label: "شبکه بهداشت و درمان", category: "health", isScope: true },
  { id: "health-center", label: "مرکز بهداشت / مرکز جامع سلامت", category: "health", isScope: true },
  { id: "department", label: "بخش / واحد", category: "department", isScope: false },
  { id: "administration", label: "اداره / مدیریت", category: "administration", isScope: false },
  { id: "custom", label: "نوع سفارشی", category: "custom", isScope: false }
];

export const defaultOrganizationUnits: OrganizationUnit[] = [
  { id: "university", name: "دانشگاه علوم پزشکی و خدمات بهداشتی درمانی مازندران", typeId: "university", parentId: null, active: true, location: "ساری" },
  { id: "headquarters", name: "ستاد دانشگاه", typeId: "headquarters", parentId: "university", active: true, location: "ساری" },
  { id: "deputy-health", name: "معاونت بهداشت", typeId: "deputy", parentId: "headquarters", active: true, location: "ساری" },
  { id: "deputy-treatment", name: "معاونت درمان", typeId: "deputy", parentId: "headquarters", active: true, location: "ساری" },
  { id: "deputy-development", name: "معاونت توسعه مدیریت و منابع", typeId: "deputy", parentId: "headquarters", active: true, location: "ساری" },
  { id: "deputy-education", name: "معاونت آموزشی", typeId: "deputy", parentId: "headquarters", active: true, location: "ساری" },
  { id: "treatment-centers", name: "مراکز درمانی دانشگاه", typeId: "administration", parentId: "deputy-treatment", active: true, location: "مازندران" },
  { id: "hospital-buali", name: "بیمارستان بوعلی‌سینا ساری", typeId: "hospital", parentId: "treatment-centers", active: true, location: "ساری" },
  { id: "buali-emergency", name: "اورژانس", typeId: "department", parentId: "hospital-buali", active: true, location: "ساری" },
  { id: "buali-internal", name: "بخش داخلی", typeId: "department", parentId: "hospital-buali", active: true, location: "ساری" },
  { id: "buali-icu", name: "مراقبت‌های ویژه (ICU)", typeId: "department", parentId: "hospital-buali", active: true, location: "ساری" },
  { id: "buali-hr", name: "کارگزینی و منابع انسانی", typeId: "administration", parentId: "hospital-buali", active: true, location: "ساری" },
  { id: "buali-secretariat", name: "دبیرخانه", typeId: "administration", parentId: "hospital-buali", active: true, location: "ساری" },
  { id: "buali-support", name: "پشتیبانی و خدمات", typeId: "department", parentId: "hospital-buali", active: true, location: "ساری" },
  { id: "hospital-imam", name: "بیمارستان امام خمینی (ره) ساری", typeId: "hospital", parentId: "treatment-centers", active: true, location: "ساری" },
  { id: "hospital-razi", name: "بیمارستان رازی قائم‌شهر", typeId: "hospital", parentId: "treatment-centers", active: true, location: "قائم‌شهر" },
  { id: "health-networks", name: "شبکه‌های بهداشت و درمان", typeId: "administration", parentId: "deputy-health", active: true, location: "مازندران" },
  { id: "health-network-sari", name: "شبکه بهداشت و درمان شهرستان ساری", typeId: "health-network", parentId: "health-networks", active: true, location: "ساری" },
  { id: "health-center-sari", name: "مرکز جامع سلامت شهری ساری", typeId: "health-center", parentId: "health-network-sari", active: true, location: "ساری" },
  { id: "health-network-qaem", name: "شبکه بهداشت و درمان قائم‌شهر", typeId: "health-network", parentId: "health-networks", active: true, location: "قائم‌شهر" },
  { id: "hq-hr", name: "مدیریت منابع انسانی ستاد", typeId: "administration", parentId: "deputy-development", active: true, location: "ساری" },
  { id: "hq-secretariat", name: "دبیرخانه مرکزی دانشگاه", typeId: "administration", parentId: "headquarters", active: true, location: "ساری" }
];

export const defaultEmployees: DemoEmployee[] = [
  { id: "emp-1001", personnelCode: "۱۰۲۴۸۱", fullName: "دکتر مهرداد صادقی", title: "رئیس بیمارستان", unitId: "hospital-buali", hasAccount: true, status: "فعال" },
  { id: "emp-1002", personnelCode: "۱۰۳۰۱۵", fullName: "مریم رحیمی", title: "سرپرستار اورژانس", unitId: "buali-emergency", hasAccount: true, status: "فعال" },
  { id: "emp-1003", personnelCode: "۱۰۳۲۷۷", fullName: "نرگس زمانی", title: "کارشناس دبیرخانه", unitId: "buali-secretariat", hasAccount: true, status: "فعال" },
  { id: "emp-1004", personnelCode: "۱۰۴۰۹۲", fullName: "فاطمه جعفری", title: "کارشناس منابع انسانی", unitId: "buali-hr", hasAccount: true, status: "فعال" },
  { id: "emp-1005", personnelCode: "۱۰۵۸۳۱", fullName: "علی ابراهیمی", title: "پرستار", unitId: "buali-emergency", hasAccount: false, status: "فعال" },
  { id: "emp-1006", personnelCode: "۱۰۶۱۰۴", fullName: "لیلا احمدی", title: "کمک‌بهیار", unitId: "buali-internal", hasAccount: false, status: "مرخصی" },
  { id: "emp-1007", personnelCode: "۱۰۷۳۶۶", fullName: "محمد موسوی", title: "کارشناس پشتیبانی", unitId: "buali-support", hasAccount: true, status: "فعال" },
  { id: "emp-1008", personnelCode: "۲۰۲۰۸۴", fullName: "دکتر کیانوش نادری", title: "رئیس بیمارستان", unitId: "hospital-imam", hasAccount: true, status: "فعال" },
  { id: "emp-1009", personnelCode: "۳۰۱۱۹۲", fullName: "سارا کریمی", title: "کارشناس بهداشت خانواده", unitId: "health-center-sari", hasAccount: false, status: "فعال" },
  { id: "emp-1010", personnelCode: "۴۰۱۵۷۰", fullName: "حسین محمدی", title: "مدیر منابع انسانی ستاد", unitId: "hq-hr", hasAccount: true, status: "فعال" },
  { id: "emp-1011", personnelCode: "۱۰۸۹۳۳", fullName: "رضا قاسمی", title: "کارشناس منابع انسانی", unitId: "buali-hr", hasAccount: false, status: "فعال" },
  { id: "emp-1012", personnelCode: "۱۰۹۴۱۱", fullName: "پریسا موسوی", title: "پرستار بخش ICU", unitId: "buali-icu", hasAccount: true, status: "فعال" }
];

export const defaultRoles: DemoRole[] = [
  { id: "role-hospital-director", name: "مدیر مرکز", description: "مدیریت عملیاتی مرکز در محدوده مجاز", scopeUnitId: null },
  { id: "role-unit-manager", name: "مسئول واحد", description: "رسیدگی به امور واحد و نیروهای زیرمجموعه", scopeUnitId: null },
  { id: "role-secretariat", name: "کارشناس دبیرخانه", description: "ثبت و توزیع مکاتبات", scopeUnitId: null },
  { id: "role-hr", name: "کارشناس منابع انسانی", description: "بررسی درخواست‌های پرسنلی طبق سیاست", scopeUnitId: null },
  { id: "role-attendance", name: "کارشناس حضور و غیاب", description: "رسیدگی به رخدادها و اصلاحیه‌های تردد", scopeUnitId: null },
  { id: "role-nurse-manager", name: "سرپرستار", description: "مدیریت شیفت و نیروهای پرستاری", scopeUnitId: null },
  { id: "role-clerk", name: "کارمند", description: "کاربر عادی سازمانی", scopeUnitId: null },
  { id: "role-system-admin", name: "مدیر سامانه", description: "پیکربندی فنی با دسترسی محدود و حسابرسی‌شده", scopeUnitId: null }
];

export const defaultRoleAssignments: DemoRoleAssignment[] = [
  { id: "ra-1", employeeId: "emp-1001", roleId: "role-hospital-director", unitId: "hospital-buali" },
  { id: "ra-2", employeeId: "emp-1002", roleId: "role-nurse-manager", unitId: "buali-emergency" },
  { id: "ra-3", employeeId: "emp-1003", roleId: "role-secretariat", unitId: "buali-secretariat" },
  { id: "ra-4", employeeId: "emp-1004", roleId: "role-hr", unitId: "buali-hr" },
  { id: "ra-5", employeeId: "emp-1005", roleId: "role-clerk", unitId: "buali-emergency" },
  { id: "ra-6", employeeId: "emp-1006", roleId: "role-clerk", unitId: "buali-internal" },
  { id: "ra-7", employeeId: "emp-1010", roleId: "role-hr", unitId: "hq-hr" }
];

export const hospitalsAndCenters = defaultOrganizationUnits.filter((unit) =>
  ["hospital", "health-network", "health-center"].includes(unit.typeId)
);

export const unitTypeIcon: Record<UnitTypeCategory, string> = {
  university: "university",
  headquarters: "headquarters",
  deputy: "deputy",
  hospital: "hospital",
  health: "health",
  department: "department",
  administration: "administration",
  custom: "custom"
};

export function getUnitTypeLabel(typeId: string, types: OrganizationUnitType[] = defaultUnitTypes): string {
  return types.find((type) => type.id === typeId)?.label ?? "واحد سازمانی";
}

export function getUnitById(unitId: string, units: OrganizationUnit[] = defaultOrganizationUnits): OrganizationUnit | undefined {
  return units.find((unit) => unit.id === unitId);
}

export function getAncestors(unitId: string, units: OrganizationUnit[]): OrganizationUnit[] {
  return getAncestorUnits(unitId, units);
}

export function isDescendantOrSelf(unitId: string, ancestorId: string, units: OrganizationUnit[]): boolean {
  return isUnitWithinScope(unitId, ancestorId, units);
}
