"use client";

import { useState } from "react";
import { ArrowDownToLine, ArrowLeft, BarChart3, CalendarRange, FileText, Filter, Gauge, ShieldCheck, UsersRound } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { useAppData } from "@/components/app-providers";
import { Button, MetricCard, PageHeading, Surface, SurfaceHeading } from "@/components/ui";

const monthlyCorrespondence = [
  { month: "تیر", وارده: 126, صادره: 98 },
  { month: "مرداد", وارده: 142, صادره: 117 },
  { month: "شهریور", وارده: 139, صادره: 122 },
  { month: "مهر", وارده: 168, صادره: 143 },
  { month: "آبان", وارده: 154, صادره: 131 },
  { month: "آذر", وارده: 186, صادره: 157 }
];

const turnaround = [
  { unit: "دبیرخانه", days: 1.2 },
  { unit: "اورژانس", days: 1.6 },
  { unit: "داخلی", days: 2.1 },
  { unit: "منابع انسانی", days: 2.4 },
  { unit: "پشتیبانی", days: 2.8 }
];

const leaveTypes = [
  { name: "روزانه", value: 45, color: "#19a68e" },
  { name: "ساعتی", value: 27, color: "#7b8fd0" },
  { name: "استعلاجی", value: 17, color: "#edb65b" },
  { name: "مأموریت", value: 11, color: "#8db4c3" }
];

const attendanceTrend = [
  { day: "شنبه", حاضر: 91, تأخیر: 5 }, { day: "یکشنبه", حاضر: 88, تأخیر: 7 }, { day: "دوشنبه", حاضر: 93, تأخیر: 4 },
  { day: "سه‌شنبه", حاضر: 86, تأخیر: 8 }, { day: "چهارشنبه", حاضر: 90, تأخیر: 6 }, { day: "پنجشنبه", حاضر: 82, تأخیر: 10 }
];

const workforceByUnit = [
  { unit: "اورژانس", active: 124, rostered: 132 },
  { unit: "داخلی", active: 96, rostered: 104 },
  { unit: "ICU", active: 68, rostered: 72 },
  { unit: "پشتیبانی", active: 82, rostered: 91 },
  { unit: "دبیرخانه", active: 24, rostered: 26 }
];

const shiftCoverage = [
  { shift: "صبح", planned: 342, covered: 331 },
  { shift: "عصر", planned: 288, covered: 279 },
  { shift: "شب", planned: 186, covered: 172 },
  { shift: "کشیک", planned: 42, covered: 39 }
];

const workflowSla = [
  { name: "نامه صادره", completed: 93, overdue: 7 },
  { name: "مرخصی", completed: 89, overdue: 11 },
  { name: "اصلاح تردد", completed: 82, overdue: 18 },
  { name: "ماموریت", completed: 95, overdue: 5 }
];

const tooltipStyle = { border: "1px solid #e8edf0", borderRadius: 12, fontFamily: "Vazirmatn", direction: "rtl" as const, boxShadow: "0 8px 24px #162a3a12" };

