"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  BellRing,
  Building2,
  Check,
  CircleHelp,
  Clock3,
  GitBranch,
  Plus,
  Save,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UsersRound,
  Workflow,
  X
} from "lucide-react";
import { useAppData } from "@/components/app-providers";
import { Button, FormField, Modal, PageHeading, SelectField, StatusPill, Surface, SurfaceHeading, TextField, TextAreaField } from "@/components/ui";
import { faNumber } from "@/lib/format";

type WorkflowStep = {
  id: string;
  title: string;
  roleId: string;
  assignee: string;
  sla: number;
  required: boolean;
  condition?: string;
};

type WorkflowDefinition = {
  id: string;
  name: string;
  category: string;
  trigger: string;
  scope: string;
  status: string;
  updated: string;
  steps: WorkflowStep[];
  condition: string;
  escalation: string;
};

const starterWorkflows: WorkflowDefinition[] = [
  {
    id: "leave-daily",
    name: "مرخصی روزانه",
    category: "منابع انسانی",
    trigger: "ثبت درخواست توسط کارمند یا مسئول مجاز",
    scope: "مرکز انتخاب‌شده و زیرواحدها",
    status: "فعال",
    updated: "امروز، ۰۹:۳۰",
    condition: "اگر مدت مرخصی بیش از ۳ روز باشد، تأیید مدیر مرکز نیز لازم است.",
    escalation: "یادآوری پس از ۱ روز کاری · ارجاع به مدیر بالاتر پس از ۳ روز",
    steps: [
      { id: "ld-1", title: "بررسی مسئول مستقیم", roleId: "role-unit-manager", assignee: "سرپرست مستقیم کارمند", sla: 1, required: true },
      { id: "ld-2", title: "بررسی مانده و ضوابط", roleId: "role-hr", assignee: "کارشناس منابع انسانی همان مرکز", sla: 2, required: true },
      { id: "ld-3", title: "تأیید نهایی", roleId: "role-hospital-director", assignee: "مدیر مرکز · فقط برای بیش از ۳ روز", sla: 1, required: false, condition: "مدت درخواست > ۳ روز" },
      { id: "ld-4", title: "ثبت در تقویم شیفت", roleId: "role-attendance", assignee: "سرویس تقویم پس از تأیید", sla: 0, required: true }
    ]
  },
  {
    id: "letter-outgoing",
    name: "نامه صادره رسمی",
    category: "دبیرخانه",
    trigger: "ارسال پیش‌نویس برای گردش",
    scope: "واحد تهیه‌کننده تا دبیرخانه مرکزی/مرکز",
    status: "فعال",
    updated: "دیروز، ۱۶:۱۰",
    condition: "نامه محرمانه فقط به نقش‌های دارای مجوز محرمانگی نمایش داده شود.",
    escalation: "یادآوری در ۲۴ ساعت · هشدار به مدیر در روز کاری سوم",
    steps: [
      { id: "lo-1", title: "بازبینی محتوایی", roleId: "role-unit-manager", assignee: "مسئول واحد تهیه‌کننده", sla: 1, required: true },
      { id: "lo-2", title: "تأیید و امضای مجاز", roleId: "role-hospital-director", assignee: "امضاکننده مجاز مرکز", sla: 1, required: true },
      { id: "lo-3", title: "ثبت شماره و ارسال", roleId: "role-secretariat", assignee: "دبیرخانه دارای محدوده", sla: 1, required: true }
    ]
  },
  {
    id: "sick-leave",
    name: "مرخصی استعلاجی",
    category: "منابع انسانی",
    trigger: "ثبت درخواست همراه مدرک لازم",
    scope: "واحد کارمند + کارگزینی مرکز",
    status: "فعال",
    updated: "دیروز، ۱۰:۴۵",
    condition: "پیوست گواهی با دسترسی محدود؛ اطلاعات درمانی غیرضروری درخواست نشود.",
    escalation: "اطلاع محرمانه به کارگزینی · یادآوری پس از ۲ روز کاری",
    steps: [
      { id: "sl-1", title: "ثبت درخواست و گواهی", roleId: "role-clerk", assignee: "کارمند یا مسئول مجاز به نیابت", sla: 0, required: true },
      { id: "sl-2", title: "بررسی مدرک محدودشده", roleId: "role-hr", assignee: "کارشناس مجاز کارگزینی", sla: 2, required: true },
      { id: "sl-3", title: "تصمیم طبق ضوابط", roleId: "role-hospital-director", assignee: "مقام تصویب‌کننده طبق سیاست", sla: 1, required: true }
    ]
  },
  {
    id: "attendance-fix",
    name: "اصلاح تردد",
    category: "حضور و غیاب",
    trigger: "ثبت مغایرت یا درخواست اصلاح",
    scope: "کارمند و مسئول حضور و غیاب همان واحد",
    status: "پیش‌نویس",
    updated: "۱۲ آذر ۱۴۰۵",
    condition: "رویداد خام دستگاه حفظ شود؛ اصلاحیه جداگانه با دلیل ثبت شود.",
    escalation: "هشدار به مدیر واحد پس از ۲ روز کاری",
    steps: [
      { id: "af-1", title: "ثبت توضیح و مستند", roleId: "role-clerk", assignee: "کارمند یا مدیر مجاز", sla: 1, required: true },
      { id: "af-2", title: "بررسی رخداد خام", roleId: "role-attendance", assignee: "مسئول حضور و غیاب مرکز", sla: 2, required: true },
      { id: "af-3", title: "تأیید اصلاحیه", roleId: "role-unit-manager", assignee: "مدیر واحد", sla: 1, required: true }
    ]
  }
];

