import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Inbox,
  Loader2,
  WifiOff,
  X,
  ArrowLeft,
} from 'lucide-react';

export function NoorLogo({ size = 32 }: { size?: number }) {
  const uid = React.useId().replace(/:/g, '');
  const [imgFailed, setImgFailed] = React.useState(false);

  if (!imgFailed) {
    return (
      <img
        src="/noor-logo.png"
        alt="NOOR"
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={{ width: size, height: size }}
        className="shrink-0 rounded-[23%] object-cover shadow-sm ring-1 ring-black/10 dark:ring-white/15"
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-label="NOOR"
      className="shrink-0 rounded-[23%] shadow-sm ring-1 ring-black/10 dark:ring-white/15"
    >
      <defs>
        <radialGradient id={`noor-bg-${uid}`} cx="38%" cy="30%" r="78%">
          <stop offset="0%" stopColor="#1B7A5E" />
          <stop offset="58%" stopColor="#0E4B3B" />
          <stop offset="100%" stopColor="#06281F" />
        </radialGradient>
        <linearGradient id={`noor-gold-${uid}`} x1="12" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0B8" />
          <stop offset="48%" stopColor="#E6BE68" />
          <stop offset="100%" stopColor="#B8862D" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#noor-bg-${uid})`} />
      <rect
        x="2.5"
        y="2.5"
        width="59"
        height="59"
        rx="12.5"
        stroke={`url(#noor-gold-${uid})`}
        strokeOpacity="0.4"
        strokeWidth="1.4"
      />
      <path
        d="M36.8 13.4C26.7 12.2 17.5 19.3 16.2 29.4C14.9 39.5 22 48.7 32.1 50C40 51 47.4 46.8 50.4 39.8C46.3 43.3 40.8 44.9 35.2 44.1C27.2 42.9 21.7 35.4 22.9 27.4C24 20 30 14.3 36.8 13.4Z"
        fill={`url(#noor-gold-${uid})`}
      />
      <g transform="translate(40 28)">
        <rect
          x="-6.2"
          y="-6.2"
          width="12.4"
          height="12.4"
          rx="1.2"
          fill={`url(#noor-gold-${uid})`}
          fillOpacity="0.24"
          stroke={`url(#noor-gold-${uid})`}
          strokeWidth="1.9"
        />
        <rect
          x="-6.2"
          y="-6.2"
          width="12.4"
          height="12.4"
          rx="1.2"
          transform="rotate(45)"
          fill={`url(#noor-gold-${uid})`}
          fillOpacity="0.24"
          stroke={`url(#noor-gold-${uid})`}
          strokeWidth="1.9"
        />
        <circle cx="0" cy="0" r="2.1" fill="#FFF3C7" />
      </g>
    </svg>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap shrink-0 rounded-xl transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const sizes: Record<ButtonSize, string> = {
    sm: 'min-h-[40px] px-3.5 py-2 text-xs',
    md: 'min-h-[44px] px-5 py-2.5 text-sm',
    lg: 'min-h-[48px] px-6 py-3 text-sm',
  };

  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-[var(--brand-primary)] text-[var(--text-on-primary)] hover:bg-[var(--brand-primary-hover)]',
    secondary:
      'bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-strong)] hover:bg-[var(--brand-soft)]',
    ghost:
      'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-muted)]',
    danger:
      'bg-[var(--status-error)] text-white hover:opacity-90',
  };

  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

interface SurfaceCardProps {
  children: React.ReactNode;
  className?: string;
}

export function SurfaceCard({ children, className = '' }: SurfaceCardProps) {
  return (
    <section
      className={`rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 ${className}`}
    >
      {children}
    </section>
  );
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  action?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  onBack,
  backLabel,
  action,
}: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="mb-2 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--brand-primary)] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel ?? 'Back'}</span>
          </button>
        )}
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export type UIStateVariant = 'loading' | 'empty' | 'error' | 'offline' | 'pending';

interface StateCardProps {
  variant: UIStateVariant;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateCard({
  variant,
  title,
  body,
  actionLabel,
  onAction,
}: StateCardProps) {
  const iconMap: Record<UIStateVariant, React.ReactNode> = {
    loading: <Loader2 className="h-6 w-6 animate-spin text-[var(--brand-primary)]" aria-hidden="true" />,
    empty: <Inbox className="h-6 w-6 text-[var(--text-muted)]" aria-hidden="true" />,
    error: <AlertCircle className="h-6 w-6 text-[var(--status-error)]" aria-hidden="true" />,
    offline: <WifiOff className="h-6 w-6 text-[var(--status-warning)]" aria-hidden="true" />,
    pending: <Clock className="h-6 w-6 text-[var(--accent-gold)]" aria-hidden="true" />,
  };

  const bgMap: Record<UIStateVariant, string> = {
    loading: 'bg-[var(--brand-soft)]',
    empty: 'bg-[var(--bg-surface-muted)]',
    error: 'bg-[var(--status-error-soft)]',
    offline: 'bg-[var(--status-warning-soft)]',
    pending: 'bg-[var(--accent-gold-soft)]',
  };

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 text-left sm:p-7"
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bgMap[variant]}`}
        >
          {iconMap[variant]}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold text-[var(--text-main)]">{title}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{body}</p>
          {actionLabel && onAction && (
            <div className="mt-4">
              <Button variant="secondary" size="sm" onClick={onAction}>
                {actionLabel}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 shadow-[var(--shadow-floating)]">
        <h2 id="confirm-dialog-title" className="text-lg font-semibold text-[var(--text-main)]">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{body}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <Button variant="secondary" size="sm" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ToastRegion({
  toasts,
  onDismiss,
}: {
  toasts: Array<{ id: string; message: string; tone: 'success' | 'error' | 'info' }>;
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 left-4 right-4 z-50 flex flex-col items-end gap-2 md:bottom-6 md:left-auto md:right-6 md:max-w-sm"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex w-full items-center gap-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-4 py-3 text-sm text-[var(--text-main)] shadow-[var(--shadow-floating)]"
        >
          {toast.tone === 'success' && (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
          )}
          {toast.tone === 'error' && (
            <AlertCircle className="h-4 w-4 shrink-0 text-[var(--status-error)]" aria-hidden="true" />
          )}
          <span className="flex-1 leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
