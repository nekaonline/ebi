"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { buildOrganizationForest, type OrganizationTreeNode } from "@ebi/contracts";
import {
  Activity,
  Building2,
  ChevronDown,
  ChevronLeft,
  ClipboardList,
  Hospital,
  Layers3,
  MapPin,
  Network,
  Plus,
  Search,
  ShieldCheck,
  Stethoscope,
  UserPlus,
  UsersRound,
  X
} from "lucide-react";
import { useAppData } from "@/components/app-providers";
import { Button, FormField, Modal, PageHeading, SelectField, StatusPill, Surface, SurfaceHeading, TextField, TextAreaField } from "@/components/ui";
import { getAncestors, getUnitTypeLabel, isDescendantOrSelf, type UnitTypeCategory } from "@/lib/demo-data";
import { initials } from "@/lib/format";

const categoryIcons: Record<UnitTypeCategory, typeof Building2> = {
  university: Network,
  headquarters: Building2,
  deputy: Layers3,
  hospital: Hospital,
  health: Activity,
  department: Stethoscope,
  administration: ClipboardList,
  custom: Building2
};

export default function OrganizationPage() {
  const {
    units,
    unitTypes,
    employees,
    roles,
    roleAssignments,
    selectedCenterId,
    selectedCenter,
    setSelectedCenterId,
    addUnit,
    addUnitType,
    addRole,
    notify
  } = useAppData();
  const [selectedUnitId, setSelectedUnitId] = useState(selectedCenterId);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(["university", "headquarters", "deputy-health", "deputy-treatment", "treatment-centers", "deputy-development", "health-networks"]));
  const [unitSearch, setUnitSearch] = useState("");
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [customType, setCustomType] = useState(false);
  const [newTypeScope, setNewTypeScope] = useState(false);
  const [newTypeName, setNewTypeName] = useState("");
  const [unitName, setUnitName] = useState("");
  const [unitTypeId, setUnitTypeId] = useState("department");
  const [parentId, setParentId] = useState(selectedCenterId);
  const [location, setLocation] = useState("ساری");
  const [roleName, setRoleName] = useState("");
  const [roleDescription, setRoleDescription] = useState("");

  const organizationForest = useMemo(() => buildOrganizationForest(units, unitTypes), [units, unitTypes]);
  const selectedUnitIsInCurrentScope = selectedCenter ? isDescendantOrSelf(selectedUnitId, selectedCenter.id, units) : false;
  const activeUnitId = selectedUnitIsInCurrentScope ? selectedUnitId : selectedCenter?.id ?? "university";
  const selectedUnit = units.find((unit) => unit.id === activeUnitId) ?? selectedCenter;
  const descendants = useMemo(() => units.filter((unit) => selectedUnit && isDescendantOrSelf(unit.id, selectedUnit.id, units)), [selectedUnit, units]);
  const descendantIds = new Set(descendants.map((unit) => unit.id));
  const unitEmployees = employees.filter((employee) => descendantIds.has(employee.unitId));
  const childUnits = units.filter((unit) => unit.parentId === selectedUnit?.id);
  const unitRoles = roleAssignments.filter((assignment) => descendantIds.has(assignment.unitId));
  const scopedRoles = roles.filter((role) => !role.scopeUnitId || descendantIds.has(role.scopeUnitId));
  const treeMatch = unitSearch.trim().toLocaleLowerCase("fa-IR");

  const toggleExpanded = (id: string) => setExpanded((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const onSelectUnit = (id: string) => {
    setSelectedUnitId(id);
    const selected = units.find((unit) => unit.id === id);
    if (selected && unitTypes.find((type) => type.id === selected.typeId)?.isScope) setSelectedCenterId(id);
  };

  const renderTree = (): ReactNode => {
    if (!organizationForest.ok) {
      return (
        <div className="empty-state" role="alert">
          <Network size={24} />
          <strong>ساختار سازمانی قابل نمایش نیست</strong>
          <span>سلسله‌مراتب واحدها از نظر ساختاری معتبر نیست. برای جلوگیری از نمایش درخت ناقص، همهٔ گره‌ها پنهان شده‌اند.</span>
        </div>
      );
    }

    return <>{organizationForest.roots.map((node) => renderTreeNode(node, 0))}</>;
  };

  const renderTreeNode = (node: OrganizationTreeNode, depth: number): ReactNode => {
    const { unit, children } = node;
    const hasChildren = children.length > 0;
    const isOpen = expanded.has(unit.id);
    const matches = !treeMatch || unit.name.toLocaleLowerCase("fa-IR").includes(treeMatch);
    const hasMatchingDescendant = (treeNode: OrganizationTreeNode): boolean => treeNode.children.some((child) =>
      child.unit.name.toLocaleLowerCase("fa-IR").includes(treeMatch) || hasMatchingDescendant(child)
    );
    if (!matches && treeMatch && !hasMatchingDescendant(node)) return null;
    const type = unitTypes.find((item) => item.id === unit.typeId);
    const Icon = categoryIcons[type?.category ?? "custom"] ?? Building2;
    return (
      <div key={unit.id}>
        <div className={`tree-row ${activeUnitId === unit.id ? "tree-row-active" : ""}`} style={{ paddingRight: 11 + depth * 17 }}>
          <button className="tree-expand" aria-label={isOpen ? "بستن زیرواحدها" : "باز کردن زیرواحدها"} onClick={() => hasChildren && toggleExpanded(unit.id)}>
            {hasChildren ? (isOpen ? <ChevronDown size={14} /> : <ChevronLeft size={14} />) : <span className="tree-spacer" />}
          </button>
          <button className="tree-unit-button" onClick={() => onSelectUnit(unit.id)}>
            <Icon size={16} className={`tree-unit-icon tree-icon-${type?.category ?? "custom"}`} />
            <span className="tree-unit-name">{unit.name}</span>
            <span className="tree-unit-count">{employees.filter((employee) => isDescendantOrSelf(employee.unitId, unit.id, units)).length}</span>
          </button>
        </div>
        {hasChildren && isOpen && children.map((child) => renderTreeNode(child, depth + 1))}
      </div>
    );
  };

  const submitUnit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = unitName.trim();
    if (!cleanName) return;
    let resolvedTypeId = unitTypeId;
    if (customType) {
      if (!newTypeName.trim()) {
        notify("برای نوع جدید، نام وارد کنید.", "warning");
        return;
      }
      resolvedTypeId = addUnitType(newTypeName.trim(), newTypeScope);
    }
    const id = addUnit({ name: cleanName, typeId: resolvedTypeId, parentId, location: location.trim() });
    setExpanded((current) => new Set([...current, parentId]));
    setSelectedUnitId(id);
    if (newTypeScope) setSelectedCenterId(id);
    setUnitModalOpen(false);
    setUnitName("");
    setNewTypeName("");
    setCustomType(false);
    notify(`واحد «${cleanName}» به ساختار نمایشی اضافه شد.`, "success");
  };

  const submitRole = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!roleName.trim() || !selectedUnit) return;
    addRole(roleName.trim(), roleDescription.trim() || "نقش سفارشی برای محدوده انتخاب‌شده", selectedUnit.id);
    setRoleModalOpen(false);
    setRoleName("");
    setRoleDescription("");
    notify(`نقش «${roleName.trim()}» برای این محدوده تعریف شد.`, "success");
  };

  const currentPath = selectedUnit ? getAncestors(selectedUnit.id, units) : [];

  return (
    <div className="page-stack">
      <PageHeading
        eyebrow="مدیریت سازمان"
        title="ساختار سازمانی"
        description="ساختار پویا برای ستاد، معاونت‌ها، بیمارستان‌ها، شبکه‌های بهداشت، واحدها و بخش‌های قابل تعریف."
        action={<Button onClick={() => { setParentId(activeUnitId); setUnitModalOpen(true); }}><Plus size={17} /> افزودن واحد</Button>}
      />

      <div className="org-summary-strip">
        <div className="org-summary-brand"><span className="org-summary-icon"><Network size={18} /></span><div><strong>ساختار چندسطحی و قابل توسعه</strong><small>نوع واحد و تعداد لایه‌ها محدود به فهرست ثابت نیست</small></div></div>
        <div className="org-summary-stats"><span><b>{units.length}</b> واحد نمایشی</span><i /><span><b>{employees.length}</b> پرونده پرسنلی</span><i /><span><b>{roles.length}</b> تعریف نقش</span></div>
      </div>

      <div className="organization-layout">
        <Surface className="org-tree-panel">
          <SurfaceHeading title="درخت سازمانی" subtitle="برای مشاهده جزئیات، یک واحد را انتخاب کنید" action={<button className="icon-button small-icon" aria-label="افزودن واحد" onClick={() => { setParentId(activeUnitId); setUnitModalOpen(true); }}><Plus size={17} /></button>} />
          <div className="tree-search"><Search size={16} /><input value={unitSearch} onChange={(event) => setUnitSearch(event.target.value)} placeholder="جستجوی واحد سازمانی" aria-label="جستجوی واحد سازمانی" />{unitSearch && <button onClick={() => setUnitSearch("")} aria-label="پاک کردن جستجو"><X size={14} /></button>}</div>
          <div className="org-tree" role="tree" aria-label="درخت واحدهای سازمانی">
            {renderTree()}
          </div>
          <div className="tree-legend"><span><i className="legend-node legend-scope" />محدوده کاری</span><span><i className="legend-node legend-subunit" />واحد/بخش</span></div>
        </Surface>

        <div className="org-details-column">
          <Surface className="org-profile-card">
            <div className="org-profile-topline">
              <div className="org-profile-icon"><Building2 size={23} /></div>
              <div className="org-profile-actions">
                <Button variant="secondary" size="small" onClick={() => { setParentId(activeUnitId); setUnitModalOpen(true); }}><Plus size={15} /> زیرواحد</Button>
                <button className="icon-button small-icon" aria-label="گزینه‌های واحد" onClick={() => notify("گزینه‌های بیشتر در نسخه‌های بعدی اضافه می‌شود.", "info")}><X size={15} /></button>
              </div>
            </div>
            <div className="org-profile-title"><span className="subtle-tag tag-teal">{selectedUnit ? getUnitTypeLabel(selectedUnit.typeId, unitTypes) : "واحد سازمانی"}</span><h2>{selectedUnit?.name ?? "واحدی انتخاب نشده است"}</h2><p>{selectedUnit?.location && <><MapPin size={14} />{selectedUnit.location}</>}</p></div>
            <div className="org-breadcrumb">{currentPath.map((unit, index) => <span key={unit.id}>{index > 0 && <ChevronLeft size={13} />}{unit.name}</span>)}</div>
            <div className="org-profile-stats">
              <div><UsersRound size={16} /><span><b>{unitEmployees.length}</b> نیروی زیرمجموعه</span></div>
              <div><Layers3 size={16} /><span><b>{childUnits.length}</b> زیرواحد مستقیم</span></div>
              <div><ShieldCheck size={16} /><span><b>{new Set(unitRoles.map((assignment) => assignment.roleId)).size}</b> نقش فعال</span></div>
            </div>
          </Surface>

          <Surface className="org-staff-surface">
            <SurfaceHeading title="نیروهای این محدوده" subtitle="نقش‌ها به واحد و مرکز تخصیص می‌یابند، نه فقط به حساب کاربری" action={<Button variant="secondary" size="small" onClick={() => notify("افزودن نیرو در صفحه کارکنان و در نسخه نمایشی در دسترس است.", "info")}><UserPlus size={15} /> افزودن نیرو</Button>} />
            {unitEmployees.length ? (
              <div className="table-scroll">
                <table className="data-table org-staff-table">
                  <thead><tr><th>کارمند</th><th>واحد</th><th>نقش در محدوده</th><th>حساب ورود</th></tr></thead>
                  <tbody>{unitEmployees.slice(0, 6).map((employee) => {
                    const assignment = roleAssignments.find((item) => item.employeeId === employee.id);
                    const role = roles.find((item) => item.id === assignment?.roleId);
                    const unit = units.find((item) => item.id === employee.unitId);
                    return <tr key={employee.id}>
                      <td><div className="table-main"><span className="person-avatar">{initials(employee.fullName)}</span><span><strong>{employee.fullName}</strong><small>{employee.title} · {employee.personnelCode}</small></span></div></td>
                      <td>{unit?.name ?? "—"}</td>
                      <td><span className="role-chip">{role?.name ?? "بدون نقش تخصیص‌یافته"}</span></td>
                      <td><StatusPill status={employee.hasAccount ? "دارای حساب" : "بدون حساب"} tone={employee.hasAccount ? "teal" : "gray"} /></td>
                    </tr>;
                  })}</tbody>
                </table>
                {unitEmployees.length > 6 && <div className="table-more">نمایش ۶ نفر از {unitEmployees.length} نیروی این محدوده</div>}
              </div>
            ) : <div className="empty-state"><UsersRound size={24} /><strong>نیرویی در این محدوده ثبت نشده</strong><span>در نسخه نمایشی می‌توانید از صفحه کارکنان نیروی نمونه اضافه کنید.</span></div>}
          </Surface>

          <Surface className="org-roles-surface">
            <SurfaceHeading title="نقش‌های قابل استفاده در این محدوده" subtitle="تعریف نقش به تفکیک ساختار؛ مجوز واقعی باید در API کنترل شود" action={<Button variant="secondary" size="small" onClick={() => setRoleModalOpen(true)}><Plus size={15} /> تعریف نقش</Button>} />
            <div className="role-list">
              {scopedRoles.slice(0, 5).map((role) => {
                const assignments = roleAssignments.filter((item) => item.roleId === role.id && descendantIds.has(item.unitId)).length;
                return <div className="role-list-row" key={role.id}><span className="role-icon"><ShieldCheck size={16} /></span><div><strong>{role.name}</strong><small>{role.description}</small></div><span className="role-assigned-count">{assignments} تخصیص</span></div>;
              })}
            </div>
          </Surface>
        </div>
      </div>

      <div className="org-principle-note"><span><ShieldCheck size={16} /></span><p>در طراحی نهایی، نقش کاربری، انتساب پرسنلی و واحد سازمانی موجودیت‌های جدا هستند. دسترسی هر عملیات با نقش + محدوده سازمانی + رابطه مسئول/زیرمجموعه در سمت سرور بررسی می‌شود.</p></div>

      <Modal open={unitModalOpen} onClose={() => setUnitModalOpen(false)} title="افزودن واحد سازمانی" description="واحد جدید به ساختار سلسله‌مراتبی همین نمونه اضافه می‌شود." size="wide">
        <form onSubmit={submitUnit} className="form-grid">
          <FormField label="نام واحد" required><TextField autoFocus value={unitName} onChange={(event) => setUnitName(event.target.value)} placeholder="مثلاً بخش قلب یا مرکز جامع سلامت" required /></FormField>
          <FormField label="واحد بالادست" required><SelectField value={parentId} onChange={(event) => setParentId(event.target.value)}>{units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</SelectField></FormField>
          <FormField label="نوع واحد" required>
            <SelectField value={customType ? "__custom__" : unitTypeId} onChange={(event) => { const next = event.target.value; setCustomType(next === "__custom__"); if (next !== "__custom__") setUnitTypeId(next); }}>
              {unitTypes.map((type) => <option key={type.id} value={type.id}>{type.label}{type.isScope ? " · محدوده مستقل" : ""}</option>)}
              <option value="__custom__">+ تعریف نوع جدید...</option>
            </SelectField>
          </FormField>
          <FormField label="شهر / محل" hint="اختیاری"><TextField value={location} onChange={(event) => setLocation(event.target.value)} placeholder="ساری" /></FormField>
          {customType && <div className="custom-type-fields form-full"><FormField label="عنوان نوع جدید" required><TextField value={newTypeName} onChange={(event) => setNewTypeName(event.target.value)} placeholder="مثلاً مرکز آموزش یا پایگاه اورژانس" required /></FormField><label className="checkbox-field"><input type="checkbox" checked={newTypeScope} onChange={(event) => setNewTypeScope(event.target.checked)} /><span>این نوع به‌عنوان محدوده مستقل در انتخاب مرکز قابل استفاده باشد</span></label></div>}
          <div className="modal-notice form-full"><ShieldCheck size={16} /><span>در این دمو داده‌ها فقط در حافظه نشست هستند. ساختار رسمی باید از چارت مصوب دانشگاه بارگذاری یا تأیید شود.</span></div>
          <div className="modal-actions form-full"><Button type="button" variant="secondary" onClick={() => setUnitModalOpen(false)}>انصراف</Button><Button type="submit"><Plus size={16} /> افزودن به ساختار</Button></div>
        </form>
      </Modal>

      <Modal open={roleModalOpen} onClose={() => setRoleModalOpen(false)} title="تعریف نقش در محدوده" description={`این نقش برای «${selectedUnit?.name ?? "واحد انتخاب‌شده"}» تعریف می‌شود.`}>
        <form onSubmit={submitRole} className="form-grid form-grid-one">
          <FormField label="نام نقش" required><TextField autoFocus value={roleName} onChange={(event) => setRoleName(event.target.value)} placeholder="مثلاً مسئول شیفت شب" required /></FormField>
          <FormField label="شرح مسئولیت"><TextAreaField value={roleDescription} onChange={(event) => setRoleDescription(event.target.value)} placeholder="مسئولیت‌ها و محدوده کاری نقش را توضیح دهید" rows={3} /></FormField>
          <div className="modal-notice"><ShieldCheck size={16} /><span>تعریف نقش در این نمونه، مجوز عملیاتی ایجاد نمی‌کند. مجوزها باید با سیاست دسترسی سمت سرور تعریف و آزموده شوند.</span></div>
          <div className="modal-actions"><Button type="button" variant="secondary" onClick={() => setRoleModalOpen(false)}>انصراف</Button><Button type="submit"><Plus size={16} /> ذخیره نقش</Button></div>
        </form>
      </Modal>
    </div>
  );
}
