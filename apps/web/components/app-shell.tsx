"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Activity,
  Bell,
  Building2,
  CalendarDays,
  ChartColumnIncreasing,
  ChevronDown,
  CircleHelp,
  FileText,
  Fingerprint,
  GitBranch,
  HeartPulse,
  LayoutDashboard,
  Menu,
  Network,
  Search,
  Settings2,
  ShieldCheck,
  UsersRound,
  X
} from "lucide-react";
import { useAppData } from "@/components/app-providers";
import { pageLabels } from "@/lib/page-labels";
import { currentJalaliDate } from "@/lib/format";

const navigation = [
  {
    title: "محیط کار",
    items: [
      { href: "/", label: "میز کار", icon: LayoutDashboard },
      { href: "/organization", label: "ساختار سازمانی", icon: Network },
      { href: "/employees", label: "کارکنان", icon: UsersRound }
    ]
  },
  {
    title: "فرایندها",
    items: [
      { href: "/letters", label: "نامه‌نگاری", icon: FileText, count: "۱۲" },
      { href: "/workflows", label: "کارتابل و گردش کار", icon: GitBranch, count: "۷" },
      { href: "/leave", label: "درخواست مرخصی", icon: CalendarDays, count: "۴" },
      { href: "/attendance", label: "حضور و غیاب", icon: Fingerprint },
      { href: "/shifts", label: "تقویم شیفت", icon: Activity }
    ]
  },
  {
    title: "مدیریت",
    items: [
      { href: "/reports", label: "گزارش‌ها", icon: ChartColumnIncreasing },
      { href: "/settings", label: "تنظیمات", icon: Settings2 }
    ]
  }
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { selectableUnits, selectedCenterId, selectedCenter, setSelectedCenterId, notify } = useAppData();
  const activeLabel = pageLabels[pathname] ?? "میز کار";

  return (
    <div className="app-frame" dir="rtl">
      {mobileOpen && <button className="mobile-overlay" aria-label="بستن منو" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand-row">
          <div className="brand-mark"><HeartPulse size={22} strokeWidth={2.3} /></div>
          <div className="brand-copy">
            <strong>مانا</strong>
            <span>اتوماسیون دانشگاه</span>
          </div>
          <button className="icon-button sidebar-close" aria-label="بستن منو" onClick={() => setMobileOpen(false)}><X size={19} /></button>
        </div>

        <div className="sidebar-organization">
          <span className="organization-kicker">سامانه یکپارچه</span>
          <div className="organization-name"><Building2 size={15} /> دانشگاه علوم پزشکی مازندران</div>
        </div>

        <nav className="primary-nav" aria-label="ناوبری اصلی">
          {navigation.map((group) => (
            <div className="nav-group" key={group.title}>
              <span className="nav-group-title">{group.title}</span>
              {group.items.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    href={item.href}
                    key={item.href}
                    className={`nav-link ${active ? "nav-link-active" : ""}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon size={18} strokeWidth={active ? 2.2 : 1.8} />
                    <span>{item.label}</span>
                    {item.count && <small>{item.count}</small>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="security-card">
            <div className="security-card-icon"><ShieldCheck size={17} /></div>
            <div>
              <strong>دسترسی سازمانی</strong>
              <span>کنترل بر اساس واحد و نقش</span>
            </div>
          </div>
          <button className="help-link" onClick={() => notify("راهنمای سامانه در نسخه نمایشی فعال شده است.", "info")}>
            <CircleHelp size={17} /><span>راهنما و پشتیبانی</span>
          </button>
          <div className="sidebar-version">نسخه نمایشی ۰.۱.۰</div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-leading">
            <button className="icon-button mobile-menu-button" aria-label="باز کردن منو" onClick={() => setMobileOpen(true)}><Menu size={21} /></button>
            <div className="breadcrumb"><span>دانشگاه علوم پزشکی مازندران</span><i>/</i><strong>{activeLabel}</strong></div>
          </div>
          <div className="topbar-actions">
            <label className="center-select-wrap" aria-label="انتخاب محدوده سازمانی">
              <Building2 size={16} />
              <select value={selectedCenterId} onChange={(event) => setSelectedCenterId(event.target.value)}>
                {selectableUnits.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
              </select>
              <ChevronDown size={14} />
            </label>
            <div className="topbar-search">
              <Search size={16} />
              <input aria-label="جستجو" placeholder="جستجو در سامانه" onKeyDown={(event) => {
                if (event.key === "Enter" && event.currentTarget.value.trim()) {
                  notify("جستجوی سراسری پس از اتصال API فعال می‌شود.", "info");
                }
              }} />
              <kbd>⌘ K</kbd>
            </div>
            <div className="notification-wrap">
              <button className={`icon-button notification-button ${notificationsOpen ? "icon-button-active" : ""}`} aria-label="اعلان‌ها" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}>
                <Bell size={19} /><span className="notification-dot" />
              </button>
              {notificationsOpen && (
                <div className="notification-popover">
                  <div className="popover-heading"><strong>اعلان‌ها</strong><span>۳ مورد جدید</span></div>
                  <div className="notification-item"><span className="notification-icon teal"><FileText size={15} /></span><div><strong>نامه برای امضا آماده است</strong><small>درخواست تجهیزات بخش اورژانس · ۱۲ دقیقه پیش</small></div></div>
                  <div className="notification-item"><span className="notification-icon amber"><CalendarDays size={15} /></span><div><strong>درخواست مرخصی جدید</strong><small>علی ابراهیمی · ۴۵ دقیقه پیش</small></div></div>
                  <div className="notification-item"><span className="notification-icon blue"><Fingerprint size={15} /></span><div><strong>همگام‌سازی دستگاه کامل شد</strong><small>دستگاه ورودی اورژانس · ۱ ساعت پیش</small></div></div>
                  <button className="popover-footer" onClick={() => { setNotificationsOpen(false); notify("همه اعلان‌های نمایشی خوانده شدند.", "success"); }}>مشاهده همه اعلان‌ها</button>
                </div>
              )}
            </div>
            <div className="topbar-divider" />
            <button className="user-menu" onClick={() => notify("این حساب صرفاً برای نمایش نمونه است؛ ورود واقعی هنوز پیاده‌سازی نشده.", "info")}>
              <span className="user-avatar">م‌ر</span>
              <span className="user-meta"><strong>مدیر مرکز</strong><small>{selectedCenter?.name ?? "محدوده انتخاب‌شده"}</small></span>
              <ChevronDown size={15} />
            </button>
          </div>
        </header>

        <main className="page-content">
          <div className="demo-banner">
            <span className="demo-banner-icon"><ShieldCheck size={15} /></span>
            <span><strong>محیط نمایشی</strong> — داده‌ها ساختگی‌اند و در حافظه همین نشست نگهداری می‌شوند. اطلاعات واقعی وارد نکنید.</span>
            <span className="demo-banner-separator" />
            <span className="demo-banner-scope"><Building2 size={14} />{selectedCenter?.name ?? "محدوده سازمانی"}</span>
          </div>
          {children}
          <footer className="app-footer"><span>مانا · اتوماسیون اداری دانشگاه علوم پزشکی مازندران</span><span>نسخه نمایشی · معماری آماده توسعه</span></footer>
        </main>
      </div>
    </div>
  );
}

export function ClientToday() {
  const [date] = useState(() => currentJalaliDate());
  return <span>{date}</span>;
}
