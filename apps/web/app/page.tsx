"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpLeft,
  CalendarCheck2,
  CalendarClock,
  Check,
  Clock3,
  FileClock,
  FilePlus2,
  FileSignature,
  Inbox,
  MoreHorizontal,
  Sparkles,
  UsersRound
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { Button, MetricCard, Surface, SurfaceHeading } from "@/components/ui";
import { ClientToday } from "@/components/app-shell";
import { useAppData } from "@/components/app-providers";

const correspondenceData = [
  { month: "تیر", incoming: 56, outgoing: 42 },
  { month: "مرداد", incoming: 68, outgoing: 49 },
  { month: "شهریور", incoming: 60, outgoing: 55 },
  { month: "مهر", incoming: 83, outgoing: 62 },
  { month: "آبان", incoming: 75, outgoing: 58 },
  { month: "آذر", incoming: 94, outgoing: 71 }
];

const tasks = [
  { id: "L-1405-2481", title: "درخواست تأمین تجهیزات بخش اورژانس", sender: "معاونت درمان", type: "نامه صادره", due: "امروز، ۱۴:۳۰", tone: "amber", icon: FileSignature },
  { id: "HR-1405-082", title: "درخواست مرخصی روزانه — علی ابراهیمی", sender: "ثبت توسط مسئول واحد", type: "مرخصی", due: "امروز، ۱۶:۰۰", tone: "blue", icon: CalendarClock },
  { id: "L-1405-2469", title: "دعوت‌نامه کمیته مدیریت بیمارستان", sender: "دبیرخانه مرکزی", type: "نامه وارده", due: "فردا، ۱۰:۰۰", tone: "teal", icon: Inbox }
];

