import { clsx } from "@/lib/clsx";
import { Icon } from "@/components/ui/Icon";
import { CHANNEL_META } from "@/lib/format";
import type { Actor, Channel } from "@/lib/types";

const CHANNEL_CLASSES: Record<Channel, string> = {
  voice: "bg-[#eef4ff] text-[#2557d6]",
  whatsapp: "bg-[#eafaf0] text-[#1a8a4d]",
  sms: "bg-[#fff6ec] text-[#c2750a]",
  email: "bg-[#f3effb] text-[#57329a]",
};

const badgeBase =
  "inline-flex items-center gap-1 rounded-[6px] px-[7px] py-[2px] text-[11px] font-semibold";

export function ChannelBadge({ channel }: { channel: Channel }) {
  const m = CHANNEL_META[channel];
  return (
    <span className={clsx(badgeBase, CHANNEL_CLASSES[channel])}>
      <Icon name={m.icon} size={13} />
      {m.label}
    </span>
  );
}

export function ActorBadge({ actor }: { actor: Actor }) {
  const bot = actor === "bot";
  return (
    <span
      className={clsx(
        badgeBase,
        bot ? "bg-[#e9f6ff] text-[#0a6ebd]" : "bg-[#f3effb] text-[#57329a]",
      )}
    >
      <Icon name={bot ? "smart_toy" : "person"} size={13} />
      {bot ? "Bot" : "Agent"}
    </span>
  );
}
