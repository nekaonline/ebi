"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { BellRing, Check, ChevronLeft, FileSignature, KeyRound, LockKeyhole, Network, ShieldCheck } from "lucide-react";
import { useAppData } from "@/components/app-providers";
import { Button, PageHeading, StatusPill, Surface, SurfaceHeading } from "@/components/ui";

const tabs = ["عمومی", "دسترسی و نقش‌ها", "اعلان‌ها", "نامه و امضا"];

export default function SettingsPage() {
  const { selectedCenter, unitTypes, roles, notify } = useAppData();
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [digestEnabled, setDigestEnabled] = useState(true);
  const [deadlineAlerts, setDeadlineAlerts] = useState(true);

  return (
    <div className="page-stack">
      <PageHeading eyebrow="پیکربندی سازمانی" title="تنظیمات سامانه" description={`سیاست‌ها و پیکربندی‌های قابل تعریف برای ${selectedCenter?.name ?? "محدوده سازمانی"}.`} action={<Button variant="secondary" onClick={() => notify("تنظیمات این نسخه فقط نمایشی است و در سرور ذخیره نمی‌شود.", "info")}><Check size={16} /> ذخیره تغییرات</Button>} />

      <div className="settings-tabs" role="tablist" aria-label="دسته‌بندی تنظیمات">{tabs.map((tab) => <button key={tab} className={activeTab === tab ? "settings-tab-active" : ""} role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div>

      {activeTab === "عمومی" && <div className="settings-content-grid">
        <Surface className="settings-main-panel">
          <SurfaceHeading title="پیکربندی سازمان" subtitle="واحدهای سازمانی پویا و قابل افزودن هستند." />
          <div className="settings-org-summary"><span className="settings-org-icon"><Network size={19} /></span><div><strong>مدل سازمانی سلسله‌مراتبی</strong><small>دانشگاه ← ستاد/معاونت ← مرکز ← بخش و واحد</small></div><StatusPill status="قابل پیکربندی" tone="teal" /></div>
          <div className="settings-number-grid"><div><small>نوع واحد تعریف‌شده</small><strong>{unitTypes.length}</strong><span>نوع سازمانی</span></div><div><small>تعریف نقش</small><strong>{roles.length}</strong><span>نقش نمونه</span></div><div><small>محدوده انتخابی</small><strong>{selectedCenter?.name ?? "—"}</strong><span>پیش‌فرض نمونه: بوعلی‌سینا ساری</span></div></div>
          <div className="settings-action-row"><div><strong>مدیریت ساختار و نقش‌ها</strong><small>افزودن ستاد، معاونت، بیمارستان، مرکز بهداشت، بخش یا نوع سفارشی</small></div><Link href="/organization" className="button button-secondary button-small">مدیریت ساختار <ChevronLeft size={15} /></Link></div>
          <div className="settings-action-row"><div><strong>گردش‌های قابل تعریف</strong><small>تنظیم مسئول، شرط، مهلت و مسیر ارجاع برای هر نوع فرایند</small></div><Link href="/workflows" className="button button-secondary button-small">مدیریت گردش‌ها <ChevronLeft size={15} /></Link></div>
        </Surface>

        <Surface className="settings-security-panel">
          <SurfaceHeading title="وضعیت پایه امنیت" subtitle="این‌ها هدف طراحی‌اند، نه اتصال عملیاتی فعلی" />
          <div className="security-setting-list">
            <SecuritySetting icon={<KeyRound size={17} />} title="ورود یکپارچه دانشگاه (OIDC)" detail="اتصال به IdP رسمی در فاز احراز هویت" status="در انتظار اتصال" tone="amber" />
            <SecuritySetting icon={<LockKeyhole size={17} />} title="احراز هویت چندمرحله‌ای" detail="سیاست MFA پس از هماهنگی IT" status="نیازمند تصمیم" tone="gray" />
            <SecuritySetting icon={<ShieldCheck size={17} />} title="محدودسازی دسترسی سازمانی" detail="Role + scope + رابطه سازمانی" status="اصل معماری" tone="teal" />
            <SecuritySetting icon={<FileSignature size={17} />} title="حسابرسی رخدادهای حساس" detail="Actor / Subject / عملیات / زمان" status="در طراحی" tone="blue" />
          </div>
          <div className="settings-warning"><ShieldCheck size={15} /><span>نمونه نمایشی فاقد ورود واقعی و ذخیره‌سازی داده است. این نشانگرها گواه کنترل امنیتی اجراشده نیستند.</span></div>
        </Surface>
      </div>}

      {activeTab === "دسترسی و نقش‌ها" && <Surface className="settings-full-panel">
        <SurfaceHeading title="نقش و محدوده دسترسی" subtitle="تعریف نقش از چارت سازمانی جدا است و باید به واحد/محدوده تخصیص یابد." action={<Link href="/organization" className="text-link">رفتن به ساختار <ChevronLeft size={14} /></Link>} />
        <div className="settings-role-cards">{roles.map((role) => <div className="settings-role-card" key={role.id}><span className="role-icon"><ShieldCheck size={16} /></span><div><strong>{role.name}</strong><small>{role.description}</small></div><span className="role-scope-label">{role.scopeUnitId ? "نقش محدوده‌ای" : "نقش عمومی نمونه"}</span></div>)}</div>
        <div className="settings-warning"><LockKeyhole size={15} /><span>در نسخه عملیاتی، نقش‌ها فقط در API اعمال می‌شوند؛ انتخابگر رابط کاربری به‌تنهایی کنترل دسترسی نیست.</span></div>
      </Surface>}

      {activeTab === "اعلان‌ها" && <Surface className="settings-full-panel">
        <SurfaceHeading title="سیاست اعلان‌ها" subtitle="اطلاع‌رسانی بدون افشای محتوای محرمانه در پیامک یا کانال بیرونی" />
        <ToggleRow title="یادآوری مهلت گردش کار" detail="اعلان به مسئول جاری پیش از پایان مهلت" checked={deadlineAlerts} onChange={setDeadlineAlerts} />
        <ToggleRow title="خلاصه روزانه کارتابل" detail="خلاصه وضعیت در ساعت تعیین‌شده؛ ارسال واقعی در نسخه دمو غیرفعال است" checked={digestEnabled} onChange={setDigestEnabled} />
        <div className="settings-form-row"><div><strong>کانال‌های ارتباطی</strong><small>درگاه پیامک، ایمیل و اعلان درون‌سامانه‌ای</small></div><StatusPill status="ارائه‌دهنده تعیین نشده" tone="amber" /></div>
        <div className="settings-warning"><BellRing size={15} /><span>ارسال پیامک/ایمیل واقعی تا انتخاب ارائه‌دهنده، ثبت اسرار در Secret Manager و بازبینی امنیتی فعال نمی‌شود.</span></div>
      </Surface>}

      {activeTab === "نامه و امضا" && <div className="settings-content-grid">
        <Surface className="settings-main-panel">
          <SurfaceHeading title="قالب و شماره‌گذاری نامه" subtitle="قالب سربرگ بر اساس محدوده مرکز انتخاب می‌شود" />
          <div className="settings-template-row"><span className="template-settings-mark">ب</span><div><strong>سربرگ پیش‌فرض بوعلی‌سینا ساری</strong><small>قابل تغییر برای هر بیمارستان و واحد صادرکننده</small></div><StatusPill status="نمونه نمایشی" tone="blue" /></div>
          <div className="settings-action-row"><div><strong>قالب‌های نامه</strong><small>سربرگ، فونت، حاشیه صفحه و بلوک امضا</small></div><Link href="/letters" className="button button-secondary button-small">مشاهده قالب‌ها <ChevronLeft size={15} /></Link></div>
          <div className="settings-action-row"><div><strong>روش امضا</strong><small>تأیید سامانه‌ای از امضای دیجیتال گواهی‌محور تفکیک شود</small></div><span className="subtle-tag tag-amber">نیازمند تأیید حقوقی</span></div>
        </Surface>
        <Surface className="settings-security-panel">
          <SurfaceHeading title="قواعد نهایی‌سازی" subtitle="اصول پیشنهادی برای اسناد رسمی" />
          <div className="policy-check"><Check size={15} /><span>پیش‌نویس از نسخه نهایی جداست</span></div>
          <div className="policy-check"><Check size={15} /><span>پس از نهایی‌شدن، اصلاح با نسخه جدید ثبت می‌شود</span></div>
          <div className="policy-check"><Check size={15} /><span>Hash فایل و نسخه قالب/فونت ذخیره می‌شود</span></div>
          <div className="policy-check"><Check size={15} /><span>اعتبار حقوقی امضا باید توسط مرجع دانشگاه بررسی شود</span></div>
          <div className="settings-warning"><FileSignature size={15} /><span>تصویر امضا یا OTP به‌تنهایی امضای دیجیتال معتبر محسوب نمی‌شود.</span></div>
        </Surface>
      </div>}
    </div>
  );
}

function SecuritySetting({ icon, title, detail, status, tone }: { icon: ReactNode; title: string; detail: string; status: string; tone: "teal" | "amber" | "gray" | "blue" }) {
  return <div className="security-setting-row"><span className={`security-setting-icon security-tone-${tone}`}>{icon}</span><div><strong>{title}</strong><small>{detail}</small></div><StatusPill status={status} tone={tone} /></div>;
}

function ToggleRow({ title, detail, checked, onChange }: { title: string; detail: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <div className="settings-toggle-row"><div><strong>{title}</strong><small>{detail}</small></div><button type="button" className={`toggle-switch ${checked ? "toggle-on" : ""}`} aria-pressed={checked} onClick={() => onChange(!checked)}><span /></button></div>;
}