export default function DashboardPage() {
  const { selectedCenter } = useAppData();
  return (
    <div className="page-stack">
      <div className="welcome-row">
        <div>
          <div className="welcome-date"><CalendarCheck2 size={15} /><ClientToday /></div>
          <h1>روز بخیر، دکتر صادقی <span className="wave">✦</span></h1>
          <p>نمای کلی عملیات و کارهای نیازمند اقدام در <strong>{selectedCenter?.name ?? "محدوده سازمانی"}</strong></p>
        </div>
        <div className="welcome-actions">
          <Link href="/leave" className="button button-secondary"><CalendarClock size={17} /> ثبت درخواست</Link>
          <Link href="/letters" className="button button-primary"><FilePlus2 size={17} /> نامه جدید</Link>
        </div>
      </div>

      <div className="metrics-grid metrics-grid-four">
        <MetricCard label="نامه‌های باز" value="۲۴" change="۱۲٪+" detail="نسبت به ماه گذشته" icon={<Inbox size={19} />} tone="blue" />
        <MetricCard label="در انتظار اقدام شما" value="۷" detail="۳ مورد با مهلت امروز" icon={<FileClock size={19} />} tone="amber" />
        <MetricCard label="درخواست‌های مرخصی" value="۴" detail="۲ مورد نیازمند بررسی" icon={<CalendarClock size={19} />} tone="violet" />
        <MetricCard label="نیروی فعال امروز" value="۸۶٪" change="۲.۴٪+" detail="از ۱٬۲۴۸ نفر برنامه‌ریزی‌شده" icon={<UsersRound size={19} />} tone="teal" />
      </div>

      <div className="dashboard-grid-main">
        <Surface className="chart-surface">
          <SurfaceHeading title="جریان مکاتبات" subtitle="روند نامه‌های وارده و صادره در شش ماه اخیر" action={<button className="inline-select">شش ماه اخیر <ArrowLeft size={14} /></button>} />
          <div className="chart-legend"><span><i className="legend-dot legend-incoming" />وارده</span><span><i className="legend-dot legend-outgoing" />صادره</span></div>
          <div className="chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={correspondenceData} margin={{ top: 12, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomingFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1eaa91" stopOpacity={0.2} /><stop offset="95%" stopColor="#1eaa91" stopOpacity={0} /></linearGradient>
                  <linearGradient id="outgoingFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7392d6" stopOpacity={0.16} /><stop offset="95%" stopColor="#7392d6" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#edf1f4" strokeDasharray="4 4" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8b97a3", fontSize: 11, fontFamily: "Vazirmatn" }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#a0aab4", fontSize: 10, fontFamily: "Vazirmatn" }} />
                <Tooltip contentStyle={{ border: "1px solid #e8edf0", borderRadius: 12, fontFamily: "Vazirmatn", direction: "rtl", boxShadow: "0 8px 24px #162a3a12" }} labelStyle={{ color: "#213747", fontWeight: 700 }} />
                <Area type="monotone" dataKey="incoming" name="وارده" stroke="#16a58e" strokeWidth={2.5} fill="url(#incomingFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
                <Area type="monotone" dataKey="outgoing" name="صادره" stroke="#7189c7" strokeWidth={2.3} fill="url(#outgoingFill)" activeDot={{ r: 5, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-footnote"><span className="chart-footnote-icon"><Sparkles size={14} /></span>میانگین زمان پاسخ‌گویی این ماه <strong>۱.۸ روز</strong> بوده است.</div>
        </Surface>

        <Surface className="action-surface">
          <SurfaceHeading title="میان‌برها" subtitle="کارهای پرتکرار روزانه" />
          <div className="shortcut-list">
            <Link href="/letters" className="shortcut-item"><span className="shortcut-icon shortcut-teal"><FilePlus2 size={18} /></span><span><strong>ایجاد نامه</strong><small>با قالب سربرگ مرکز</small></span><ArrowLeft size={16} /></Link>
            <Link href="/leave" className="shortcut-item"><span className="shortcut-icon shortcut-violet"><CalendarClock size={18} /></span><span><strong>ثبت مرخصی</strong><small>برای خود یا نیروی زیرمجموعه</small></span><ArrowLeft size={16} /></Link>
            <Link href="/workflows" className="shortcut-item"><span className="shortcut-icon shortcut-blue"><GitBranchIcon /></span><span><strong>تعریف گردش کار</strong><small>تنظیم مراحل و شروط</small></span><ArrowLeft size={16} /></Link>
          </div>
          <div className="shortcut-footer"><span className="pulse-dot" />۳ فرایند امروز به‌موقع تکمیل شده‌اند <Check size={14} /></div>
        </Surface>
      </div>

      <div className="dashboard-grid-bottom">
        <Surface className="task-surface">
          <SurfaceHeading title="نیازمند اقدام شما" subtitle="کارهای باز در کارتابل این محدوده" action={<Link className="text-link" href="/workflows">مشاهده کارتابل <ArrowLeft size={14} /></Link>} />
          <div className="table-scroll">
            <table className="data-table task-table">
              <thead><tr><th>موضوع</th><th>فرستنده</th><th>نوع</th><th>مهلت</th><th aria-label="جزئیات" /></tr></thead>
              <tbody>
                {tasks.map((task) => {
                  const Icon = task.icon;
                  return <tr key={task.id}>
                    <td><div className="table-main"><span className={`table-icon table-icon-${task.tone}`}><Icon size={16} /></span><span><strong>{task.title}</strong><small>{task.id}</small></span></div></td>
                    <td>{task.sender}</td>
                    <td><span className={`subtle-tag tag-${task.tone}`}>{task.type}</span></td>
                    <td><span className="deadline-text"><Clock3 size={13} />{task.due}</span></td>
                    <td><button className="icon-button small-icon" aria-label={`اقدام روی ${task.id}`}><MoreHorizontal size={17} /></button></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </Surface>

        <Surface className="overview-surface">
          <SurfaceHeading title="نمای کلی امروز" subtitle="وضعیت عملیاتی مرکز" />
          <div className="overview-row"><span className="overview-icon overview-green"><UsersRound size={17} /></span><div><strong>نیروی حاضر</strong><small>از ۱٬۲۴۸ نفر</small></div><b>۱٬۰۷۲</b></div>
          <div className="overview-progress"><span style={{ width: "86%" }} /></div>
          <div className="overview-row"><span className="overview-icon overview-blue"><Inbox size={17} /></span><div><strong>نامه‌های ثبت‌شده</strong><small>تا این لحظه</small></div><b>۳۸</b></div>
          <div className="overview-row"><span className="overview-icon overview-amber"><CalendarClock size={17} /></span><div><strong>درخواست مرخصی امروز</strong><small>۲ مورد در انتظار تأیید</small></div><b>۹</b></div>
          <div className="overview-note"><span><Sparkles size={14} /></span><p>حجم نامه‌ها نسبت به هفته گذشته <strong>۸٪ کمتر</strong> است.</p><ArrowUpLeft size={15} /></div>
        </Surface>
      </div>

      <div className="dashboard-bottom-note"><span><ShieldCheckMini /></span><p>اطلاعات این صفحه داده نمایشی است. اتصال به احراز هویت، پایگاه داده و دستگاه‌ها در مراحل بعدی توسعه انجام می‌شود.</p><Button variant="ghost" size="small" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>بالای صفحه</Button></div>
    </div>
  );
}

function GitBranchIcon() {
  return <GitBranchIconInner />;
}

function GitBranchIconInner() {
  return <span className="branch-glyph">⌘</span>;
}

function ShieldCheckMini() {
  return <span className="shield-mini"><Check size={13} /></span>;
}
