import { Icon } from "@/components/ui/Icon";
import { CURRENT_USER } from "@/lib/data/nav";

export function Header() {
  return (
    <header className="sticky top-0 z-20 flex h-header items-center gap-4 bg-header px-5">
      <div className="flex h-10 w-full max-w-[380px] flex-[0_0_380px] items-center gap-2 rounded-[10px] border border-navy/10 bg-white px-3 text-muted-fg">
        <Icon name="search" size={19} />
        <input
          className="flex-1 border-none bg-transparent text-[13px] text-fg outline-none placeholder:text-muted-fg"
          placeholder="Search interactions, agents, campaigns…"
        />
        <span className="rounded-[6px] border border-border px-1.5 py-px text-[11px] text-faint">
          ⌘K
        </span>
      </div>

      <div className="flex-1" />

      <button className="flex h-10 items-center gap-2 rounded-[10px] border border-navy/10 bg-white/60 px-3 text-[13px] font-medium text-navy">
        <Icon name="apartment" size={18} />
        {CURRENT_USER.client}
        <Icon name="expand_more" size={18} />
      </button>

      <button
        className="relative grid size-10 place-items-center rounded-[10px] text-navy hover:bg-white/50"
        title="Notifications"
      >
        <Icon name="notifications" />
        <span className="absolute right-[9px] top-2 size-2 rounded-full border-2 border-header bg-red-fg" />
      </button>

      <div className="grid size-[38px] place-items-center rounded-full bg-navy text-[13px] font-bold text-white">
        {CURRENT_USER.initials}
      </div>
      <div className="flex flex-col leading-[1.15]">
        <b className="text-[13px] text-navy">{CURRENT_USER.name}</b>
        <span className="text-[11px] font-medium text-table-purple">
          {CURRENT_USER.role}
        </span>
      </div>
    </header>
  );
}
