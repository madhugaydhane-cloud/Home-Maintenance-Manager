import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl tracking-tight text-[var(--ink)] sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-[var(--muted)]">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Button({
  className,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:opacity-50",
        variant === "primary" &&
          "bg-[var(--teal)] text-white shadow-sm hover:bg-[var(--teal-deep)]",
        variant === "secondary" &&
          "bg-white text-[var(--ink)] ring-1 ring-[var(--line)] hover:bg-[var(--mist)]",
        variant === "ghost" && "text-[var(--muted)] hover:bg-white/70 hover:text-[var(--ink)]",
        variant === "danger" && "bg-rose-600 text-white hover:bg-rose-700",
        className,
      )}
      {...props}
    />
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 focus:border-[var(--teal)] focus:ring-2 focus:ring-[var(--teal)]/20",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition placeholder:text-stone-400 focus:border-[var(--teal)] focus:ring-2 focus:ring-[var(--teal)]/20",
        className,
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--teal)] focus:ring-2 focus:ring-[var(--teal)]/20",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("mb-1.5 block text-sm font-medium text-[var(--ink)]", className)}
      {...props}
    />
  );
}

export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
      {hint ? <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p> : null}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "danger" | "warning" | "success" | "info" | "neutral";
  className?: string;
}) {
  const tones = {
    danger: "bg-rose-100 text-rose-800 ring-rose-200",
    warning: "bg-amber-100 text-amber-900 ring-amber-200",
    success: "bg-emerald-100 text-emerald-800 ring-emerald-200",
    info: "bg-sky-100 text-sky-800 ring-sky-200",
    neutral: "bg-stone-100 text-stone-700 ring-stone-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Panel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl bg-white/75 p-5 shadow-[0_12px_40px_rgba(26,31,74,0.06)] ring-1 ring-[var(--line)] backdrop-blur-md",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start rounded-2xl border border-dashed border-[var(--line)] bg-white/50 px-6 py-10">
      <h3 className="font-display text-xl text-[var(--ink)]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[var(--muted)]">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "danger" | "warning" | "success" | "info" | "neutral";
}) {
  const accent = {
    danger: "border-l-rose-500",
    warning: "border-l-amber-500",
    success: "border-l-emerald-500",
    info: "border-l-sky-500",
    neutral: "border-l-[var(--teal)]",
  };
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--line)] bg-white/80 p-4 border-l-4",
        accent[tone],
      )}
    >
      <p className="text-sm text-[var(--muted)]">{label}</p>
      <p className="mt-2 font-display text-3xl text-[var(--ink)]">{value}</p>
      {hint ? <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p> : null}
    </div>
  );
}
