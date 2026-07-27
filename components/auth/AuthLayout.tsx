import { Icon } from "@/components/ui/Icon";

type Variant = "tenant" | "platform";

export function AuthLayout({
  variant = "tenant",
  children,
}: {
  variant?: Variant;
  children: React.ReactNode;
}) {
  const platform = variant === "platform";
  return (
    <div className="flex min-h-screen bg-shell">
      {/* brand panel */}
      <div
        className={
          platform
            ? "relative hidden w-[46%] flex-col justify-between overflow-hidden bg-navy p-12 text-white lg:flex"
            : "relative hidden w-[46%] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#f0effb] to-[#e6e3fb] p-12 lg:flex"
        }
      >
        <div className="flex items-center gap-2.5">
          <div className="grid size-[38px] place-items-center rounded-[11px] bg-gradient-to-br from-navy to-primary text-white shadow-e2">
            <Icon name="graphic_eq" filled size={22} />
          </div>
          <div
            className={
              platform
                ? "text-[18px] font-bold tracking-[-0.3px] text-white"
                : "text-[18px] font-bold tracking-[-0.3px] text-navy"
            }
          >
            Claralens
            <small
              className={
                platform
                  ? "block text-[10px] font-normal uppercase tracking-[0.5px] text-white/60"
                  : "block text-[10px] font-normal uppercase tracking-[0.5px] text-faint"
              }
            >
              {platform ? "Operator Console" : "Quality Intelligence"}
            </small>
          </div>
        </div>

        <div className="max-w-[22rem]">
          <h1
            className={
              platform
                ? "text-[28px] font-bold leading-tight tracking-[-0.5px] text-white"
                : "text-[28px] font-bold leading-tight tracking-[-0.5px] text-navy"
            }
          >
            {platform
              ? "Platform operations for Claralens."
              : "Quality intelligence for every conversation."}
          </h1>
          <p className={platform ? "mt-3 text-sm text-white/70" : "mt-3 text-sm text-body"}>
            {platform
              ? "Provision tenants, monitor platform health, and support customers."
              : "AI evaluation of voice and text customer interactions — every call, scored."}
          </p>
        </div>

        <div className={platform ? "text-xs text-white/40" : "text-xs text-faint"}>
          © 2026 Claritel · Claralens
        </div>
      </div>

      {/* form column */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-[380px]">{children}</div>
      </div>
    </div>
  );
}
