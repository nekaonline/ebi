"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle, CircleCheck, Clock3, Fingerprint, Plus, RefreshCw, Search, ShieldCheck, Wifi, WifiOff, X } from "lucide-react";
import { useAppData } from "@/components/app-providers";
import { Button, FormField, MetricCard, Modal, PageHeading, SelectField, StatusPill, Surface, SurfaceHeading, TextAreaField, TextField } from "@/components/ui";
import { isDescendantOrSelf } from "@/lib/demo-data";
import { faNumber, initials } from "@/lib/format";

type AttendanceEvent = { id: string; employeeId: string; time: string; type: string; device: string; result: string; source: "دستگاه" | "اصلاحیه" };
type Device = { id: string; name: string; unit: string; model: string; status: "متصل" | "قطع"; lastSync: string; count: string };

const seedEvents: AttendanceEvent[] = [
  { id: "att-1", employeeId: "emp-1002", time: "۱۴۰۵/۰۹/۲۵ · ۰۷:۰۲", type: "ورود", device: "ورودی اورژانس", result: "ثبت موفق", source: "دستگاه" },
  { id: "att-2", employeeId: "emp-1005", time: "۱۴۰۵/۰۹/۲۵ · ۰۷:۱۸", type: "ورود", device: "ورودی اورژانس", result: "۱۶ دقیقه تأخیر", source: "دستگاه" },
  { id: "att-3", employeeId: "emp-1012", time: "۱۴۰۵/۰۹/۲۵ · ۰۶:۵۸", type: "ورود", device: "ورودی ICU", result: "ثبت موفق", source: "دستگاه" },
  { id: "att-4", employeeId: "emp-1004", time: "۱۴۰۵/۰۹/۲۵ · ۰۸:۰۵", type: "ورود", device: "ساختمان اداری", result: "ثبت موفق", source: "دستگاه" },
  { id: "att-5", employeeId: "emp-1006", time: "۱۴۰۵/۰۹/۲۵ · ۰۷:۰۱", type: "خروج", device: "ورودی بخش داخلی", result: "شیفت شب · ثبت موفق", source: "دستگاه" },
  { id: "att-6", employeeId: "emp-1003", time: "۱۴۰۵/۰۹/۲۵ · ۰۸:۱۲", type: "ورود", device: "ساختمان اداری", result: "نیازمند بررسی", source: "دستگاه" }
];

const seedDevices: Device[] = [
  { id: "dev-1", name: "ورودی اورژانس", unit: "بیمارستان بوعلی‌سینا", model: "ZKTeco · نمونه مدل", status: "متصل", lastSync: "۲ دقیقه پیش", count: "۲۴۶ تردد امروز" },
  { id: "dev-2", name: "ورودی بخش ICU", unit: "بیمارستان بوعلی‌سینا", model: "ZKTeco · نمونه مدل", status: "متصل", lastSync: "۴ دقیقه پیش", count: "۷۸ تردد امروز" },
  { id: "dev-3", name: "ساختمان اداری", unit: "بیمارستان بوعلی‌سینا", model: "Suprema · نمونه مدل", status: "متصل", lastSync: "۶ دقیقه پیش", count: "۱۴۱ تردد امروز" },
  { id: "dev-4", name: "ورودی بخش داخلی", unit: "بیمارستان بوعلی‌سینا", model: "مدل نیازمند بررسی", status: "قطع", lastSync: "۳۸ دقیقه پیش", count: "همگام‌سازی معوق" }
];

