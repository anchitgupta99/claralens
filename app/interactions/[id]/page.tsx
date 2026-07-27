import { notFound } from "next/navigation";
import { EvaluationDetail } from "@/components/detail/EvaluationDetail";
import { INTERACTIONS } from "@/lib/data/interactions";
import { evalFor } from "@/lib/evalFor";

export function generateStaticParams() {
  return INTERACTIONS.map((r) => ({ id: r.id }));
}

export default async function InteractionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ix = INTERACTIONS.find((r) => r.id === id);
  if (!ix) notFound();

  const ev = evalFor(ix);
  return <EvaluationDetail ev={ev} />;
}
