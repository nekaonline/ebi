"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { CalendarClock, Check, ChevronLeft, Clock3, FileUp, Plus, Search, ShieldCheck, X, XCircle } from "lucide-react";
import { useAppData } from "@/components/app-providers";
import { Button, FormField, MetricCard, Modal, PageHeading, SelectField, StatusPill, Surface, SurfaceHeading, TextAreaField, TextField } from "@/components/ui";
import { isDescendantOrSelf } from "@/lib/demo-data";
import { faNumber } from "@/lib/format";

type LeaveRequest = {
  id: string;
  employeeId: string;
  type: string;
  period: string;
  duration: string;
  submittedBy: string;
  submittedAsProxy: boolean;
  status: string;
  submittedAt: string;
  note?: string;
};

const seedRequests: LeaveRequest[] = [
  { id: "HR-1405-082", employeeId: "emp-1005", type: "روزانه", period: "۲۶ تا ۲۷ آذر ۱۴۰۵", duration: "۲ روز", submittedBy: "مریم رحیمی · مسئول اورژانس", submittedAsProxy: true, status: "در انتظار بررسی", submittedAt: "امروز، ۰۸:۴۵", note: "درخواست توسط مسئول مستقیم ثبت شده است." },
  { id: "HR-1405-081", employeeId: "emp-1006", type: "استعلاجی", period: "۲۳ تا ۲۴ آذر ۱۴۰۵", duration: "۲ روز", submittedBy: "خود کارمند", submittedAsProxy: false, status: "در انتظار کارگزینی", submittedAt: "امروز، ۰۸:۱۲", note: "پیوست محرمانه در نسخه عملیاتی نیازمند کنترل دسترسی است." },
  { id: "HR-1405-078", employeeId: "emp-1012", type: "ساعتی", period: "۲۵ آذر · ۱۰:۰۰ تا ۱۲:۰۰", duration: "۲ ساعت", submittedBy: "خود کارمند", submittedAsProxy: false, status: "تأیید شده", submittedAt: "دیروز، ۱۶:۱۰" },
  { id: "HR-1405-075", employeeId: "emp-1004", type: "روزانه", period: "۲۸ تا ۲۹ آذر ۱۴۰۵", duration: "۲ روز", submittedBy: "خود کارمند", submittedAsProxy: false, status: "تأیید شده", submittedAt: "۲۲ آذر، ۱۳:۲۰" },
  { id: "HR-1405-070", employeeId: "emp-1007", type: "مأموریت", period: "۲۱ آذر · ساری به قائم‌شهر", duration: "۱ روز", submittedBy: "مدیر مرکز", submittedAsProxy: true, status: "رد شده", submittedAt: "۲۰ آذر، ۱۰:۰۵" }
];

