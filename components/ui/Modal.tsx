"use client";

import { Icon } from "@/components/ui/Icon";
import { clsx } from "@/lib/clsx";

export function Modal({
  title,
  onClose,
  children,
  footer,
  maxWidth = 460,
}: {
  title: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: number;
}) {
  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-navy/40 p-4"
    >
      <div
        className="w-full overflow-hidden rounded-2xl bg-white shadow-pop"
        style={{ maxWidth }}
      >
        <div className="flex items-center justify-between gap-3 border-b border-divider px-5 py-3.5">
          <h3 className="flex items-center gap-2 text-[15px] font-bold text-title">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="grid size-8 place-items-center rounded-lg text-faint hover:bg-muted"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-divider px-5 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function Drawer({
  onClose,
  children,
  width = 560,
}: {
  onClose: () => void;
  children: React.ReactNode;
  width?: number;
}) {
  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[90] flex justify-end bg-navy/40"
    >
      <div
        className="flex h-full w-full flex-col bg-white shadow-pop"
        style={{ maxWidth: width }}
      >
        {children}
      </div>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3.5 last:mb-0">
      <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.04em] text-body">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Select({
  options,
  className,
  ...rest
}: {
  options: string[];
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={clsx(
        "h-9 w-full rounded-lg border border-border bg-white px-2.5 text-[13px] text-fg outline-none",
        className,
      )}
      {...rest}
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

export function TextInput(
  props: React.InputHTMLAttributes<HTMLInputElement>,
) {
  return (
    <input
      {...props}
      className={clsx(
        "h-9 w-full rounded-lg border border-border bg-white px-3 text-[13px] text-fg outline-none placeholder:text-placeholder",
        props.className,
      )}
    />
  );
}
