"use client";

import { useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Clock3, Copy, MoonStar, Pencil, Plus, RefreshCw, ShieldCheck, Sun, Sunrise, UsersRound } from "lucide-react";
import { jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";
import { useAppData } from "@/components/app-providers";
import { Button, FormField, MetricCard, Modal, PageHeading, SelectField, Surface, SurfaceHeading, TextField } from "@/components/ui";
import { isDescendantOrSelf } from "@/lib/demo-data";
import { faNumber } from "@/lib/format";

const jalaliMonths = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const weekdays = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const shiftKinds = ["صبح", "عصر", "شب", "استراحت", "آنکال"];
const shiftStyles: Record<string, string> = { "صبح": "shift-morning", "عصر": "shift-evening", "شب": "shift-night", "استراحت": "shift-off", "آنکال": "shift-oncall" };

function getShiftForDay(day: number, employeeId: string) {
  const offset = employeeId.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4;
  return ["صبح", "صبح", "شب", "شب", "استراحت", "استراحت"][(day + offset - 1) % 6];
}

export default function ShiftsPage() {
  const { employees, units, selectedCenter, selectedCenterId, notify } = useAppData();
  const [jalaliYear, setJalaliYear] = useState(() => toJalaali(new Date()).jy);
  const [jalaliMonth, setJalaliMonth] = useState(() => toJalaali(new Date()).jm);
  const [employeeId, setEmployeeId] = useState("emp-1002");
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [assignmentEmployee, setAssignmentEmployee] = useState("emp-1002");
  const [assignmentShift, setAssignmentShift] = useState("صبح");
  const [assignmentStart, setAssignmentStart] = useState("۰۷:۰۰");
  const [assignmentEnd, setAssignmentEnd] = useState("۱۵:۰۰");
  const [assignmentNote, setAssignmentNote] = useState("");
  const [overrides, setOverrides] = useState<Record<string, string>>({});

  const scopedEmployees = employees.filter((employee) => isDescendantOrSelf(employee.unitId, selectedCenterId, units));
  const monthLength = jalaaliMonthLength(jalaliYear, jalaliMonth);
  const firstGregorian = toGregorian(jalaliYear, jalaliMonth, 1);
  const startOffset = (new Date(firstGregorian.gy, firstGregorian.gm - 1, firstGregorian.gd).getDay() + 1) % 7;
  const calendarCells = Array.from({ length: startOffset + monthLength }, (_, index) => index < startOffset ? null : index - startOffset + 1);
  const employeeSelectionId = employeeId === "all" ? "all" : scopedEmployees.some((employee) => employee.id === employeeId) ? employeeId : scopedEmployees[0]?.id ?? "all";
  const selectedEmployee = employeeSelectionId === "all" ? undefined : scopedEmployees.find((employee) => employee.id === employeeSelectionId);
  const monthLabel = `${jalaliMonths[jalaliMonth - 1]} ${faNumber(jalaliYear)}`;

  const changeMonth = (direction: -1 | 1) => {
    let nextMonth = jalaliMonth + direction;
    let nextYear = jalaliYear;
    if (nextMonth < 1) { nextYear -= 1; nextMonth = 12; }
    if (nextMonth > 12) { nextYear += 1; nextMonth = 1; }
    setJalaliYear(nextYear);
    setJalaliMonth(nextMonth);
  };

  const selectedShift = (day: number) => overrides[`${selectedEmployee?.id ?? "all"}-${jalaliYear}-${jalaliMonth}-${day}`] ?? (selectedEmployee ? getShiftForDay(day, selectedEmployee.id) : "صبح");

  const openAssignment = (day: number) => {
    setSelectedDay(day);
    setAssignmentEmployee(selectedEmployee?.id ?? scopedEmployees[0]?.id ?? "");
    setAssignmentShift(selectedEmployee ? getShiftForDay(day, selectedEmployee.id) : "صبح");
    setAssignmentOpen(true);
  };

  const submitAssignment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedDay) return;
    setOverrides((current) => ({ ...current, [`${assignmentEmployee}-${jalaliYear}-${jalaliMonth}-${selectedDay}`]: assignmentShift }));
    setAssignmentOpen(false);
    setAssignmentNote("");
    notify("تغییر شیفت در تقویم نمایشی ثبت شد؛ در نسخه عملیاتی به گردش تأیید و تاریخچه نیاز دارد.", "success");
  };

  const counts = { "صبح": 0, "عصر": 0, "شب": 0, "استراحت": 0, "آنکال": 0 } as Record<string, number>;
  for (let day = 1; day <= monthLength; day += 1) {
    const shift = selectedShift(day);
    counts[shift] = (counts[shift] ?? 0) + 1;
  }

  return (
    <div className="page-stack">
      <PageHeading eyebrow="برنامه‌ریزی نیروی انسانی" title="تقویم شیفت" description={`برنامه ماهانه جلالی برای نیروهای ${selectedCenter?.name ?? "محدوده جاری"}.`} action={<><Button variant="secondary" onClick={() => notify("الگوی شیفت فعلاً نمایشی است؛ نسخه نهایی تاریخ اعتبار و تأیید گردش را ثبت می‌کند.", "info")}><Copy size={16} /> الگوها</Button><Button onClick={() => openAssignment(1)}><Plus size={17} /> تخصیص شیفت</Button></>} />

      <div className="metrics-grid metrics-grid-four">
        <MetricCard label="نیروی برنامه‌ریزی‌شده" value="۱٬۲۴۸" detail="در محدوده انتخاب‌شده" icon={<UsersRound size={19} />} tone="blue" />
        <MetricCard label="شیفت صبح امروز" value="۳۴۲" detail="برنامه ثبت‌شده" icon={<Sunrise size={19} />} tone="amber" />
        <MetricCard label="شیفت شب امروز" value="۱۸۶" detail="شامل شیفت‌های عبوری از نیمه‌شب" icon={<MoonStar size={19} />} tone="violet" />
        <MetricCard label="تغییرات نیازمند تأیید" value="۵" detail="جابه‌جایی و تعویض شیفت" icon={<Clock3 size={19} />} tone="teal" />
      </div>

      <Surface className="shift-calendar-surface">
        <SurfaceHeading title="برنامه ماهانه" subtitle="تقویم شمسی · منطقه زمانی Asia/Tehran" action={<div className="calendar-control"><button className="icon-button" aria-label="ماه قبل" onClick={() => changeMonth(-1)}><ChevronRight size={18} /></button><strong>{monthLabel}</strong><button className="icon-button" aria-label="ماه بعد" onClick={() => changeMonth(1)}><ChevronLeft size={18} /></button><button className="today-button" onClick={() => { const current = toJalaali(new Date()); setJalaliYear(current.jy); setJalaliMonth(current.jm); }}>امروز</button></div>} />
        <div className="shift-toolbar">
          <div className="shift-employee-select"><UsersRound size={16} /><label htmlFor="shift-employee">نمایش برنامه:</label><select id="shift-employee" value={employeeSelectionId} onChange={(event) => setEmployeeId(event.target.value)}><option value="all">همه کارکنان · خلاصه شیفت</option>{scopedEmployees.map((employee) => <option key={employee.id} value={employee.id}>{employee.fullName} · {employee.title}</option>)}</select></div>
          <div className="shift-legend"><span><i className="shift-dot shift-morning" />صبح</span><span><i className="shift-dot shift-evening" />عصر</span><span><i className="shift-dot shift-night" />شب</span><span><i className="shift-dot shift-off" />استراحت</span></div>
        </div>
        <div className="calendar-grid-wrap">
          <div className="calendar-grid shift-calendar-grid">
            {weekdays.map((day) => <div className="calendar-weekday" key={day}>{day}</div>)}
            {calendarCells.map((day, index) => day === null ? <div key={`empty-${index}`} className="calendar-empty" /> : <button key={day} className={`calendar-day ${selectedDay === day ? "calendar-day-selected" : ""} ${index % 7 === 6 ? "calendar-day-friday" : ""}`} onClick={() => openAssignment(day)}>
              <span className="calendar-day-number">{faNumber(day)}</span>
              {employeeSelectionId === "all" ? <div className="calendar-all-shifts"><span className="shift-mini shift-morning">ص ۳۲</span><span className="shift-mini shift-night">ش ۱۸</span></div> : <><span className={`calendar-shift-badge ${shiftStyles[selectedShift(day)]}`}>{selectedShift(day)}</span><small className="calendar-shift-time">{selectedShift(day) === "صبح" ? "۰۷ تا ۱۵" : selectedShift(day) === "شب" ? "۱۹ تا ۰۷" : selectedShift(day) === "استراحت" ? "روز استراحت" : selectedShift(day) === "عصر" ? "۱۵ تا ۲۳" : "آنکال"}</small></>}
              {(day === 5 || day === 12 || day === 20) && <span className="calendar-day-note">{day === 5 ? "تعویض شیفت" : day === 12 ? "تعطیل رسمی" : "نیازمند پوشش"}</span>}
              {overrides[`${selectedEmployee?.id ?? "all"}-${jalaliYear}-${jalaliMonth}-${day}`] && <span className="calendar-edited-mark" title="تغییر نمایشی" />}
            </button>)}
          </div>
        </div>
        <div className="calendar-footer"><span><i className="calendar-edited-mark" />تغییرات نمایشی</span><span>برای تغییر برنامه، روی روز کلیک کنید.</span><button onClick={() => notify("برنامه شیفت از سرویس منابع انسانی دریافت خواهد شد.", "info")}><RefreshCw size={14} />به‌روزرسانی</button></div>
      </Surface>

      <div className="shift-bottom-grid">
        <Surface className="shift-summary-surface">
          <SurfaceHeading title={selectedEmployee ? `الگوی ${selectedEmployee.fullName}` : "الگوی شیفت"} subtitle={selectedEmployee?.title ?? "الگوی نمونه برای همه کارکنان"} action={<button className="icon-button small-icon" onClick={() => notify("ویرایش الگو در نسخه نمایشی قابل ذخیره پایدار نیست.", "info")} aria-label="ویرایش الگو"><Pencil size={15} /></button>} />
          <div className="shift-pattern-row"><span className="pattern-mark pattern-morning"><Sun size={16} /></span><div><strong>صبح</strong><small>۰۷:۰۰ تا ۱۵:۰۰</small></div><b>{faNumber(counts["صبح"])} روز</b></div>
          <div className="shift-pattern-row"><span className="pattern-mark pattern-night"><MoonStar size={16} /></span><div><strong>شب</strong><small>۱۹:۰۰ تا ۰۷:۰۰ · عبور از روز</small></div><b>{faNumber(counts["شب"])} روز</b></div>
          <div className="shift-pattern-row"><span className="pattern-mark pattern-rest"><Clock3 size={16} /></span><div><strong>استراحت</strong><small>طبق چرخه الگو</small></div><b>{faNumber(counts["استراحت"])} روز</b></div>
          <div className="pattern-sequence"><span>الگوی چرخش</span><div><b>۲ روز صبح</b><i /> <b>۲ روز شب</b><i /> <b>۲ روز استراحت</b></div></div>
        </Surface>
        <Surface className="shift-approval-surface">
          <SurfaceHeading title="درخواست‌های جابه‌جایی" subtitle="نیازمند بررسی مسئول واحد" action={<span className="subtle-tag tag-amber">۵ مورد</span>} />
          {[
            { name: "مریم رحیمی", detail: "تعویض شیفت با پریسا موسوی · ۲۷ آذر", status: "در انتظار بررسی", color: "teal" },
            { name: "علی ابراهیمی", detail: "درخواست تغییر شیفت شب · ۲۸ آذر", status: "در انتظار بررسی", color: "violet" },
            { name: "رضا قاسمی", detail: "پوشش شیفت اورژانس · ۲۹ آذر", status: "تأییدشده توسط مسئول", color: "blue" }
          ].map((item) => <div className="shift-approval-row" key={item.name}><span className={`person-avatar avatar-${item.color}`}>{item.name.slice(0, 1)}</span><div><strong>{item.name}</strong><small>{item.detail}</small></div><button className="button button-secondary button-small" onClick={() => notify("گردش تصویب جابه‌جایی شیفت در نسخه عملیاتی بررسی می‌شود.", "info")}>بررسی</button></div>)}
        </Surface>
      </div>

      <div className="shift-policy-note"><span><ShieldCheck size={16} /></span><p>قواعد شیفت شب، روز خدمت، اضافه‌کاری، تعطیلات و اثر مرخصی باید طبق مقررات مصوب دانشگاه پیکربندی شوند؛ محاسبه نهایی به داده دستگاه و گردش تأیید متصل می‌شود.</p></div>

      <Modal open={assignmentOpen} onClose={() => setAssignmentOpen(false)} title="تخصیص یا تغییر شیفت" description={`${selectedDay ? `${faNumber(selectedDay)} ${jalaliMonths[jalaliMonth - 1]} ${faNumber(jalaliYear)}` : "روز انتخاب‌شده"} · تغییر نمایشی`}>
        <form onSubmit={submitAssignment} className="form-grid form-grid-one">
          <FormField label="کارمند" required><SelectField value={assignmentEmployee} onChange={(event) => setAssignmentEmployee(event.target.value)}>{scopedEmployees.map((employee) => <option key={employee.id} value={employee.id}>{employee.fullName} · {employee.title}</option>)}</SelectField></FormField>
          <FormField label="نوع شیفت" required><SelectField value={assignmentShift} onChange={(event) => { setAssignmentShift(event.target.value); if (event.target.value === "صبح") { setAssignmentStart("۰۷:۰۰"); setAssignmentEnd("۱۵:۰۰"); } else if (event.target.value === "شب") { setAssignmentStart("۱۹:۰۰"); setAssignmentEnd("۰۷:۰۰"); } else if (event.target.value === "عصر") { setAssignmentStart("۱۵:۰۰"); setAssignmentEnd("۲۳:۰۰"); } }}>{shiftKinds.map((kind) => <option key={kind}>{kind}</option>)}</SelectField></FormField>
          {assignmentShift !== "استراحت" && <div className="form-grid form-grid-two"><FormField label="شروع"><TextField value={assignmentStart} onChange={(event) => setAssignmentStart(event.target.value)} /></FormField><FormField label="پایان"><TextField value={assignmentEnd} onChange={(event) => setAssignmentEnd(event.target.value)} /></FormField></div>}
          <FormField label="یادداشت / دلیل تغییر"><TextField value={assignmentNote} onChange={(event) => setAssignmentNote(event.target.value)} placeholder="مثلاً جایگزینی برای همکار مرخصی" /></FormField>
          <div className="modal-notice"><ShieldCheck size={16} /><span>در محیط واقعی تغییر شیفت نیازمند بررسی تداخل، حداقل استراحت و تأیید مسئول مجاز است.</span></div>
          <div className="modal-actions"><Button type="button" variant="secondary" onClick={() => setAssignmentOpen(false)}>انصراف</Button><Button type="submit"><Plus size={15} /> ثبت تغییر</Button></div>
        </form>
      </Modal>
    </div>
  );
}