export default function WorkflowsPage() {
  const { roles, selectedCenter, notify } = useAppData();
  const [definitions, setDefinitions] = useState(starterWorkflows);
  const [selectedId, setSelectedId] = useState("leave-daily");
  const [selectedStepId, setSelectedStepId] = useState("ld-1");
  const [testOpen, setTestOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [simulation, setSimulation] = useState(false);
  const [editingName, setEditingName] = useState("");
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("منابع انسانی");
  const [newTrigger, setNewTrigger] = useState("");

  const selectedFlow = definitions.find((flow) => flow.id === selectedId) ?? definitions[0];
  const selectedStep = selectedFlow?.steps.find((step) => step.id === selectedStepId) ?? selectedFlow?.steps[0];
  const pendingCount = 7;
  const roleLabel = (id: string) => roles.find((role) => role.id === id)?.name ?? "مسئول تعیین‌شده";

  const selectFlow = (flow: WorkflowDefinition) => {
    setSelectedId(flow.id);
    setSelectedStepId(flow.steps[0]?.id ?? "");
    setSimulation(false);
    setEditingName(flow.name);
  };

  const updateStep = (patch: Partial<WorkflowStep>) => {
    if (!selectedFlow || !selectedStep) return;
    setDefinitions((current) => current.map((flow) => flow.id !== selectedFlow.id ? flow : {
      ...flow,
      steps: flow.steps.map((step) => step.id === selectedStep.id ? { ...step, ...patch } : step)
    }));
  };

  const moveStep = (direction: -1 | 1) => {
    if (!selectedFlow || !selectedStep) return;
    const currentIndex = selectedFlow.steps.findIndex((step) => step.id === selectedStep.id);
    const targetIndex = currentIndex + direction;
    if (targetIndex < 0 || targetIndex >= selectedFlow.steps.length) return;
    const nextSteps = [...selectedFlow.steps];
    [nextSteps[currentIndex], nextSteps[targetIndex]] = [nextSteps[targetIndex], nextSteps[currentIndex]];
    setDefinitions((current) => current.map((flow) => flow.id === selectedFlow.id ? { ...flow, steps: nextSteps } : flow));
  };

  const addStep = () => {
    if (!selectedFlow) return;
    const step: WorkflowStep = {
      id: `step-${Date.now()}`,
      title: "مرحله جدید",
      roleId: roles[0]?.id ?? "",
      assignee: "مسئول تعیین‌شده در این محدوده",
      sla: 1,
      required: true
    };
    setDefinitions((current) => current.map((flow) => flow.id === selectedFlow.id ? { ...flow, steps: [...flow.steps, step] } : flow));
    setSelectedStepId(step.id);
    notify("مرحله جدید به گردش نمایشی اضافه شد؛ عنوان و مسئول را ویرایش کنید.", "info");
  };

  const createFlow = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newName.trim()) return;
    const flow: WorkflowDefinition = {
      id: `flow-${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      trigger: newTrigger.trim() || "شروع توسط کاربر مجاز",
      scope: selectedCenter?.name ?? "محدوده سازمانی انتخاب‌شده",
      status: "پیش‌نویس",
      updated: "همین حالا",
      condition: "شرطی تعریف نشده است.",
      escalation: "یادآوری پس از مهلت تعیین‌شده.",
      steps: [{ id: `step-${Date.now()}`, title: "بررسی مسئول مستقیم", roleId: roles[0]?.id ?? "", assignee: "مسئول تعیین‌شده", sla: 1, required: true }]
    };
    setDefinitions((current) => [flow, ...current]);
    setSelectedId(flow.id);
    setSelectedStepId(flow.steps[0].id);
    setEditingName(flow.name);
    setCreateOpen(false);
    setNewName("");
    setNewTrigger("");
    notify("گردش جدید به‌صورت پیش‌نویس نمایشی ساخته شد.", "success");
  };

  const saveFlow = () => {
    if (!selectedFlow) return;
    setDefinitions((current) => current.map((flow) => flow.id === selectedFlow.id ? { ...flow, name: editingName || flow.name, status: "فعال", updated: "همین حالا" } : flow));
    notify("تنظیمات گردش در حافظه همین نشست ذخیره شد؛ ذخیره پایدار پس از اتصال API انجام می‌شود.", "success");
  };

  const runSimulation = () => {
    setSimulation(true);
    setTestOpen(false);
    notify("شبیه‌سازی مسیر نمونه با موفقیت اجرا شد.", "success");
  };

  const sortedDefinitions = useMemo(() => definitions, [definitions]);

  return (
    <div className="page-stack">
      <PageHeading eyebrow="مدیریت فرایند" title="کارتابل و گردش کار" description="مسیرهای قابل تعریف برای دبیرخانه، مدیر واحد، کارگزینی و سایر مسئولان؛ با شرط، مهلت و ارجاع خودکار." action={<><Button variant="secondary" onClick={() => setTestOpen(true)}><Activity size={16} /> آزمایش گردش</Button><Button onClick={() => setCreateOpen(true)}><Plus size={17} /> گردش جدید</Button></>} />

      <div className="workflow-summary-row">
        <div className="workflow-summary-card"><span className="workflow-summary-icon flow-teal"><Workflow size={18} /></span><div><b>{faNumber(definitions.length)}</b><small>گردش تعریف‌شده</small></div></div>
        <div className="workflow-summary-card"><span className="workflow-summary-icon flow-blue"><UserCheck size={18} /></span><div><b>{faNumber(pendingCount)}</b><small>کار در انتظار اقدام</small></div></div>
        <div className="workflow-summary-card"><span className="workflow-summary-icon flow-amber"><Clock3 size={18} /></span><div><b>۹۲٪</b><small>تکمیل در مهلت</small></div></div>
        <div className="workflow-summary-note"><Sparkles size={16} /><span>قواعد هوشمند، تصمیم را پیشنهاد می‌دهند؛ تأیید و امضای نهایی با نقش مجاز انسانی است.</span></div>
      </div>

      <div className="workflow-workspace">
        <Surface className="workflow-list-panel">
          <SurfaceHeading title="گردش‌های کاری" subtitle="الگوهای سازمانی و فرایندهای فعال" />
          <div className="workflow-list">
            {sortedDefinitions.map((flow) => <button key={flow.id} className={`workflow-list-item ${selectedId === flow.id ? "workflow-list-item-active" : ""}`} onClick={() => selectFlow(flow)}>
              <span className={`workflow-list-icon ${flow.category === "منابع انسانی" ? "flow-violet" : flow.category === "دبیرخانه" ? "flow-teal" : "flow-blue"}`}><GitBranch size={17} /></span>
              <span className="workflow-list-copy"><strong>{flow.name}</strong><small>{flow.category} · {faNumber(flow.steps.length)} مرحله</small></span>
              <StatusPill status={flow.status} />
            </button>)}
          </div>
          <button className="workflow-add-link" onClick={() => setCreateOpen(true)}><Plus size={16} /> تعریف گردش جدید</button>
          <div className="workflow-scope-card"><Building2 size={15} /><span>محدوده جاری</span><strong>{selectedCenter?.name ?? "دانشگاه"}</strong></div>
        </Surface>

        {selectedFlow && <Surface className="workflow-canvas-panel">
          <div className="workflow-editor-header">
            <div><span className="page-eyebrow">طراح گردش</span><h2>{selectedFlow.name}</h2><p>ویرایش مراحل، مسئول هر مرحله، شرط و مهلت انجام</p></div>
            <div className="workflow-editor-actions"><StatusPill status={selectedFlow.status} /><Button variant="secondary" size="small" onClick={saveFlow}><Save size={15} /> ذخیره نسخه</Button></div>
          </div>
          <div className="workflow-meta-grid">
            <div><small>آغاز گردش با</small><strong>{selectedFlow.trigger}</strong></div>
            <div><small>محدوده اجرا</small><strong>{selectedFlow.scope}</strong></div>
            <div><small>آخرین تغییر</small><strong>{selectedFlow.updated}</strong></div>
          </div>
          <div className="workflow-builder-body">
            <div className="workflow-steps-area">
              <div className="workflow-start-node"><span><Sparkles size={15} /></span><div><strong>آغاز فرایند</strong><small>{selectedFlow.trigger}</small></div><span className="node-auto">شروع</span></div>
              <div className="workflow-connector workflow-connector-start" />
              <div className="workflow-step-list">
                {selectedFlow.steps.map((step, index) => <div key={step.id} className="workflow-step-wrap">
                  <button className={`workflow-step-card ${selectedStepId === step.id ? "workflow-step-card-selected" : ""}`} onClick={() => setSelectedStepId(step.id)}>
                    <span className="step-index">{faNumber(index + 1)}</span>
                    <span className="step-card-main"><strong>{step.title}</strong><small><ShieldCheck size={13} />{roleLabel(step.roleId)} · {step.assignee}</small></span>
                    <span className="step-card-end">{step.sla ? <span className="step-sla"><Clock3 size={12} />{faNumber(step.sla)} روز</span> : <span className="step-auto">خودکار</span>}</span>
                  </button>
                  {step.condition && <div className="condition-chip"><Sparkles size={12} />{step.condition}</div>}
                  <div className="workflow-connector" />
                </div>)}
              </div>
              <button className="workflow-add-step" onClick={addStep}><Plus size={16} /> افزودن مرحله</button>
              <div className="workflow-end-node"><span><Check size={15} /></span><div><strong>پایان / ثبت نتیجه</strong><small>ثبت رویداد و اطلاع به ذی‌نفعان</small></div></div>
              {simulation && <div className="simulation-result"><div className="simulation-result-title"><Check size={16} /><strong>شبیه‌سازی موفق</strong><button onClick={() => setSimulation(false)} aria-label="بستن"><X size={15} /></button></div><p>این درخواست به‌ترتیب به {selectedFlow.steps.map((step) => roleLabel(step.roleId)).join(" ← ")} ارجاع می‌شود. شرط‌ها و مهلت‌ها در مسیر آزمایشی بررسی شدند.</p></div>}
            </div>

            <aside className="step-settings-panel">
              <div className="step-settings-header"><div><Settings2 size={17} /><strong>تنظیمات گردش</strong></div><span className="settings-dots">•••</span></div>
              <FormField label="نام گردش"><TextField value={editingName || selectedFlow.name} onChange={(event) => setEditingName(event.target.value)} /></FormField>
              <FormField label="شرط‌های هوشمند"><TextAreaField value={selectedFlow.condition} onChange={(event) => setDefinitions((current) => current.map((flow) => flow.id === selectedFlow.id ? { ...flow, condition: event.target.value } : flow))} rows={3} /></FormField>
              <div className="field-caption"><Sparkles size={13} />قواعد شفاف و قابل بازبینی؛ تصمیم نهایی انسانی</div>
              <FormField label="یادآوری و تشدید"><TextAreaField value={selectedFlow.escalation} onChange={(event) => setDefinitions((current) => current.map((flow) => flow.id === selectedFlow.id ? { ...flow, escalation: event.target.value } : flow))} rows={2} /></FormField>
              <div className="step-setting-divider" />
              {selectedStep ? <>
                <div className="selected-step-label"><span className="step-index">{faNumber(selectedFlow.steps.findIndex((step) => step.id === selectedStep.id) + 1)}</span><div><strong>مرحله انتخاب‌شده</strong><small>{selectedStep.title}</small></div></div>
                <FormField label="عنوان مرحله"><TextField value={selectedStep.title} onChange={(event) => updateStep({ title: event.target.value })} /></FormField>
                <FormField label="نقش مسئول"><SelectField value={selectedStep.roleId} onChange={(event) => updateStep({ roleId: event.target.value })}>{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</SelectField></FormField>
                <FormField label="مسئول / قاعده تخصیص"><TextField value={selectedStep.assignee} onChange={(event) => updateStep({ assignee: event.target.value })} /></FormField>
                <div className="step-setting-row"><FormField label="مهلت (روز کاری)"><TextField type="number" min={0} max={60} value={selectedStep.sla} onChange={(event) => updateStep({ sla: Number(event.target.value) })} /></FormField><label className="checkbox-field"><input type="checkbox" checked={selectedStep.required} onChange={(event) => updateStep({ required: event.target.checked })} /><span>الزامی</span></label></div>
                {selectedStep.condition && <div className="condition-settings"><Sparkles size={14} /><span>{selectedStep.condition}</span></div>}
                <div className="step-move-actions"><button disabled={selectedFlow.steps[0]?.id === selectedStep.id} onClick={() => moveStep(-1)}><ArrowUp size={14} /> جابه‌جایی به بالا</button><button disabled={selectedFlow.steps[selectedFlow.steps.length - 1]?.id === selectedStep.id} onClick={() => moveStep(1)}><ArrowDown size={14} /> جابه‌جایی به پایین</button></div>
              </> : <div className="empty-step-settings">برای تنظیم، یک مرحله را انتخاب کنید.</div>}
              <div className="workflow-safety-note"><ShieldCheck size={15} /><span>در نسخه عملیاتی، مجوز و scope هر مرحله در API دوباره اعتبارسنجی می‌شود.</span></div>
            </aside>
          </div>
        </Surface>}
      </div>

      <div className="workflow-footnotes"><div><span className="footnote-icon"><BellRing size={16} /></span><div><strong>مهلت و یادآوری</strong><small>هشدار مرحله‌ای و ارجاع به سرپرست مطابق سیاست هر مرکز</small></div></div><div><span className="footnote-icon footnote-violet"><UsersRound size={16} /></span><div><strong>مسیر وابسته به نقش و ساختار</strong><small>مدیر مستقیم، مسئول واحد، کارگزینی و امضاکننده مجاز</small></div></div><div><span className="footnote-icon footnote-blue"><CircleHelp size={16} /></span><div><strong>قواعد قابل توضیح</strong><small>هر شرط و تصمیم خودکار قابل مشاهده و حسابرسی است</small></div></div></div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="تعریف گردش کار جدید" description="یک الگوی قابل تنظیم برای واحد یا مرکز انتخاب‌شده ایجاد کنید.">
        <form onSubmit={createFlow} className="form-grid form-grid-one">
          <FormField label="نام گردش" required><TextField autoFocus value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="مثلاً درخواست مأموریت" required /></FormField>
          <FormField label="حوزه فرایند"><SelectField value={newCategory} onChange={(event) => setNewCategory(event.target.value)}><option>منابع انسانی</option><option>دبیرخانه</option><option>حضور و غیاب</option><option>مدیریت</option></SelectField></FormField>
          <FormField label="رویداد آغاز"><TextField value={newTrigger} onChange={(event) => setNewTrigger(event.target.value)} placeholder="مثلاً ارسال درخواست توسط کارمند یا نماینده مجاز" /></FormField>
          <div className="modal-notice"><Workflow size={16} /><span>گردش می‌تواند برای یک مرکز یا ساختار زیرمجموعه آن تعریف شود و بعداً توسط مدیر مجاز منتشر شود.</span></div>
          <div className="modal-actions"><Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>انصراف</Button><Button type="submit"><Plus size={16} /> ایجاد پیش‌نویس</Button></div>
        </form>
      </Modal>

      <Modal open={testOpen} onClose={() => setTestOpen(false)} title="آزمایش مسیر گردش" description={`اجرای شبیه‌سازی با داده غیرواقعی برای «${selectedFlow?.name ?? "گردش"}».`}>
        <div className="workflow-test-content">
          <div className="simulation-case"><span className="simulation-case-icon"><Activity size={19} /></span><div><strong>سناریوی آزمایش</strong><small>ثبت درخواست ۲ روزه توسط مسئول واحد، برای کارمند فاقد حساب ورود</small></div></div>
          <div className="simulation-step-list">{selectedFlow?.steps.map((step, index) => <div key={step.id} className="simulation-step-item"><span>{faNumber(index + 1)}</span><div><strong>{step.title}</strong><small>{roleLabel(step.roleId)} · {step.sla ? `${faNumber(step.sla)} روز کاری` : "خودکار"}</small></div><Check size={15} /></div>)}</div>
          <div className="modal-notice"><ShieldCheck size={16} /><span>این شبیه‌سازی هیچ درخواست واقعی ایجاد یا امضا نمی‌کند.</span></div>
          <div className="modal-actions"><Button type="button" variant="secondary" onClick={() => setTestOpen(false)}>بستن</Button><Button onClick={runSimulation}><Activity size={15} /> اجرای شبیه‌سازی</Button></div>
        </div>
      </Modal>
    </div>
  );
}
