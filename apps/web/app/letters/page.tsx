"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { JSONContent } from "@tiptap/core";
import { ArrowDownToLine, ArrowLeft, ArrowUpRight, FilePlus2, FileSignature, FileText, LayoutTemplate, Search, Send, ShieldCheck, Sparkles, X } from "lucide-react";
import { LetterEditor, RichTextPreview } from "@/components/letter-editor";
import { useAppData } from "@/components/app-providers";
import { Button, FormField, MetricCard, Modal, PageHeading, SelectField, StatusPill, Surface, SurfaceHeading, TextField } from "@/components/ui";
import { faNumber } from "@/lib/format";

type LetterTemplate = { id: string; name: string; center: string; type: string; accent: string; soft: string; mark: string };
type Letter = { id: string; subject: string; recipient: string; sender: string; type: string; status: string; date: string; templateId: string; body?: JSONContent | null; };

const templates: LetterTemplate[] = [
  { id: "buali", name: "نمونه سربرگ بوعلی‌سینا", center: "بیمارستان بوعلی‌سینا ساری", type: "نمونه · A4", accent: "#136f70", soft: "#e9f5f3", mark: "ب" },
  { id: "university", name: "نمونه سربرگ ستاد دانشگاه", center: "دانشگاه علوم پزشکی مازندران", type: "نمونه · A4", accent: "#283c65", soft: "#edf1f8", mark: "د" },
  { id: "imam", name: "نمونه سربرگ بیمارستان امام خمینی", center: "بیمارستان امام خمینی (ره) ساری", type: "نمونه · A4", accent: "#537c61", soft: "#eef4ef", mark: "ا" },
  { id: "razi", name: "نمونه سربرگ بیمارستان رازی", center: "بیمارستان رازی قائم‌شهر", type: "نمونه · A4", accent: "#a26838", soft: "#faf2e9", mark: "ر" },
  { id: "health", name: "نمونه سربرگ شبکه بهداشت", center: "شبکه بهداشت و درمان شهرستان ساری", type: "نمونه · A4", accent: "#4c7b9b", soft: "#edf5f8", mark: "ش" }
];

const initialLetters: Letter[] = [
  { id: "L-1405-2481", subject: "درخواست تأمین تجهیزات بخش اورژانس", recipient: "معاونت درمان دانشگاه", sender: "دکتر مهرداد صادقی", type: "صادره", status: "در انتظار امضا", date: "۲۴ آذر ۱۴۰۵", templateId: "buali" },
  { id: "L-1405-2469", subject: "دعوت‌نامه کمیته مدیریت بیمارستان", recipient: "مدیران و رؤسای واحدها", sender: "دبیرخانه مرکزی", type: "وارده", status: "ارجاع‌شده", date: "۲۴ آذر ۱۴۰۵", templateId: "university" },
  { id: "L-1405-2410", subject: "ابلاغ مسئولیت سرپرستار شیفت شب", recipient: "مریم رحیمی", sender: "ریاست بیمارستان", type: "داخلی", status: "نهایی‌شده", date: "۲۳ آذر ۱۴۰۵", templateId: "buali" },
  { id: "L-1405-2388", subject: "پاسخ به درخواست تخصیص اعتبار", recipient: "معاونت توسعه", sender: "مدیریت مالی بیمارستان", type: "صادره", status: "در حال بررسی", date: "۲۲ آذر ۱۴۰۵", templateId: "buali" },
  { id: "L-1405-2352", subject: "گزارش عملکرد ماهانه واحد داخلی", recipient: "ریاست بیمارستان", sender: "بخش داخلی", type: "داخلی", status: "نهایی‌شده", date: "۲۰ آذر ۱۴۰۵", templateId: "buali" }
];