export default function ReportsPage() {
  const { selectedCenter, notify } = useAppData();
  const [range, setRange] = useState("شش ماه اخیر");
  const [exporting, setExporting] = useState(false);

  const exportReport = () => {
    setExporting(true);
    window.setTimeout(() => setExporting(false), 900);
    notify("خروجی فقط برای داده نمایشی آماده می‌شود؛ گزارش عملیاتی به API متصل خواهد شد.", "info");
  };

  return (
    <div className="page-stack">
      <PageHeading eyebrow="بینش مدیریتی" title="گزارش‌ها و تحلیل‌ها" description={`گزارش‌های کاربردی برای مکاتبات، منابع انسانی، حضور و غیاب و گردش کار در ${selectedCenter?.name ?? "محدوده جاری"}.`} action={<><label className="report-range"><CalendarRange size={15} /><select value={range} onChange={(event) => setRange(event.target.value)}><option>ماه جاری</option><option>سه ماه اخیر</option><option>شش ماه اخیر</option><option>سال جاری</option></select></label><Button variant="secondary" onClick={exportReport}><ArrowDownToLine size={16} />{exporting ? "آماده‌سازی..." : "خروجی گزارش"}</Button></>} />

      <div className="metrics-grid metrics-grid-four">
        <MetricCard label="نامه‌های ثبت‌شده" value="۱٬۰۲۳" change="۸.۴٪+" detail="در بازه انتخاب‌شده" icon={<FileText size={19} />} tone="blue" />
        <MetricCard label="میانگین زمان گردش" value="۱.۸ روز" change="۰.۳ روز کمتر" detail="هدف: کمتر از ۳ روز کاری" icon={<Gauge size={19} />} tone="teal" />
        <MetricCard label="تکمیل در مهلت" value="۹۲٪" detail="همه گردش‌های نمونه" icon={<BarChart3 size={19} />} tone="violet" />
        <MetricCard label="پوشش گزارش" value="۹۵٪" detail="مرکزهای دارای داده کامل" icon={<UsersRound size={19} />} tone="amber" />
      </div>

      <div className="reports-grid reports-grid-top">
        <Surface className="report-chart-card report-chart-wide">
          <SurfaceHeading title="حجم مکاتبات" subtitle="تعداد نامه‌های وارده و صادره به تفکیک ماه" action={<button className="chart-action" onClick={exportReport}>جزئیات <ArrowLeft size={13} /></button>} />
          <div className="report-chart-area">
            <ResponsiveContainer width="100%" height="100%"><LineChart data={monthlyCorrespondence} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#edf1f4" strokeDasharray="4 4" /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8b97a3", fontSize: 11, fontFamily: "Vazirmatn" }} dy={9} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#a0aab4", fontSize: 10, fontFamily: "Vazirmatn" }} /><Tooltip contentStyle={tooltipStyle} /><Legend verticalAlign="top" align="left" iconType="circle" wrapperStyle={{ fontFamily: "Vazirmatn", fontSize: 11, paddingBottom: 10 }} /><Line type="monotone" dataKey="وارده" stroke="#159e87" strokeWidth={2.7} dot={{ r: 3, strokeWidth: 0 }} activeDot={{ r: 5 }} /><Line type="monotone" dataKey="صادره" stroke="#7289c7" strokeWidth={2.5} dot={{ r: 3, strokeWidth: 0 }} activeDot={{ r: 5 }} />
            </LineChart></ResponsiveContainer>
          </div>
        </Surface>

        <Surface className="report-chart-card">
          <SurfaceHeading title="ترکیب مرخصی‌ها" subtitle="سهم انواع درخواست در دوره" />
          <div className="report-donut-layout"><div className="report-donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={leaveTypes} dataKey="value" nameKey="name" innerRadius={57} outerRadius={83} paddingAngle={4} stroke="none">{leaveTypes.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip contentStyle={tooltipStyle} /></PieChart></ResponsiveContainer><div className="donut-center"><strong>۳۸۱</strong><small>درخواست</small></div></div><div className="donut-legend">{leaveTypes.map((item) => <div key={item.name}><span><i style={{ background: item.color }} />{item.name}</span><strong>{item.value}٪</strong></div>)}</div></div>
        </Surface>
      </div>

      <div className="reports-grid reports-grid-bottom">
        <Surface className="report-chart-card">
          <SurfaceHeading title="میانگین زمان گردش بر اساس واحد" subtitle="روز کاری از ثبت تا تصمیم نهایی" />
          <div className="report-chart-area report-chart-small"><ResponsiveContainer width="100%" height="100%"><BarChart data={turnaround} layout="vertical" margin={{ top: 4, right: 30, left: 0, bottom: 0 }}><CartesianGrid horizontal={false} stroke="#edf1f4" strokeDasharray="4 4" /><XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: "#9ba5ae", fontSize: 10 }} /><YAxis type="category" dataKey="unit" axisLine={false} tickLine={false} width={88} tick={{ fill: "#687785", fontSize: 10, fontFamily: "Vazirmatn" }} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="days" name="روز کاری" fill="#36ad97" radius={[0, 5, 5, 0]} barSize={13} /></BarChart></ResponsiveContainer></div>
          <div className="report-footnote"><span><i className="legend-dot legend-incoming" />هدف پاسخ‌گویی: حداکثر ۳ روز کاری</span><strong>میانگین: ۲.۰ روز</strong></div>
        </Surface>

        <Surface className="report-chart-card">
          <SurfaceHeading title="روند حضور به‌موقع" subtitle="درصد نیروی حاضر در شروع شیفت" />
          <div className="report-chart-area report-chart-small"><ResponsiveContainer width="100%" height="100%"><BarChart data={attendanceTrend} margin={{ top: 8, right: -12, left: -22, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf1f4" strokeDasharray="4 4" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#8b97a3", fontSize: 10, fontFamily: "Vazirmatn" }} /><YAxis axisLine={false} tickLine={false} domain={[0, 100]} tick={{ fill: "#a0aab4", fontSize: 10 }} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="حاضر" fill="#149e87" radius={[5, 5, 0, 0]} barSize={18} /><Bar dataKey="تأخیر" fill="#e9b45b" radius={[5, 5, 0, 0]} barSize={18} /></BarChart></ResponsiveContainer></div>
          <div className="report-footnote"><span><ShieldCheck size={14} />مبنای محاسبه: برنامه شیفت + رخداد خام</span><button onClick={exportReport}>جزئیات <ArrowLeft size={13} /></button></div>
        </Surface>
      </div>

      <div className="reports-grid reports-grid-bottom">
        <Surface className="report-chart-card">
          <SurfaceHeading title="نیروی فعال و برنامه‌ریزی‌شده" subtitle="مقایسه تعداد پرونده‌های فعال با ظرفیت برنامه هر واحد" />
          <div className="report-chart-area report-chart-small"><ResponsiveContainer width="100%" height="100%"><BarChart data={workforceByUnit} margin={{ top: 6, right: -12, left: -22, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf1f4" strokeDasharray="4 4" /><XAxis dataKey="unit" axisLine={false} tickLine={false} tick={{ fill: "#8b97a3", fontSize: 9, fontFamily: "Vazirmatn" }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#a0aab4", fontSize: 9 }} /><Tooltip contentStyle={tooltipStyle} /><Legend verticalAlign="top" align="left" iconType="circle" wrapperStyle={{ fontFamily: "Vazirmatn", fontSize: 9, paddingBottom: 8 }} /><Bar dataKey="rostered" name="برنامه‌ریزی‌شده" fill="#c9d7e9" radius={[4, 4, 0, 0]} barSize={15} /><Bar dataKey="active" name="فعال" fill="#299e86" radius={[4, 4, 0, 0]} barSize={15} /></BarChart></ResponsiveContainer></div>
          <div className="report-footnote"><span><UsersRound size={14} />پرونده پرسنلی به‌تفکیک واحد سازمانی</span><strong>۵ واحد نمونه</strong></div>
        </Surface>

        <Surface className="report-chart-card">
          <SurfaceHeading title="پوشش برنامه شیفت" subtitle="نیروی برنامه‌ریزی‌شده در برابر پوشش ثبت‌شده" />
          <div className="report-chart-area report-chart-small"><ResponsiveContainer width="100%" height="100%"><BarChart data={shiftCoverage} margin={{ top: 6, right: -12, left: -22, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf1f4" strokeDasharray="4 4" /><XAxis dataKey="shift" axisLine={false} tickLine={false} tick={{ fill: "#8b97a3", fontSize: 9, fontFamily: "Vazirmatn" }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#a0aab4", fontSize: 9 }} /><Tooltip contentStyle={tooltipStyle} /><Legend verticalAlign="top" align="left" iconType="circle" wrapperStyle={{ fontFamily: "Vazirmatn", fontSize: 9, paddingBottom: 8 }} /><Bar dataKey="planned" name="برنامه" fill="#c9d7e9" radius={[4, 4, 0, 0]} barSize={15} /><Bar dataKey="covered" name="پوشش‌شده" fill="#6a8fc2" radius={[4, 4, 0, 0]} barSize={15} /></BarChart></ResponsiveContainer></div>
          <div className="report-footnote"><span><ShieldCheck size={14} />مقایسه با برنامه شیفت و ترددهای ثبت‌شده</span><strong>شیفت شب نیازمند توجه</strong></div>
        </Surface>
      </div>

      <Surface className="sla-report-surface">
        <SurfaceHeading title="عملکرد گردش‌ها و رعایت مهلت" subtitle="گزارش مدیریتی برای تشخیص گلوگاه‌ها" action={<Button variant="ghost" size="small" onClick={exportReport}><ArrowDownToLine size={15} /> خروجی CSV</Button>} />
        <div className="table-scroll"><table className="data-table sla-table"><thead><tr><th>نام گردش</th><th>تعداد تکمیل‌شده</th><th>در مهلت</th><th>با تأخیر</th><th>درصد تحقق SLA</th><th>وضعیت</th></tr></thead><tbody>{workflowSla.map((row, index) => <tr key={row.name}><td><strong>{row.name}</strong></td><td>{[184, 72, 38, 64][index]}</td><td>{row.completed}٪</td><td>{row.overdue}٪</td><td><div className="sla-progress"><span style={{ width: `${row.completed}%` }} /><b>{row.completed}٪</b></div></td><td><span className={`subtle-tag ${row.completed > 90 ? "tag-teal" : "tag-amber"}`}>{row.completed > 90 ? "در محدوده هدف" : "نیازمند بهبود"}</span></td></tr>)}</tbody></table></div>
      </Surface>

      <div className="report-note"><span><Filter size={15} /></span><p>گزارش‌های این نسخه داده نمایشی دارند. در نسخه عملیاتی، هر گزارش مطابق محدوده دسترسی کاربر فیلتر می‌شود و خروجی‌گیری در سرور مجاز/حسابرسی خواهد شد.</p></div>
    </div>
  );
}