export default function AttendancePage() {
  const { employees, units, selectedCenter, selectedCenterId, notify } = useAppData();
  const [events, setEvents] = useState(seedEvents);
  const [devices, setDevices] = useState(seedDevices);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("ترددها");
  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [employeeId, setEmployeeId] = useState("emp-1005");
  const [correctionDate, setCorrectionDate] = useState("۱۴۰۵/۰۹/۲۵");
  const [correctionTime, setCorrectionTime] = useState("۰۷:۰۰");
  const [correctionReason, setCorrectionReason] = useState("");

  const scopedEmployees = employees.filter((employee) => isDescendantOrSelf(employee.unitId, selectedCenterId, units));
  const scopeIds = new Set(scopedEmployees.map((employee) => employee.id));
  const scopedEvents = events.filter((event) => {
    const employee = employees.find((item) => item.id === event.employeeId);
    const matchesScope = scopeIds.has(event.employeeId);
    const matchesQuery = !query.trim() || `${employee?.fullName ?? ""} ${event.device} ${event.result}`.includes(query.trim());
    return matchesScope && matchesQuery;
  });
  const onlineDevices = devices.filter((device) => device.status === "متصل").length;
  const displayDevices = devices.map((device) => ({ ...device, unit: selectedCenter?.name ?? device.unit }));

  const submitCorrection = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!correctionReason.trim()) return;
    const employee = employees.find((item) => item.id === employeeId);
    if (!employee) return;
    const newEvent: AttendanceEvent = {
      id: `adj-${Date.now()}`,
      employeeId,
      time: `${correctionDate} · ${correctionTime}`,
      type: "اصلاحیه پیشنهادی",
      device: "درخواست دستی",
      result: "در انتظار تأیید مسئول",
      source: "اصلاحیه"
    };
    setEvents((current) => [newEvent, ...current]);
    setCorrectionOpen(false);
    setCorrectionReason("");
    notify(`اصلاحیه برای ${employee.fullName} ثبت آزمایشی شد؛ رخداد خام دستگاه تغییر نکرد.`, "success");
  };

  const syncDevices = () => {
    setDevices((current) => current.map((device) => device.status === "متصل" ? { ...device, lastSync: "همین حالا" } : device));
    notify("در این نمونه فقط وضعیت نمایشی به‌روز شد؛ ارتباط شبکه‌ای با دستگاه برقرار نشده است.", "info");
  };

  const employeeName = (id: string) => employees.find((employee) => employee.id === id)?.fullName ?? "کارمند";

  return (
    <div className="page-stack">
      <PageHeading eyebrow="کارکرد و تردد" title="حضور و غیاب" description={`وضعیت ترددهای ثبت‌شده و اتصال دستگاه‌ها در ${selectedCenter?.name ?? "محدوده انتخاب‌شده"}.`} action={<><Button variant="secondary" onClick={syncDevices}><RefreshCw size={16} /> همگام‌سازی</Button><Button onClick={() => setCorrectionOpen(true)}><Plus size={17} /> ثبت اصلاحیه</Button></>} />

      <div className="metrics-grid metrics-grid-four">
        <MetricCard label="حاضر امروز" value="۱٬۰۷۲" change="۸۶٪" detail="از برنامه‌ریزی شیفت‌ها" icon={<CircleCheck size={19} />} tone="teal" />
        <MetricCard label="با تأخیر" value="۴۸" detail="پس از تطبیق با شیفت" icon={<Clock3 size={19} />} tone="amber" />
        <MetricCard label="دستگاه‌های متصل" value={`${faNumber(onlineDevices)} از ${faNumber(devices.length)}`} detail="آخرین sync در چند دقیقه اخیر" icon={<Fingerprint size={19} />} tone="blue" />
        <MetricCard label="نیازمند بررسی" value="۶" detail="۲ اصلاحیه در انتظار تأیید" icon={<AlertTriangle size={19} />} tone="rose" />
      </div>

      <Surface className="device-health-surface">
        <SurfaceHeading title="وضعیت اتصال دستگاه‌ها" subtitle="وضعیت نمایشی Collector و آخرین دریافت داده" action={<span className="device-health-status"><i /> به‌روزرسانی دوره‌ای</span>} />
        <div className="device-grid">
          {displayDevices.map((device) => <div key={device.id} className={`device-card ${device.status === "قطع" ? "device-card-offline" : ""}`}>
            <div className="device-card-top"><span className={`device-icon ${device.status === "متصل" ? "device-icon-online" : "device-icon-offline"}`}>{device.status === "متصل" ? <Fingerprint size={19} /> : <WifiOff size={19} />}</span><StatusPill status={device.status} /></div>
            <strong>{device.name}</strong><small>{device.unit}</small>
            <div className="device-card-meta"><span>{device.model}</span><span>{device.count}</span></div>
            <div className="device-card-footer">{device.status === "متصل" ? <Wifi size={13} /> : <AlertTriangle size={13} />}آخرین همگام‌سازی: {device.lastSync}</div>
          </div>)}
        </div>
        <div className="device-note"><ShieldCheck size={15} /><span>مدل، firmware، کلید ارتباط و پروتکل هر دستگاه باید جداگانه در پایلوت تأیید شود؛ این صفحه به دستگاه واقعی وصل نیست.</span></div>
      </Surface>

      <Surface className="attendance-events-surface">
        <SurfaceHeading title="رخدادهای تردد" subtitle="داده خام دستگاه از اصلاحیه انسانی جدا نگهداری می‌شود" action={<button className="inline-select" onClick={() => notify("فیلتر تاریخ جلالی در نسخه عملیاتی از API دریافت می‌شود.", "info")}>امروز · ۱۴۰۵/۰۹/۲۵ <ChevronLeftMini /></button>} />
        <div className="table-toolbar"><div className="table-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جستجو با نام، دستگاه یا وضعیت" aria-label="جستجوی ترددها" />{query && <button onClick={() => setQuery("")} aria-label="پاک کردن"><X size={14} /></button>}</div><div className="filter-tabs">{["ترددها", "اصلاحیه‌ها", "دستگاه‌ها"].map((item) => <button key={item} className={tab === item ? "filter-tab-active" : ""} onClick={() => setTab(item)}>{item}</button>)}</div></div>
        {tab === "دستگاه‌ها" ? <div className="device-summary-list">{displayDevices.map((device) => <div key={device.id}><span className={device.status === "متصل" ? "online-pulse" : "offline-pulse"} /><strong>{device.name}</strong><small>{device.model}</small><StatusPill status={device.status} /><span>{device.lastSync}</span></div>)}</div> : <div className="table-scroll">
          <table className="data-table attendance-table">
            <thead><tr><th>کارمند</th><th>زمان ثبت (شمسی)</th><th>نوع رویداد</th><th>دستگاه / منبع</th><th>نتیجه پردازش</th><th>نوع ثبت</th><th>عملیات</th></tr></thead>
            <tbody>{scopedEvents.filter((event) => tab !== "اصلاحیه‌ها" || event.source === "اصلاحیه").map((event) => <tr key={event.id}>
              <td><div className="table-main"><span className="person-avatar">{initials(employeeName(event.employeeId))}</span><span><strong>{employeeName(event.employeeId)}</strong><small>{event.id}</small></span></div></td>
              <td><span className="time-cell"><Clock3 size={13} />{event.time}</span></td><td><span className={`subtle-tag ${event.type === "ورود" ? "tag-teal" : event.type === "خروج" ? "tag-blue" : "tag-amber"}`}>{event.type}</span></td>
              <td>{event.device}</td><td><StatusPill status={event.result} /></td><td><span className={event.source === "دستگاه" ? "source-chip source-device" : "source-chip source-adjustment"}>{event.source === "دستگاه" ? <Fingerprint size={12} /> : <FileEditMini />}{event.source}</span></td>
              <td><button className="icon-button small-icon" aria-label="جزئیات تردد" onClick={() => notify(event.source === "دستگاه" ? "رخداد خام قابل بازنویسی نیست؛ برای اصلاح، اصلاحیه مستقل ثبت کنید." : "اصلاحیه در انتظار بررسی مسئول است.", "info")}><ChevronLeftMini /></button></td>
            </tr>)}</tbody>
          </table>
          {!scopedEvents.length && <div className="empty-state"><Fingerprint size={24} /><strong>رخدادی پیدا نشد</strong><span>جستجو را پاک کنید یا محدوده دیگری انتخاب کنید.</span></div>}
        </div>}
        <div className="table-bottomline"><span>{faNumber(scopedEvents.length)} رخداد نمایشی</span><span>زمان اصلی در سامانه UTC ذخیره و در منطقه تهران نمایش داده می‌شود.</span></div>
      </Surface>

      <div className="attendance-security-note"><span><ShieldCheck size={17} /></span><div><strong>اصل تمامیت داده تردد</strong><p>رخداد خام دستگاه پاک یا بازنویسی نمی‌شود. هر اصلاح با دلیل، actor، زمان و تأییدکننده به‌صورت رکورد مستقل نگهداری خواهد شد.</p></div><span className="note-privacy">الگوی بیومتریک از دستگاه دریافت نمی‌شود</span></div>

      <Modal open={correctionOpen} onClose={() => setCorrectionOpen(false)} title="ثبت اصلاحیه تردد" description="اصلاحیه پیشنهادی؛ رخداد خام دستگاه محفوظ می‌ماند.">
        <form onSubmit={submitCorrection} className="form-grid form-grid-one">
          <FormField label="کارمند" required><SelectField value={employeeId} onChange={(event) => setEmployeeId(event.target.value)}>{scopedEmployees.map((employee) => <option value={employee.id} key={employee.id}>{employee.fullName} · {employee.title}</option>)}</SelectField></FormField>
          <div className="form-grid form-grid-two"><FormField label="تاریخ شمسی" required><TextField value={correctionDate} onChange={(event) => setCorrectionDate(event.target.value)} required /></FormField><FormField label="زمان پیشنهادی" required><TextField value={correctionTime} onChange={(event) => setCorrectionTime(event.target.value)} required /></FormField></div>
          <FormField label="دلیل اصلاح" required><TextAreaField value={correctionReason} onChange={(event) => setCorrectionReason(event.target.value)} placeholder="مثلاً دستگاه در زمان ورود از دسترس خارج بوده است" rows={3} required /></FormField>
          <div className="modal-notice"><ShieldCheck size={16} /><span>در محیط واقعی، اصلاحیه تا تأیید نقش مجاز وارد محاسبات نهایی نمی‌شود.</span></div>
          <div className="modal-actions"><Button type="button" variant="secondary" onClick={() => setCorrectionOpen(false)}>انصراف</Button><Button type="submit"><Plus size={16} /> ثبت اصلاحیه</Button></div>
        </form>
      </Modal>
    </div>
  );
}

function ChevronLeftMini() {
  return <span className="mini-chevron">‹</span>;
}

function FileEditMini() {
  return <span className="mini-pencil">✎</span>;
}
