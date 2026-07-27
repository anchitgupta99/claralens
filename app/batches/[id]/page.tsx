import { notFound } from "next/navigation";
import { BATCHES } from "@/lib/data/batches";
import { BatchDetail } from "@/components/batches/BatchDetail";

export function generateStaticParams() {
  return BATCHES.map((b) => ({ id: b.id }));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const batch = BATCHES.find((b) => b.id === id);
  if (!batch) notFound();
  return <BatchDetail batch={batch} />;
}