export default function LettersPage() {
  const { selectedCenter, selectedCenterId, notify } = useAppData();
  const defaultTemplate = selectedCenterId === "hospital-buali" ? "buali" : templates.find((item) => item.center === selectedCenter?.name)?.id ?? "university";
  const [letters, setLetters] = useState(initialLetters);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("همه نامه‌ها");
  const [newOpen, setNewOpen] = useState(false);
  const [selectedLetter, setSelectedLetter] = useState<Letter | null>(null);
  const [templateId, setTemplateId] = useState(defaultTemplate);
  const [subject, setSubject] = useState("");
  const [recipient, setRecipient] = useState("");
  const [letterType, setLetterType] = useState("صادره");
  const [content, setContent] = useState<JSONContent | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);

  const visibleLetters = useMemo(() => letters.filter((letter) => {
    const matches = !query.trim() || `${letter.id} ${letter.subject} ${letter.recipient} ${letter.sender}`.toLowerCase().includes(query.trim().toLowerCase());
    const matchesFilter = filter === "همه نامه‌ها" || letter.type === filter;
    return matches && matchesFilter;
  }), [letters, query, filter]);

  const activeTemplate = templates.find((template) => template.id === templateId) ?? templates[0];

  const openNewLetter = (selectedTemplate = defaultTemplate) => {
    setTemplateId(selectedTemplate);
    setSubject("");
    setRecipient("");
    setLetterType("صادره");
    setContent(null);
    setNewOpen(true);
  };

  const createLetter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!subject.trim() || !recipient.trim()) return;
    const newLetter: Letter = {
      id: `پیش‌نویس-${String(letters.length + 1).padStart(3, "0")}`,
      subject: subject.trim(),
      recipient: recipient.trim(),
      sender: "دکتر مهرداد صادقی",
      type: letterType,
      status: "پیش‌نویس",
      date: "امروز",
      templateId,
      body: content
    };
    setLetters((current) => [newLetter, ...current]);
    setNewOpen(false);
    setSubject("");
    setRecipient("");
    setLetterType("صادره");
    setContent(null);
    notify("پیش‌نویس نامه در حافظه نمایشی همین نشست ایجاد شد.", "success");
  };

  return (
    <div className="page-stack">
      <PageHeading eyebrow="مکاتبات اداری" title="نامه‌نگاری" description={`مرور داده‌های مصنوعی مکاتبات و ساخت پیش‌نویس نمایشی برای ${selectedCenter?.name ?? "مرکز انتخاب‌شده"}.`} action={<><Button variant="secondary" onClick={() => setShowTemplates((value) => !value)}><LayoutTemplate size={16} /> قالب‌ها</Button><Button onClick={() => openNewLetter()}><FilePlus2 size={17} /> نامه جدید</Button></>} />

      <div className="metrics-grid metrics-grid-four">
        <MetricCard label="کل مکاتبات این ماه" value="۲۸۶" change="۸٪+" detail="وارده و صادره" icon={<FileText size={19} />} tone="blue" />
        <MetricCard label="نامه‌های وارده" value="۱۱۴" detail="۲۱ مورد جدید" icon={<ArrowDownToLine size={19} />} tone="teal" />
        <MetricCard label="نامه‌های صادره" value="۹۲" detail="۱۶ مورد در انتظار امضا" icon={<ArrowUpRight size={19} />} tone="violet" />
        <MetricCard label="میانگین پاسخ‌گویی" value="۱.۸ روز" detail="هدف: حداکثر ۳ روز کاری" icon={<FileSignature size={19} />} tone="amber" />
      </div>

      {showTemplates && <Surface className="templates-strip-surface">
        <SurfaceHeading title="قالب‌های نمونه نامه" subtitle="پیش‌نمایش پیش‌فرض، نمونه ساختگی بوعلی‌سینا ساری است؛ سربرگ رسمی تأیید نشده." action={<button className="icon-button small-icon" onClick={() => setShowTemplates(false)} aria-label="بستن"><X size={16} /></button>} />
        <div className="templates-grid">
          {templates.map((template) => <button className={`template-mini ${template.id === defaultTemplate ? "template-mini-default" : ""}`} key={template.id} onClick={() => openNewLetter(template.id)}>
            <div className="template-mini-paper" style={{ borderTopColor: template.accent }}><span className="template-mini-mark" style={{ color: template.accent, background: template.soft }}>{template.mark}</span><span><b>{template.center}</b><small>اداره / واحد سازمانی</small></span><i style={{ background: template.accent }} /></div>
            <div className="template-mini-caption"><span>{template.name}</span>{template.id === defaultTemplate && <StatusPill status="پیش‌فرض" tone="teal" />}</div>
          </button>)}
        </div>
      </Surface>}

      <Surface className="letters-surface">
        <SurfaceHeading title="فهرست مکاتبات" subtitle="جستجو، فیلتر و پیگیری وضعیت نامه‌ها" action={<span className="surface-count"><FileText size={15} />{faNumber(visibleLetters.length)} نامه</span>} />
        <div className="table-toolbar">
          <div className="table-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="جستجو با شماره، موضوع یا گیرنده" aria-label="جستجوی نامه‌ها" />{query && <button onClick={() => setQuery("")} aria-label="پاک کردن"><X size={14} /></button>}</div>
          <div className="filter-tabs" role="tablist" aria-label="فیلتر نوع نامه">{["همه نامه‌ها", "وارده", "صادره", "داخلی"].map((item) => <button key={item} className={filter === item ? "filter-tab-active" : ""} onClick={() => setFilter(item)} role="tab" aria-selected={filter === item}>{item}</button>)}</div>
        </div>
        <div className="table-scroll">
          <table className="data-table letters-table">
            <thead><tr><th>شماره / موضوع</th><th>فرستنده</th><th>گیرنده</th><th>نوع</th><th>وضعیت گردش</th><th>تاریخ</th><th /></tr></thead>
            <tbody>{visibleLetters.map((letter) => {
              const template = templates.find((item) => item.id === letter.templateId) ?? templates[0];
              return <tr key={letter.id} onClick={() => setSelectedLetter(letter)} className="clickable-row">
                <td><div className="table-main"><span className="table-icon table-icon-teal"><FileText size={16} /></span><span><strong>{letter.subject}</strong><small>{letter.id} · {template.name}</small></span></div></td>
                <td>{letter.sender}</td><td>{letter.recipient}</td>
                <td><span className={`subtle-tag ${letter.type === "وارده" ? "tag-blue" : letter.type === "صادره" ? "tag-teal" : "tag-violet"}`}>{letter.type}</span></td>
                <td><StatusPill status={letter.status} /></td><td>{letter.date}</td>
                <td><button className="icon-button small-icon" aria-label="جزئیات نامه" onClick={(event) => { event.stopPropagation(); setSelectedLetter(letter); }}><ArrowLeft size={16} /></button></td>
              </tr>;
            })}</tbody>
          </table>
          {!visibleLetters.length && <div className="empty-state"><Search size={24} /><strong>نامه‌ای پیدا نشد</strong><span>عبارت جستجو یا نوع نامه را تغییر دهید.</span></div>}
        </div>
        <div className="table-bottomline"><span>نمایش {faNumber(visibleLetters.length)} نامه از {faNumber(letters.length)} مورد</span><span>شماره‌گذاری نهایی فقط طبق سیاست دبیرخانه انجام می‌شود.</span></div>
      </Surface>

      <div className="letters-security-note"><span><ShieldCheck size={16} /></span><p>پیش‌نویس قابل ویرایش، نسخه نهایی PDF و رویدادهای امضا در معماری نهایی جدا ذخیره می‌شوند. در این نمونه هیچ فایل یا امضای واقعی ثبت نمی‌شود.</p></div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="ایجاد نامه جدید" description={`سربرگ انتخاب‌شده: ${activeTemplate.center}`} size="wide">
        <form onSubmit={createLetter} className="letter-composer-layout">
          <div className="letter-form-column">
            <div className="form-grid">
              <FormField label="نوع نامه" required><SelectField value={letterType} onChange={(event) => setLetterType(event.target.value)}><option>صادره</option><option>داخلی</option><option>وارده</option></SelectField></FormField>
              <FormField label="قالب سربرگ" required><SelectField value={templateId} onChange={(event) => setTemplateId(event.target.value)}>{templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}</SelectField></FormField>
              <FormField label="موضوع نامه" required><TextField autoFocus value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="موضوع را دقیق و کوتاه بنویسید" required /></FormField>
              <FormField label="گیرنده" required><TextField value={recipient} onChange={(event) => setRecipient(event.target.value)} placeholder="نام شخص، واحد یا مرکز" required /></FormField>
              <div className="form-field form-full">
                <span className="form-label">متن نامه</span>
                <LetterEditor onChange={setContent} />
                <span className="form-hint">این ویرایشگر فقط برای نمونه نمایشی است؛ قالب رسمی یا شماره‌گذاری معتبر نیست.</span>
              </div>
            </div>
            <div className="composer-footer"><span><ShieldCheck size={14} />پیش‌نویس · بدون شماره قطعی</span><div><Button variant="secondary" type="button" onClick={() => setNewOpen(false)}>انصراف</Button><Button type="submit"><FilePlus2 size={16} /> ذخیره پیش‌نویس</Button></div></div>
          </div>
          <div className="letter-preview-column">
            <div className="preview-label"><Sparkles size={14} />پیش‌نمایش سربرگ</div>
            <div className="letter-paper-preview" style={{ borderTopColor: activeTemplate.accent }}>
              <div className="letter-paper-head"><span className="letter-emblem" style={{ color: activeTemplate.accent, background: activeTemplate.soft }}>{activeTemplate.mark}</span><div><strong>{activeTemplate.center}</strong><small>معاونت / مدیریت / واحد سازمانی</small></div><span className="letter-paper-logo" style={{ borderColor: activeTemplate.accent, color: activeTemplate.accent }}>م‌ع</span></div>
              <div className="letter-paper-rule" style={{ background: activeTemplate.accent }} />
              <div className="letter-paper-meta"><span>شماره: پس از ثبت</span><span>تاریخ: امروز</span></div>
              <p>گیرنده: {recipient || "...................................."}</p>
              <p>موضوع: {subject || "...................................."}</p>
              <div className="letter-paper-body-preview">
                {content ? <RichTextPreview content={content} /> : <p className="letter-paper-placeholder">متن نامه پس از تایپ در این بخش نمایش داده می‌شود.</p>}
              </div>
              <div className="letter-paper-sign"><span>با احترام</span><strong>دکتر مهرداد صادقی</strong><small>رئیس بیمارستان</small></div>
              <div className="letter-paper-footer">ساری · دبیرخانه بیمارستان · نمونه نمایشی</div>
            </div>
            <div className="preview-footnote">این فقط پیش‌نمایش نمونه است؛ PDF واقعی ساخته نمی‌شود.</div>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(selectedLetter)} onClose={() => setSelectedLetter(null)} title="جزئیات نامه" description={selectedLetter?.id}>
        {selectedLetter && <div className="letter-detail">
          <div className="letter-detail-subject"><span className="table-icon table-icon-teal"><FileText size={17} /></span><div><strong>{selectedLetter.subject}</strong><small>{selectedLetter.date} · {selectedLetter.type}</small></div></div>
          <div className="letter-detail-grid"><div><small>فرستنده</small><strong>{selectedLetter.sender}</strong></div><div><small>گیرنده</small><strong>{selectedLetter.recipient}</strong></div><div><small>قالب</small><strong>{templates.find((item) => item.id === selectedLetter.templateId)?.name ?? "سربرگ پیش‌فرض"}</strong></div><div><small>وضعیت</small><StatusPill status={selectedLetter.status} /></div></div>
          <div className="letter-detail-body"><strong>متن ذخیره‌شده در دمو</strong>{selectedLetter.body?.content?.length ? <RichTextPreview content={selectedLetter.body} /> : <p>برای این نامه نمایشی، متنی ثبت نشده است.</p>}</div>
          <div className="timeline-list"><div><i /><span><strong>پیش‌نویس ایجاد شد</strong><small>{selectedLetter.date} · دبیرخانه مرکز</small></span></div><div><i /><span><strong>در کارتابل جاری</strong><small>تاریخچه گردش کامل در نسخه API ثبت می‌شود.</small></span></div></div>
          <div className="modal-actions"><Button variant="secondary" onClick={() => { setSelectedLetter(null); notify("نسخه PDF نمایشی آماده نیست؛ تولید سند در مرحله بعد پیاده‌سازی می‌شود.", "info"); }}><ArrowDownToLine size={15} /> دریافت PDF</Button><Button onClick={() => { setSelectedLetter(null); notify("عملیات ارجاع در دمو شبیه‌سازی شد.", "success"); }}><Send size={15} /> ارجاع</Button></div>
        </div>}
      </Modal>
    </div>
  );
}
