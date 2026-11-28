import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Minus, Plus, Snowflake, X } from 'lucide-react';

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'teal' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...rest
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-[#142B45] text-white hover:bg-[#1E3A5F] shadow-sm',
    secondary: 'bg-[#38BDF8] text-[#142B45] font-semibold hover:bg-[#22B1F2]',
    teal: 'bg-[#0F766E] text-white hover:bg-[#0D655E]',
    ghost: 'bg-white text-[#142B45] border border-[#E2E8F0] hover:bg-[#F8FAFC] hover:border-[#CBD5E1]',
    destructive: 'bg-[#DC2626] text-white hover:bg-[#B91C1C]',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-9 px-3.5 text-xs',
    md: 'h-11 px-5 text-sm',
    lg: 'h-12 px-6 text-base',
  };

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {loading && (
        <span
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
};

// --- FormField & Input ---
interface FormFieldProps {
  label: string;
  htmlFor?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  helperText,
  error,
  required,
  children,
}) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={htmlFor} className="text-sm font-medium text-[#1E293B]">
      {label}
      {required && <span className="text-[#DC2626] ml-0.5">*</span>}
    </label>
    {children}
    {error ? (
      <p className="text-xs text-[#DC2626] flex items-center gap-1" role="alert">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{error}</span>
      </p>
    ) : helperText ? (
      <p className="text-xs text-[#64748B]">{helperText}</p>
    ) : null}
  </div>
);

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', ...props }, ref) => (
    <input
      ref={ref}
      className={`h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] transition-colors focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/25 disabled:bg-[#F8FAFC] disabled:text-[#64748B] ${className}`}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className = '', children, ...props }, ref) => (
    <select
      ref={ref}
      className={`h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 text-sm text-[#1E293B] transition-colors focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/25 ${className}`}
      {...props}
    >
      {children}
    </select>
  )
);
Select.displayName = 'Select';

// --- Quantity Stepper ---
interface StepperProps {
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  onChange: (next: number) => void;
  id?: string;
}

export const Stepper: React.FC<StepperProps> = ({ value, min = 1, max = 500, unit = 'MT', onChange, id }) => {
  return (
    <div className="inline-flex items-center h-11 rounded-lg border border-[#CBD5E1] bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className="w-11 h-full flex items-center justify-center text-[#142B45] hover:bg-[#F4F8FB] disabled:opacity-40 cursor-pointer"
      >
        <Minus className="w-4 h-4" />
      </button>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const parsed = Number(e.target.value);
          if (!Number.isNaN(parsed)) {
            onChange(Math.max(min, Math.min(max, parsed)));
          }
        }}
        className="w-16 text-center text-sm font-semibold tabular-nums text-[#142B45] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <span className="text-xs font-medium text-[#64748B] pr-2">{unit}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className="w-11 h-full flex items-center justify-center text-[#142B45] border-l border-[#E2E8F0] hover:bg-[#F4F8FB] disabled:opacity-40 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
      </button>
    </div>
  );
};

// --- FacilityImage with Zero-Broken-Image Fallback ---
interface FacilityImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
}

export const FacilityImage: React.FC<FacilityImageProps> = ({ src, alt, title, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#142B45] to-[#1E3A5F] text-white p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Snowflake className="w-8 h-8 text-[#38BDF8] mb-2" />
        <span className="text-sm font-display font-semibold text-center">{title || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

// --- Circular Telemetry Gauge (SVG) ---
interface GaugeProps {
  value: number;
  min: number;
  max: number;
  unit: string;
  label: string;
  statusText: string;
  tone?: 'ice' | 'teal' | 'amber' | 'crimson';
}

export const TelemetryGauge: React.FC<GaugeProps> = ({
  value,
  min,
  max,
  unit,
  label,
  statusText,
  tone = 'ice',
}) => {
  const clamped = Math.min(max, Math.max(min, value));
  const ratio = max === min ? 0.5 : (clamped - min) / (max - min);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.75;
  const strokeOffset = arcLength * (1 - ratio);

  const toneStroke: Record<NonNullable<GaugeProps['tone']>, string> = {
    ice: '#0284C7',
    teal: '#0F766E',
    amber: '#D97706',
    crimson: '#DC2626',
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-28 flex items-center justify-center">
        <svg viewBox="0 0 110 100" className="w-full h-full overflow-visible" aria-hidden="true">
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
            transform="rotate(135 55 55)"
          />
          <circle
            cx="55"
            cy="55"
            r={radius}
            fill="none"
            stroke={toneStroke[tone]}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={strokeOffset}
            transform="rotate(135 55 55)"
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
          <span className="font-mono text-2xl font-semibold text-[#142B45] tabular-nums">
            {value}
            <span className="text-sm font-normal text-[#64748B]">{unit}</span>
          </span>
          <span className="text-[11px] font-medium text-[#64748B] mt-0.5">{statusText}</span>
        </div>
      </div>
      <span className="text-xs font-medium text-[#1E293B] mt-1">{label}</span>
    </div>
  );
};

// --- Empty State ---
interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}) => (
  <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center flex flex-col items-center">
    <div className="w-12 h-12 rounded-xl bg-[#F0F9FF] text-[#0284C7] flex items-center justify-center mb-4">
      {icon || <Snowflake className="w-6 h-6" />}
    </div>
    <h3 className="font-display text-lg font-bold text-[#142B45]">{title}</h3>
    <p className="text-sm text-[#64748B] max-w-md mt-1.5 leading-relaxed">{description}</p>
    {actionLabel && onAction && (
      <Button variant="primary" size="md" onClick={onAction} className="mt-5">
        {actionLabel}
      </Button>
    )}
  </div>
);

// --- Skeleton Loader ---
export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = 'h-6 w-full' }) => (
  <div className={`bg-[#E2E8F0]/70 rounded-lg animate-pulse ${className}`} aria-hidden="true" />
);

// --- Toast Context ---
interface ToastItem {
  id: string;
  title: string;
  tone: 'success' | 'info' | 'error';
}

interface ToastCtx {
  pushToast: (title: string, tone?: ToastItem['tone']) => void;
}

const ToastContext = createContext<ToastCtx>({ pushToast: () => {} });

export const useToast = () => useContext(ToastContext);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((title: string, tone: ToastItem['tone'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center justify-between gap-3 bg-[#142B45] text-white px-4 py-3 rounded-xl shadow-elevated border border-[#38BDF8]/25 text-sm"
          >
            <div className="flex items-center gap-2.5">
              {t.tone === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#14B8A6] shrink-0" />
              ) : t.tone === 'error' ? (
                <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0" />
              ) : (
                <Info className="w-4 h-4 text-[#38BDF8] shrink-0" />
              )}
              <span>{t.title}</span>
            </div>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              aria-label="Dismiss notification"
              className="text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
