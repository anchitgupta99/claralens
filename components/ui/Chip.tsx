import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import type { ChipTone } from "@/lib/format";

// Full static class strings so Tailwind can see them at build time.
const TONE_CLASSES: Record<ChipTone, string> = {
  green: "bg-green-bg text-green-fg border-green-bd",
  red: "bg-red-bg text-red-fg border-red-bd",
  amber: "bg-amber-bg text-amber-fg border-amber-bd",
  blue: "bg-blue-bg text-blue-fg border-blue-bd",
  purple: "bg-purple-bg text-purple-fg border-purple-bd",
  neutral: "bg-neutral-bg text-neutral-fg border-neutral-bd",
  pink: "bg-pink-bg text-pink-fg border-pink-bd",
};

interface ChipProps {
  tone?: ChipTone;
  icon?: string;
  children: React.ReactNode;
  className?: string;
}

export function Chip({ tone = "neutral", icon, children, className }: ChipProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-[5px] whitespace-nowrap rounded-[7px] border px-[9px] py-[3px] text-xs font-semibold",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {icon && <Icon name={icon} size={14} />}
      {children}
    </span>
  );
}
