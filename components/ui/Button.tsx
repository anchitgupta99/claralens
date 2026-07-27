import Link from "next/link";
import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";

type Variant = "primary" | "ghost" | "accent";
type Size = "md" | "sm";

const base =
  "inline-flex items-center gap-2 rounded-[10px] font-bold transition-[transform,background] active:scale-[0.97]";

const variants: Record<Variant, string> = {
  primary: "bg-navy text-white shadow-e1 hover:bg-navy-hover",
  ghost: "border border-border bg-white text-navy hover:bg-muted",
  accent: "bg-primary text-white shadow-e1 hover:opacity-90",
};

const sizes: Record<Size, string> = {
  md: "h-10 px-4 text-[13px]",
  sm: "h-[34px] px-3 text-xs",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  icon?: string;
  children: React.ReactNode;
  className?: string;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  children,
  className,
  ...rest
}: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={clsx(base, variants[variant], sizes[size], className)}
      {...rest}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  icon,
  children,
  className,
  href,
}: CommonProps & { href: string }) {
  return (
    <Link
      href={href}
      className={clsx(base, variants[variant], sizes[size], className)}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
    </Link>
  );
}
