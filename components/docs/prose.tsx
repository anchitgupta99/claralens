import Link from "next/link";
import { Icon } from "@/components/ui/Icon";

/** Breadcrumb + title header shared by every article. */
export function ArticleHeader({
  category,
  title,
}: {
  category: string;
  title: string;
}) {
  return (
    <header className="mb-6 border-b border-divider pb-5">
      <div className="mb-2 text-[12px] font-medium uppercase tracking-[0.05em] text-primary">
        {category}
      </div>
      <h1 className="text-[30px] font-bold leading-tight tracking-[-0.5px] text-title">
        {title}
      </h1>
    </header>
  );
}

export function Lead({ children }: { children: React.ReactNode }) {
  return <p className="mb-5 text-[16px] leading-relaxed text-body">{children}</p>;
}

export function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-2.5 mt-8 text-[19px] font-bold tracking-[-0.3px] text-title">
      {children}
    </h2>
  );
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className="mb-4 text-[14.5px] leading-relaxed text-body">{children}</p>;
}

export function UL({ children }: { children: React.ReactNode }) {
  return (
    <ul className="mb-4 flex flex-col gap-2 text-[14.5px] leading-relaxed text-body">
      {children}
    </ul>
  );
}

export function LI({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <Icon name="chevron_right" size={18} className="mt-px shrink-0 text-secondary" />
      <span>{children}</span>
    </li>
  );
}

/** Inline pointer to another doc article. */
export function DocLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="font-medium text-primary underline decoration-secondary underline-offset-2 hover:text-accent"
    >
      {children}
    </Link>
  );
}

/** Callout strip for tips/notes inside an article. */
export function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-5 flex items-start gap-2.5 rounded-xl border border-purple-bd bg-purple-bg px-4 py-3 text-[13.5px] leading-relaxed text-purple-fg">
      <Icon name="lightbulb" size={17} className="mt-px shrink-0" />
      <span>{children}</span>
    </div>
  );
}
