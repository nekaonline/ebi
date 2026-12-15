"use client";

import { useEffect, type ButtonHTMLAttributes, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { X } from "lucide-react";

export function PageHeading({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="page-eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  );
}

export function Button({
  variant = "primary",
  size = "normal",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success";
  size?: "normal" | "small";
}) {
  return <button className={`button button-${variant} button-${size} ${className}`} {...props}>{children}</button>;
}

export function Surface({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <section className={`surface ${className}`} {...props}>{children}</section>;
}

export function SurfaceHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="surface-heading">
      <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      {action && <div className="surface-heading-action">{action}</div>}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  change,
  detail,
  icon,
  tone = "teal"
}: {
  label: string;
  value: string;
  change?: string;
  detail?: string;
  icon: ReactNode;
  tone?: "teal" | "blue" | "amber" | "violet" | "rose";
}) {
  return (
    <div className="metric-card surface">
      <div className="metric-topline">
        <span className={`metric-icon metric-${tone}`}>{icon}</span>
        {change && <span className="metric-change">{change}</span>}
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
      {detail && <div className="metric-detail">{detail}</div>}
    </div>
  );
}

export function StatusPill({ status, tone }: { status: string; tone?: "teal" | "blue" | "amber" | "rose" | "gray" | "violet" }) {
  const autoTone = tone ?? (/(تأیید|نهایی|فعال|تکمیل|امضا شد|به‌موقع)/.test(status)
    ? "teal"
    : /(در انتظار|بررسی|در حال|نزدیک|نیازمند)/.test(status)
      ? "amber"
      : /(رد|تاخیر|خطا|متوقف|غیرفعال)/.test(status)
        ? "rose"
        : "gray");
  return <span className={`status-pill status-${autoTone}`}><i />{status}</span>;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = "normal"
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: "normal" | "wide";
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("modal-open");
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header className="modal-header">
          <div><h2 id="modal-title">{title}</h2>{description && <p>{description}</p>}</div>
          <button className="icon-button modal-close" type="button" aria-label="بستن پنجره" onClick={onClose}><X size={19} /></button>
        </header>
        <div className="modal-body">{children}</div>
      </section>
    </div>
  );
}

export function FormField({ label, children, hint, required = false }: { label: string; children: ReactNode; hint?: string; required?: boolean }) {
  return (
    <label className="form-field">
      <span className="form-label">{label}{required && <b aria-hidden="true">*</b>}</span>
      {children}
      {hint && <small className="form-hint">{hint}</small>}
    </label>
  );
}

export function SelectField(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`input-control ${props.className ?? ""}`} />;
}

export function TextField(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`input-control ${props.className ?? ""}`} />;
}

export function TextAreaField(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`input-control input-textarea ${props.className ?? ""}`} />;
}

export function Divider() {
  return <div className="content-divider" />;
}
