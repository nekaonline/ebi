"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { CalendarClock, ChevronDown, Download, FilePlus2, Search, ShieldCheck, SlidersHorizontal, UserPlus, UsersRound, X } from "lucide-react";
import { useAppData } from "@/components/app-providers";
import { Button, FormField, MetricCard, Modal, PageHeading, SelectField, StatusPill, Surface, SurfaceHeading, TextField } from "@/components/ui";
import { getUnitTypeLabel, isDescendantOrSelf } from "@/lib/demo-data";
import { initials, faNumber } from "@/lib/format";

export default function EmployeesPage() {
  const router = useRouter();
  const { employees, units, unitTypes, roles, roleAssignments, selectedCenter, selectedCenterId, addEmployee, notify } = useAppData();
  const [query, setQuery] = useState("");
  const [accountFilter, setAccountFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [newOpen, setNewOpen] = useState(false);
  const [proxyEmployeeId, setProxyEmployeeId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [personnelCode, setPersonnelCode] = useState("");
  const [title, setTitle] = useState("");
  const [unitId, setUnitId] = useState("buali-emergency");
  const [roleId, setRoleId] = useState("role-clerk");
  const [hasAccount, setHasAccount] = useState(false);

  const scopedUnits = units.filter((unit) => isDescendantOrSelf(unit.id, selectedCenterId, units));
  const filteredEmployees = useMemo(() => employees.filter((employee) => {
    const inScope = isDescendantOrSelf(employee.unitId, selectedCenterId, units);
    const matchesQuery = !query.trim() || `${employee.fullName} ${employee.personnelCode} ${employee.title}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesAccount = accountFilter === "all" || (accountFilter === "account" ? employee.hasAccount : !employee.hasAccount);
    const matchesStatus = statusFilter === "all" || employee.status === statusFilter;
    return inScope && matchesQuery && matchesAccount && matchesStatus;
  }), [employees, selectedCenterId, units, query, accountFilter, statusFilter]);

  const accountlessCount = employees.filter((employee) => isDescendantOrSelf(employee.unitId, selectedCenterId, units) && !employee.hasAccount).length;
  const activeCount = employees.filter((employee) => isDescendantOrSelf(employee.unitId, selectedCenterId, units) && employee.status === "فعال").length;

  const submitEmployee = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!fullName.trim() || !personnelCode.trim() || !unitId) return;
    const newId = addEmployee({ personnelCode: personnelCode.trim(), fullName: fullName.trim(), title: title.trim() || "کارمند", unitId, hasAccount, roleId: roleId || undefined });
    setNewOpen(false);
    setFullName("");
    setPersonnelCode("");
    setTitle("");
    setHasAccount(false);
    notify(`پرونده ${newId} در داده نمایشی ثبت شد.`, "success");
  };

  const selectedProxyEmployee = employees.find((employee) => employee.id === proxyEmployeeId);
  const roleForEmployee = (employeeId: string) => {
    const assignment = roleAssignments.find((item) => item.employeeId === employeeId);
    return roles.find((role) => role.id === assignment?.roleId)?.name ?? "بدون نقش";
  };

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="سرمایه انسانی"
        title="کارکنان"
        description={`پرونده‌های نیروی انسانی، انتساب سازمانی و حساب‌های ورود در ${selectedCenter?.name ?? "محدوده انتخاب‌شده"}.`}
        action={<><Button variant="secondary" onClick={() => notify("خروجی CSV در نسخه نمایشی به فایل واقعی متصل نیست.", "info")}><Download size={16} /> خروجی</Button><Button onClick={() => setNewOpen(true)}><UserPlus size={17} /> افزودن نیرو</Button></>}
      />

      <div className="metrics-grid metrics-grid-three">
        <MetricCard label="کل پرونده‌های این محدوده" value={faNumber(filteredEmployees.length)} detail="نمونه نمایشی · فیلترهای جاری" icon={<UsersRound size={19} />} tone="blue" />
        <MetricCard label="نیروی فعال" value={faNumber(activeCount)} detail="بر اساس وضعیت پرونده" icon={<ShieldCheck size={19} />} tone="teal" />
        <MetricCard label="بدون حساب ورود" value={faNumber(accountlessCount)} detail="قابل انجام کار توسط مسئول مجاز" icon={<CalendarClock size={19} />} tone="amber" />
      </div>

      <Surface className="employees-surface">
        <SurfaceHeading title="فهرست کارکنان" subtitle="پرونده کارمند مستقل از داشتن حساب کاربری است" />
        <div className="table-toolbar">
          <div className="table-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جستجو با نام، کد پرسنلی یا سمت" aria-label="جستجوی کارکنان" />{query && <button onClick={() => setQuery("")} aria-label="پاک کردن"><X size={14} /></button>}</div>
          <div className="table-filters">
            <label><span>حساب</span><SelectField value={accountFilter} onChange={(event) => setAccountFilter(event.target.value)}><option value="all">همه کارکنان</option><option value="account">دارای حساب</option><option value="no-account">بدون حساب</option></SelectField><ChevronDown size={13} /></label>
            <label><span>وضعیت</span><SelectField value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">همه وضعیت‌ها</option><option value="فعال">فعال</option><option value="مرخصی">مرخصی</option><option value="غیرفعال">غیرفعال</option></SelectField><ChevronDown size={13} /></label>
            <button className="filter-button" onClick={() => { setAccountFilter("all"); setStatusFilter("all"); setQuery(""); }}><SlidersHorizontal size={15} /> پاک‌سازی</button>
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table employee-table">
            <thead><tr><th>کارمند</th><th>کد پرسنلی</th><th>واحد سازمانی</th><th>نقش در محدوده</th><th>حساب کاربری</th><th>وضعیت</th><th>عملیات</th></tr></thead>
            <tbody>
              {filteredEmployees.map((employee) => {
                const unit = units.find((item) => item.id === employee.unitId);
                const unitType = unitTypes.find((item) => item.id === unit?.typeId);
                return <tr key={employee.id}>
                  <td><div className="table-main"><span className={`person-avatar ${employee.status === "مرخصی" ? "avatar-violet" : ""}`}>{initials(employee.fullName)}</span><span><strong>{employee.fullName}</strong><small>{employee.title}</small></span></div></td>
                  <td><span className="personnel-code">{employee.personnelCode}</span></td>
                  <td><div className="unit-cell"><span>{unit?.name ?? "—"}</span><small>{unitType?.label ?? getUnitTypeLabel(unit?.typeId ?? "", unitTypes)}</small></div></td>
                  <td><span className="role-chip">{roleForEmployee(employee.id)}</span></td>
                  <td><StatusPill status={employee.hasAccount ? "دارای حساب" : "بدون حساب"} tone={employee.hasAccount ? "teal" : "gray"} /></td>
                  <td><StatusPill status={employee.status} /></td>
                  <td><div className="table-action-group"><button className="button button-secondary button-small" onClick={() => setProxyEmployeeId(employee.id)}><UsersRound size={14} /> اقدام به نیابت</button><button className="icon-button small-icon" aria-label="ثبت مرخصی" onClick={() => { router.push(`/leave?subject=${encodeURIComponent(employee.id)}`); }}><CalendarClock size={16} /></button></div></td>
                </tr>;
              })}
            </tbody>
          </table>
          {!filteredEmployees.length && <div className="empty-state"><UsersRound size={24} /><strong>کارمندی پیدا نشد</strong><span>فیلترها را تغییر دهید یا نیروی جدید اضافه کنید.</span></div>}
        </div>
        <div className="table-bottomline"><span>نمایش {faNumber(filteredEmployees.length)} پرونده از {faNumber(employees.filter((employee) => isDescendantOrSelf(employee.unitId, selectedCenterId, units)).length)} نفر در این محدوده</span><span>صفحه ۱ از ۱</span></div>
      </Surface>

      <div className="delegation-explainer"><span className="delegation-icon"><ShieldCheck size={18} /></span><div><strong>اقدام برای کارکنان بدون حساب هم پشتیبانی می‌شود</strong><p>مسئول واردشده با هویت خودش اقدام می‌کند؛ کارمند موضوع عملیات جدا ثبت می‌شود و مجوز محدوده/نقش باید در API کنترل و در Audit ثبت شود.</p></div><Link href="/workflows">مشاهده اصول دسترسی</Link></div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="افزودن پرونده کارمند" description="این فرم فقط داده نمایشی نشست جاری را تغییر می‌دهد." size="wide">
        <form onSubmit={submitEmployee} className="form-grid">
          <FormField label="نام و نام خانوادگی" required><TextField autoFocus value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="مثلاً نگار حسینی" required /></FormField>
          <FormField label="کد پرسنلی" required><TextField inputMode="numeric" value={personnelCode} onChange={(event) => setPersonnelCode(event.target.value)} placeholder="مثلاً ۱۲۳۴۵۶" required /></FormField>
          <FormField label="سمت"><TextField value={title} onChange={(event) => setTitle(event.target.value)} placeholder="مثلاً کارشناس اداری" /></FormField>
          <FormField label="واحد سازمانی" required><SelectField value={unitId} onChange={(event) => setUnitId(event.target.value)}>{scopedUnits.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</SelectField></FormField>
          <FormField label="نقش عملیاتی"><SelectField value={roleId} onChange={(event) => setRoleId(event.target.value)}>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</SelectField></FormField>
          <label className="checkbox-field form-full"><input type="checkbox" checked={hasAccount} onChange={(event) => setHasAccount(event.target.checked)} /><span>برای این کارمند حساب ورود فعال وجود دارد</span></label>
          <div className="modal-notice form-full"><ShieldCheck size={16} /><span>پرونده پرسنلی با حساب ورود یکی نیست. ایجاد حساب واقعی باید از مسیر IdP و فرایند تأییدشده دانشگاه انجام شود.</span></div>
          <div className="modal-actions form-full"><Button type="button" variant="secondary" onClick={() => setNewOpen(false)}>انصراف</Button><Button type="submit"><UserPlus size={16} /> ایجاد پرونده</Button></div>
        </form>
      </Modal>

      <Modal open={Boolean(proxyEmployeeId)} onClose={() => setProxyEmployeeId(null)} title="اقدام به نمایندگی" description={selectedProxyEmployee ? `کارهای مجاز برای ${selectedProxyEmployee.fullName} در داده نمایشی.` : "کارمند انتخاب‌شده"}>
        {selectedProxyEmployee && <div className="proxy-modal-content">
          <div className="proxy-subject"><span className="person-avatar">{initials(selectedProxyEmployee.fullName)}</span><div><strong>{selectedProxyEmployee.fullName}</strong><small>{selectedProxyEmployee.title} · {selectedProxyEmployee.personnelCode} · {selectedProxyEmployee.hasAccount ? "دارای حساب" : "بدون حساب"}</small></div></div>
          <div className="proxy-actions-list">
            <Link href={`/leave?subject=${encodeURIComponent(selectedProxyEmployee.id)}`} onClick={() => setProxyEmployeeId(null)}><span className="shortcut-icon shortcut-violet"><CalendarClock size={17} /></span><span><strong>ثبت درخواست مرخصی</strong><small>Actor و Subject جدا ثبت می‌شوند</small></span><ChevronDown size={15} /></Link>
            <button onClick={() => { setProxyEmployeeId(null); notify("گزارش حضور این کارمند در نسخه نمایشی باز شد.", "info"); }}><span className="shortcut-icon shortcut-blue"><UsersRound size={17} /></span><span><strong>مشاهده حضور و غیاب</strong><small>فقط در محدوده دسترسی مسئول</small></span><ChevronDown size={15} /></button>
            <button onClick={() => { setProxyEmployeeId(null); notify("تقویم شیفت کارکنان در صفحه شیفت قابل مشاهده است.", "info"); }}><span className="shortcut-icon shortcut-teal"><FilePlus2 size={17} /></span><span><strong>مشاهده تقویم و پرونده</strong><small>مشاهده طبق مجوز واحد</small></span><ChevronDown size={15} /></button>
          </div>
          <div className="modal-notice"><ShieldCheck size={16} /><span>در محیط واقعی، این عملیات باید با هویت مدیر، شناسه کارمند موضوع، scope مجاز و Audit سمت سرور اعتبارسنجی شود.</span></div>
        </div>}
      </Modal>
    </div>
  );
}
