import { DocsShell } from "@/components/docs/DocsShell";

export const metadata = { title: "Documentation — Claralens" };

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DocsShell>{children}</DocsShell>;
}
