import { Icon } from "@/components/ui/Icon";
import { PageHead } from "@/components/ui/PageHead";

export function Placeholder({
  title,
  sub,
  phase,
}: {
  title: string;
  sub?: string;
  phase: string;
}) {
  return (
    <>
      <PageHead title={title} sub={sub} />
      <div className="grid place-items-center rounded-2xl border border-dashed border-secondary bg-white/60 px-6 py-24 text-center">
        <div className="grid size-14 place-items-center rounded-2xl bg-wash text-primary">
          <Icon name="construction" size={28} />
        </div>
        <div className="mt-4 text-lg font-bold text-title">
          Coming in {phase}
        </div>
        <p className="mt-1 max-w-md text-[13px] text-body">
          This surface exists in the vanilla prototype and is queued for the
          Next.js rewrite. The shell, Home, and Interactions list are live now.
        </p>
      </div>
    </>
  );
}
