export function PageHead({
  title,
  sub,
  actions,
}: {
  title: string;
  sub?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-[18px] flex items-end justify-between gap-4">
      <div>
        <div className="text-2xl font-bold tracking-[-0.4px] text-title">
          {title}
        </div>
        {sub && <div className="mt-[3px] text-[13px] text-body">{sub}</div>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
