import type { ReactNode } from "react";
import { initialsFor } from "@/lib/format";
import type { Signal } from "@/lib/types";

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/* ---------------------------------------------------------------- */

export function Glass({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "aside" | "article" | "header";
}) {
  return (
    <Tag
      className={cx(
        "rounded-2xl border border-white/10 bg-white/[0.055] backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.35)]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-[#7aa7ff] to-[#9a6bff] text-sm font-bold text-[#0a1020] shadow-[0_0_24px_rgba(122,167,255,0.45)]">
        1
      </span>
      {!compact && (
        <span className="text-[15px] font-semibold tracking-tight text-white">Day One</span>
      )}
    </span>
  );
}

type ButtonVariant = "primary" | "ghost" | "subtle" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  const sizes: Record<ButtonSize, string> = {
    sm: "h-8 px-3 text-[13px] rounded-lg",
    md: "h-10 px-4 text-sm rounded-xl",
    lg: "h-12 px-5 text-[15px] rounded-2xl",
  };
  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-[#7aa7ff] text-[#071021] font-semibold hover:bg-[#93b8ff] shadow-[0_8px_28px_rgba(122,167,255,0.32)]",
    ghost: "border border-white/12 text-white/90 hover:bg-white/[0.07]",
    subtle: "bg-white/[0.07] text-white/90 hover:bg-white/[0.12]",
    danger: "bg-[#ff8a8a]/15 text-[#ffb3b3] border border-[#ff8a8a]/30 hover:bg-[#ff8a8a]/25",
  };
  return (
    <button
      type={type}
      {...rest}
      className={cx(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-45",
        sizes[size],
        variants[variant],
        className,
      )}
    >
      {children}
    </button>
  );
}

type BadgeTone = "neutral" | "accent" | "good" | "warn" | "bad";

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  const tones: Record<BadgeTone, string> = {
    neutral: "bg-white/[0.07] text-white/75 border-white/10",
    accent: "bg-[#7aa7ff]/15 text-[#a9c4ff] border-[#7aa7ff]/25",
    good: "bg-[#5fe3a1]/12 text-[#8bf0c0] border-[#5fe3a1]/25",
    warn: "bg-[#ffc86b]/12 text-[#ffd48f] border-[#ffc86b]/25",
    bad: "bg-[#ff8a8a]/12 text-[#ffb3b3] border-[#ff8a8a]/25",
  };
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export const SIGNAL_COPY: Record<Signal, { label: string; tone: BadgeTone }> = {
  strong: { label: "Strong", tone: "good" },
  sound: { label: "Sound", tone: "accent" },
  weak: { label: "Weak", tone: "warn" },
  risky: { label: "Risky", tone: "bad" },
};

export function SignalBadge({ signal }: { signal: Signal }) {
  const c = SIGNAL_COPY[signal];
  return <Badge tone={c.tone}>{c.label}</Badge>;
}

export function Avatar({
  name,
  tint,
  size = 32,
}: {
  name: string;
  tint?: string;
  size?: number;
}) {
  const background = tint || "linear-gradient(135deg,#5b8cff,#9a6bff)";
  return (
    <span
      aria-hidden
      className="inline-grid shrink-0 place-items-center rounded-full font-semibold text-white/95"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(10, Math.round(size * 0.36)),
        background,
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.18)",
      }}
    >
      {initialsFor(name)}
    </span>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cx(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white/80",
        className,
      )}
      aria-hidden
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-xl bg-white/[0.06]", className)} />;
}

export function EmptyState({
  title,
  hint,
  className,
}: {
  title: string;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cx("flex h-full min-h-32 flex-col items-center justify-center gap-1.5 p-6 text-center", className)}>
      <p className="text-sm text-white/60">{title}</p>
      {hint && <p className="max-w-xs text-xs text-white/35">{hint}</p>}
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
  className,
}: {
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "flex items-center justify-between gap-3 rounded-xl border border-[#ff8a8a]/25 bg-[#ff8a8a]/10 px-3.5 py-2.5 text-[13px] text-[#ffd0d0]",
        className,
      )}
      role="alert"
    >
      <span>{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-white/85 hover:bg-white/10"
        >
          Retry
        </button>
      )}
    </div>
  );
}
