import { clsx } from "@/lib/clsx";

export function Card({
  children,
  className,
  padded = false,
}: {
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <div
      className={clsx(
        "rounded-2xl border border-border bg-card shadow-e1",
        padded && "p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardHead({
  title,
  action,
}: {
  title: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 py-4">
      <h3 className="flex items-center gap-2 text-[15px] font-bold text-title">
        {title}
      </h3>
      {action}
    </div>
  );
}
