import { PageHead } from "@/components/ui/PageHead";
import { InteractionsTable } from "@/components/interactions/InteractionsTable";
import { INTERACTIONS } from "@/lib/data/interactions";

export const metadata = { title: "Interactions — Claralens" };

export default function InteractionsPage() {
  return (
    <>
      <PageHead
        title="Interactions"
        sub="The corpus — every call and message, one searchable list"
      />
      <InteractionsTable interactions={INTERACTIONS} />
    </>
  );
}
