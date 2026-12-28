import type { ReactNode } from "react";
import { initialsFor } from "@/lib/format";
import type { Signal } from "@/lib/types";

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export const SURFACE_SHADOW =
  "shadow-lift";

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
        "rounded-2xl border border-line bg-panel",
        SURFACE_SHADOW,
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
      <span className="relative grid h-7 w-7 place-items-center rounded-[9px] bg-ink text-[13px] font-bold text-panel">
        1
        <span
          aria-hidden
          className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-paper bg-accent"
        />
      </span>
      {!compact && (
        <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">Day One</span>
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
    lg: "h-11 px-5 text-[15px] rounded-xl",
  };
  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-ink text-panel font-semibold hover:bg-ink-soft shadow-card",
    ghost: "border border-line-strong bg-panel text-ink hover:bg-ink/[0.04]",
    subtle: "bg-ink/[0.055] text-ink hover:bg-ink/[0.09]",
    danger: "bg-bad-soft text-bad border border-bad/25 hover:bg-bad/15",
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
    neutral: "bg-ink/[0.055] text-muted border-line",
    accent: "bg-accent-soft text-accent-strong border-accent/25",
    good: "bg-good-soft text-good border-good/25",
    warn: "bg-warn-soft text-warn border-warn/30",
    bad: "bg-bad-soft text-bad border-bad/25",
  };
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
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

const TINT_GRADIENTS: Record<string, string> = {
  amber: "linear-gradient(140deg,#c2711c,#5f2f05)",
  teal: "linear-gradient(140deg,#128679,#0c3f3b)",
  violet: "linear-gradient(140deg,#6d4bd8,#33207a)",
  rose: "linear-gradient(140deg,#c53b74,#6b1238)",
  blue: "linear-gradient(140deg,#2f6bd0,#122c66)",
};

function avatarBackground(tint?: string): string {
  if (!tint) return "linear-gradient(140deg,#3a4250,#12151a)";
  if (TINT_GRADIENTS[tint.toLowerCase()]) return TINT_GRADIENTS[tint.toLowerCase()];
  // hex colours from scenario people, darkened toward the ink so light initials stay readable
  if (/^#[0-9a-f]{3,8}$/i.test(tint)) return `linear-gradient(140deg, ${tint}, rgba(18,21,26,0.82))`;
  return "linear-gradient(140deg,#3a4250,#12151a)";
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
  const background = avatarBackground(tint);
  return (
    <span
      aria-hidden
      className="inline-grid shrink-0 place-items-center rounded-full font-semibold text-panel"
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
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-ink/15 border-t-ink/70",
        className,
      )}
      aria-hidden
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("animate-pulse rounded-xl bg-ink/[0.07]", className)} />;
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
      <p className="text-sm text-muted">{title}</p>
      {hint && <p className="max-w-xs text-xs text-faint">{hint}</p>}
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
        "flex items-center justify-between gap-3 rounded-xl border border-bad/25 bg-bad-soft px-3.5 py-2.5 text-[13px] text-bad",
        className,
      )}
      role="alert"
    >
      <span>{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-lg border border-bad/30 px-2.5 py-1 text-xs text-bad hover:bg-bad/10"
        >
          Retry
        </button>
      )}
    </div>
  );
}