export default function LeavePage() {
  const { employees, units, selectedCenter, selectedCenterId, notify } = useAppData();
  const [requests, setRequests] = useState(seedRequests);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("همه درخواست‌ها");
  const [newOpen, setNewOpen] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [requestType, setRequestType] = useState("روزانه");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [fromTime, setFromTime] = useState("۰۸:۰۰");
  const [toTime, setToTime] = useState("۱۶:۰۰");
  const [reason, setReason] = useState("");
  const [proxyReason, setProxyReason] = useState("درخواست ثبت‌شده توسط مسئول مستقیم");
  const [decisionRequest, setDecisionRequest] = useState<LeaveRequest | null>(null);
  const [decisionNote, setDecisionNote] = useState("");

  const scopedEmployees = employees.filter((employee) => isDescendantOrSelf(employee.unitId, selectedCenterId, units));
  const filteredRequests = useMemo(() => requests.filter((request) => {
    const employee = employees.find((item) => item.id === request.employeeId);
    const inScope = employee && isDescendantOrSelf(employee.unitId, selectedCenterId, units);
    const matchesQuery = !query.trim() || `${employee?.fullName ?? ""} ${request.id} ${request.type}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesFilter = filter === "همه درخواست‌ها" || (filter === "در انتظار" ? request.status.includes("انتظار") : request.status === filter);
    return Boolean(inScope && matchesQuery && matchesFilter);
  }), [requests, employees, selectedCenterId, units, query, filter]);

  useEffect(() => {
    const subject = new URLSearchParams(window.location.search).get("subject");
    if (!subject || !employees.some((employee) => employee.id === subject)) return;
    window.history.replaceState(null, "", window.location.pathname);
    const frame = window.requestAnimationFrame(() => {
      setSelectedEmployeeId(subject);
      setNewOpen(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [employees]);

  const pendingCount = requests.filter((request) => {
    const employee = employees.find((item) => item.id === request.employeeId);
    return employee && isDescendantOrSelf(employee.unitId, selectedCenterId, units) && request.status.includes("انتظار");
  }).length;
  const approvedCount = requests.filter((request) => request.status === "تأیید شده").length;

  const createRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = employees.find((employee) => employee.id === selectedEmployeeId);
    if (!subject || !startDate.trim()) return;
    const isHourly = requestType === "ساعتی";
    const period = isHourly ? `${startDate} · ${fromTime} تا ${toTime}` : `${startDate}${endDate ? ` تا ${endDate}` : ""}`;
    const duration = isHourly ? "۲ ساعت" : requestType === "روزانه" || requestType === "استعلاجی" ? "۱ روز" : "۱ روز";
    const newRequest: LeaveRequest = {
      id: `پیش‌نویس-${String(requests.length + 1).padStart(3, "0")}`,
      employeeId: subject.id,
      type: requestType,
      period,
      duration,
      submittedBy: `مسئول واحد · به نیابت از ${subject.fullName}`,
      submittedAsProxy: true,
      status: "در انتظار بررسی",
      submittedAt: "همین حالا",
      note: reason.trim() || proxyReason
    };
    setRequests((current) => [newRequest, ...current]);
    setNewOpen(false);
    setStartDate("");
    setEndDate("");
    setReason("");
    notify(`درخواست به نمایندگی از ${subject.fullName} در دمو ثبت شد.`, "success");
  };

  const decideRequest = (approved: boolean) => {
    if (!decisionRequest) return;
    setRequests((current) => current.map((request) => request.id === decisionRequest.id ? { ...request, status: approved ? "تأیید شده" : "رد شده", note: decisionNote || request.note } : request));
    notify(approved ? "درخواست در دمو تأیید شد؛ در محیط واقعی باید actor و مجوز سمت سرور اعتبارسنجی شود." : "درخواست در دمو رد شد و توضیح در سابقه ثبت می‌شود.", approved ? "success" : "warning");
    setDecisionRequest(null);
    setDecisionNote("");
  };

  const employeeName = (id: string) => employees.find((employee) => employee.id === id)?.fullName ?? "کارمند";
  const employeeUnit = (id: string) => {
    const employee = employees.find((item) => item.id === id);
    return units.find((unit) => unit.id === employee?.unitId)?.name ?? "—";
  };

  return (
    <div className="page-stack">
      <PageHeading eyebrow="منابع انسانی" title="درخواست مرخصی" description={`رسیدگی به مرخصی ساعتی، روزانه، استعلاجی و مأموریت در ${selectedCenter?.name ?? "محدوده انتخاب‌شده"}.`} action={<Button onClick={() => { if (!selectedEmployeeId) setSelectedEmployeeId(scopedEmployees[0]?.id ?? ""); setNewOpen(true); }}><Plus size={17} /> ثبت درخواست</Button>} />

      <div className="metrics-grid metrics-grid-four">
        <MetricCard label="در انتظار اقدام" value={faNumber(pendingCount)} detail="در محدوده جاری" icon={<Clock3 size={19} />} tone="amber" />
        <MetricCard label="تأییدشده این ماه" value={faNumber(approvedCount)} change="۶٪+" detail="نسبت به ماه گذشته" icon={<Check size={19} />} tone="teal" />
        <MetricCard label="مانده مرخصی سالانه" value="۱۷.۵ روز" detail="میانگین کارکنان نمونه" icon={<CalendarClock size={19} />} tone="blue" />
        <MetricCard label="نیازمند بررسی کارگزینی" value="۲" detail="یک مورد استعلاجی" icon={<ShieldCheck size={19} />} tone="violet" />
      </div>

      <Surface className="leave-balance-surface">
        <SurfaceHeading title="نمای کلی مانده مرخصی" subtitle="نمونه توزیع مانده در محدوده انتخاب‌شده" action={<span className="year-chip">سال ۱۴۰۵ <ChevronLeft size={14} /></span>} />
        <div className="leave-balance-grid">
          <div className="leave-balance-summary"><span className="balance-ring"><strong>۷۸٪</strong><small>مصرف‌شده</small></span><div><strong>مرخصی استحقاقی</strong><small>۴۲۱ نفر دارای برنامه ثبت‌شده</small></div></div>
          <div className="balance-bar-wrap"><div className="balance-bar-label"><span>استفاده‌شده</span><strong>۲٬۴۸۰ روز</strong></div><div className="balance-bar"><span style={{ width: "62%" }} /></div><div className="balance-bar-label balance-bar-sub"><span>مانده در دوره</span><strong>۱٬۵۲۰ روز</strong></div></div>
          <div className="balance-type"><span className="balance-type-icon type-hourly"><Clock3 size={15} /></span><div><strong>ساعتی</strong><small>۱۸۷ درخواست</small></div><b>۶۲٪</b></div>
          <div className="balance-type"><span className="balance-type-icon type-sick"><ShieldCheck size={15} /></span><div><strong>استعلاجی</strong><small>۴۳ درخواست</small></div><b>۱۹٪</b></div>
          <div className="balance-type"><span className="balance-type-icon type-mission"><CalendarClock size={15} /></span><div><strong>مأموریت</strong><small>۷۲ درخواست</small></div><b>۱۹٪</b></div>
        </div>
      </Surface>

      <Surface className="leave-requests-surface">
        <SurfaceHeading title="درخواست‌های اخیر" subtitle="برای اقدام، جزئیات درخواست را باز کنید" action={<span className="surface-count"><CalendarClock size={15} />{faNumber(filteredRequests.length)} مورد</span>} />
        <div className="table-toolbar">
          <div className="table-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جستجو با نام یا شماره درخواست" aria-label="جستجوی درخواست‌ها" />{query && <button onClick={() => setQuery("")} aria-label="پاک کردن"><X size={14} /></button>}</div>
          <div className="filter-tabs" role="tablist" aria-label="فیلتر درخواست‌ها">{["همه درخواست‌ها", "در انتظار", "تأیید شده", "رد شده"].map((item) => <button key={item} className={filter === item ? "filter-tab-active" : ""} onClick={() => setFilter(item)} role="tab" aria-selected={filter === item}>{item}</button>)}</div>
        </div>
        <div className="table-scroll">
          <table className="data-table leave-table">
            <thead><tr><th>کارمند</th><th>نوع درخواست</th><th>بازه</th><th>مدت</th><th>ثبت‌کننده</th><th>وضعیت</th><th>عملیات</th></tr></thead>
            <tbody>{filteredRequests.map((request) => <tr key={request.id}>
              <td><div className="table-main"><span className="table-icon table-icon-violet"><CalendarClock size={16} /></span><span><strong>{employeeName(request.employeeId)}</strong><small>{request.id} · {employeeUnit(request.employeeId)}</small></span></div></td>
              <td><span className={`subtle-tag ${request.type === "استعلاجی" ? "tag-amber" : request.type === "ساعتی" ? "tag-blue" : "tag-violet"}`}>{request.type}</span></td>
              <td>{request.period}</td><td>{request.duration}</td>
              <td><span className="submitted-by">{request.submittedAsProxy && <UsersRoundMini />}{request.submittedBy}</span></td>
              <td><StatusPill status={request.status} /></td>
              <td>{request.status.includes("انتظار") ? <div className="table-action-group"><button className="button button-success button-small" onClick={() => setDecisionRequest(request)}><Check size={14} /> بررسی</button><button className="icon-button small-icon" aria-label="اطلاعات درخواست" onClick={() => setDecisionRequest(request)}><ChevronLeft size={16} /></button></div> : <button className="icon-button small-icon" aria-label="جزئیات درخواست" onClick={() => notify(request.note ?? "جزئیات درخواست نمایشی", "info")}><ChevronLeft size={16} /></button>}</td>
            </tr>)}</tbody>
          </table>
          {!filteredRequests.length && <div className="empty-state"><CalendarClock size={24} /><strong>درخواستی پیدا نشد</strong><span>فیلترهای جستجو را تغییر دهید.</span></div>}
        </div>
        <div className="table-bottomline"><span>نمایش {faNumber(filteredRequests.length)} از {faNumber(requests.length)} درخواست نمایشی</span><span>محاسبه مانده نهایی باید از دفترکل و مقررات مصوب انجام شود.</span></div>
      </Surface>

      <div className="delegation-explainer"><span className="delegation-icon"><ShieldCheck size={18} /></span><div><strong>نمایندگی شفاف؛ بدون اشتراک حساب</strong><p>در درخواست نیابتی، کاربر واردشده (Actor) و کارمند موضوع درخواست (Subject) جدا هستند. دلیل، محدوده و نتیجه در رویداد حسابرسی ثبت می‌شود.</p></div><span className="delegation-example">{scopedEmployees.filter((employee) => !employee.hasAccount).length} کارمند بدون حساب در محدوده</span></div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="ثبت درخواست مرخصی" description="مسئول مجاز می‌تواند درخواست را برای کارمند زیرمجموعه ثبت کند." size="wide">
        <form onSubmit={createRequest} className="form-grid">
          <FormField label="کارمند موضوع درخواست" required><SelectField value={selectedEmployeeId} onChange={(event) => setSelectedEmployeeId(event.target.value)} required><option value="">انتخاب کارمند</option>{scopedEmployees.map((employee) => <option value={employee.id} key={employee.id}>{employee.fullName} · {employee.title}{employee.hasAccount ? "" : " · بدون حساب"}</option>)}</SelectField></FormField>
          <FormField label="نوع درخواست" required><SelectField value={requestType} onChange={(event) => setRequestType(event.target.value)}><option>روزانه</option><option>ساعتی</option><option>استعلاجی</option><option>مأموریت</option><option>اضافه‌کاری</option></SelectField></FormField>
          <FormField label={requestType === "ساعتی" ? "تاریخ درخواست (شمسی)" : "تاریخ شروع (شمسی)"} required><TextField value={startDate} onChange={(event) => setStartDate(event.target.value)} placeholder="۱۴۰۵/۰۹/۲۶" required /></FormField>
          {requestType !== "ساعتی" && <FormField label="تاریخ پایان (شمسی)"><TextField value={endDate} onChange={(event) => setEndDate(event.target.value)} placeholder="۱۴۰۵/۰۹/۲۷" /></FormField>}
          {requestType === "ساعتی" && <><FormField label="از ساعت"><TextField value={fromTime} onChange={(event) => setFromTime(event.target.value)} placeholder="۰۸:۰۰" /></FormField><FormField label="تا ساعت"><TextField value={toTime} onChange={(event) => setToTime(event.target.value)} placeholder="۱۰:۰۰" /></FormField></>}
          <FormField label="توضیح درخواست"><TextAreaField value={reason} onChange={(event) => setReason(event.target.value)} placeholder="توضیح لازم را در حد نیاز ثبت کنید" rows={3} /></FormField>
          <FormField label="ثبت‌کننده / دلیل نمایندگی"><TextField value={proxyReason} onChange={(event) => setProxyReason(event.target.value)} /></FormField>
          {requestType === "استعلاجی" && <div className="upload-placeholder form-full"><span><FileUp size={18} /></span><div><strong>پیوست گواهی استعلاجی</strong><small>آپلود امن در این نمونه غیرفعال است؛ اطلاعات پزشکی واقعی وارد نکنید.</small></div><span className="subtle-tag tag-amber">محرمانه</span></div>}
          <div className="modal-notice form-full"><ShieldCheck size={16} /><span>در نسخه عملیاتی، Actor، Subject، مجوز زیرمجموعه، تداخل شیفت، مانده مرخصی و کنترل جداسازی وظایف در API بررسی می‌شود.</span></div>
          <div className="modal-actions form-full"><Button type="button" variant="secondary" onClick={() => setNewOpen(false)}>انصراف</Button><Button type="submit"><Plus size={16} /> ثبت در دمو</Button></div>
        </form>
      </Modal>

      <Modal open={Boolean(decisionRequest)} onClose={() => setDecisionRequest(null)} title="بررسی درخواست" description={decisionRequest?.id}>
        {decisionRequest && <div className="decision-modal-content">
          <div className="decision-summary"><span className="decision-summary-icon"><CalendarClock size={19} /></span><div><strong>{employeeName(decisionRequest.employeeId)} · مرخصی {decisionRequest.type}</strong><small>{decisionRequest.period} · {decisionRequest.duration}</small></div></div>
          <div className="proxy-audit-preview"><ShieldCheck size={15} /><span>ثبت‌کننده: {decisionRequest.submittedBy}</span><small>Actor و Subject در رویداد نهایی جدا ثبت می‌شوند.</small></div>
          <FormField label="یادداشت بررسی"><TextAreaField value={decisionNote} onChange={(event) => setDecisionNote(event.target.value)} placeholder="دلیل یا توضیح تصمیم را بنویسید" rows={3} /></FormField>
          <div className="modal-actions"><Button variant="danger" onClick={() => decideRequest(false)}><XCircle size={15} /> رد درخواست</Button><Button variant="success" onClick={() => decideRequest(true)}><Check size={15} /> تأیید در دمو</Button></div>
        </div>}
      </Modal>
    </div>
  );
}

function UsersRoundMini() {
  return <span className="submitted-proxy-dot"><ShieldCheck size={11} /></span>;
}
