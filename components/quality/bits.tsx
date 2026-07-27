import { Icon } from "@/components/ui/Icon";
import { Chip } from "@/components/ui/Chip";
import type { ChipTone } from "@/lib/format";
import type { Detector, HealthFlag } from "@/lib/data/detectors";
import type { DetectorType } from "@/lib/types";

export function DetectorTypeChip({ ty }: { ty: DetectorType }) {
  return ty === "instr" ? (
    <span className="inline-flex items-center gap-1 rounded-[6px] bg-purple-bg px-1.5 py-0.5 text-[11px] font-semibold text-purple-fg">
      ✦ AI
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-[6px] bg-blue-bg px-1.5 py-0.5 text-[11px] font-semibold text-blue-fg">
      ⚙ Rule
    </span>
  );
}

const CH_ICON: Record<string, string> = { voice: "call", whatsapp: "chat", sms: "sms", email: "mail" };

export function ScopeBadges({ ch, actor }: { ch: string[]; actor: string[] }) {
  return (
    <div className="flex items-center gap-1.5">
      {ch.map((c) => (
        <Icon key={c} name={CH_ICON[c]} size={15} className="text-[#7168a5]" />
      ))}
      <span className="text-[11px] text-body">
        {actor.map((a) => (a === "bot" ? "Bot" : "Agent")).join(" · ")}
      </span>
    </div>
  );
}

const STATE_META: Record<Detector["state"], [ChipTone, string]> = {
  live: ["green", "Live"], disabled: ["neutral", "Disabled"], draft: ["amber", "Draft"],
};
export function StateChip({ state }: { state: Detector["state"] }) {
  const m = STATE_META[state];
  return <Chip tone={m[0]}>{m[1]}</Chip>;
}

const HEALTH_META: Record<HealthFlag, [ChipTone, string]> = {
  unused: ["neutral", "Unused"], stale: ["amber", "Stale"],
  unreliable: ["red", "Unreliable"], overlapping: ["purple", "Overlapping"],
};
export function HealthChips({ flags }: { flags: HealthFlag[] }) {
  if (!flags.length) return <Chip tone="green">Healthy</Chip>;
  return (
    <div className="flex flex-wrap gap-1">
      {flags.map((f) => (
        <Chip key={f} tone={HEALTH_META[f][0]}>{HEALTH_META[f][1]}</Chip>
      ))}
    </div>
  );
}
