import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ArticleHeader } from "@/components/docs/prose";

export function ComingSoon({
  category,
  title,
}: {
  category: string;
  title: string;
}) {
  return (
    <article>
      <ArticleHeader category={category} title={title} />
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-14 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-white text-primary shadow-e1">
          <Icon name="edit_note" size={26} />
        </span>
        <div className="text-[16px] font-bold text-title">
          This article is coming soon
        </div>
        <p className="max-w-[380px] text-[13.5px] leading-relaxed text-body">
          We&rsquo;re still writing this one. In the meantime, the Introduction
          covers the essentials and links out to the areas we&rsquo;ve
          documented.
        </p>
        <Link
          href="/docs"
          className="mt-1 inline-flex items-center gap-1.5 rounded-[10px] bg-navy px-4 py-2 text-[13px] font-bold text-white hover:bg-navy-hover"
        >
          <Icon name="menu_book" size={16} />
          Read the Introduction
        </Link>
      </div>
    </article>
  );
}
