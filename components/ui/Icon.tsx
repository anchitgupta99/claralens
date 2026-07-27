import { clsx } from "@/lib/clsx";

interface IconProps {
  /** Material Symbols Rounded glyph name, e.g. "home", "check_circle". */
  name: string;
  filled?: boolean;
  className?: string;
  /** Font size in px (applied inline for precise control). */
  size?: number;
  title?: string;
}

export function Icon({ name, filled, className, size, title }: IconProps) {
  return (
    <span
      className={clsx("material-symbols-rounded", filled && "filled", className)}
      style={size ? { fontSize: size } : undefined}
      title={title}
      aria-hidden={title ? undefined : true}
    >
      {name}
    </span>
  );
}
