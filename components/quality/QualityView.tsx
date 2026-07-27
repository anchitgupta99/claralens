"use client";

import { useState } from "react";
import { PageHead } from "@/components/ui/PageHead";
import { SubTabs, type TabDef } from "@/components/ui/SubTabs";
import { DetectorLibrary } from "@/components/quality/DetectorLibrary";
import { TemplateLibrary } from "@/components/quality/TemplateLibrary";
import { TemplateEditor } from "@/components/quality/TemplateEditor";
import { Assignment } from "@/components/quality/Assignment";
import { SamplingRules } from "@/components/quality/SamplingRules";
import { Dictionaries } from "@/components/quality/Dictionaries";
import type { Template } from "@/lib/data/templates";

const TABS: TabDef[] = [
  { id: "detectors", label: "Detector Library", icon: "sensors" },
  { id: "templates", label: "Templates", icon: "description" },
  { id: "assignment", label: "Assignment", icon: "grid_view" },
  { id: "sampling", label: "Sampling rules", icon: "rule" },
  { id: "dictionaries", label: "Dictionaries", icon: "menu_book" },
];

export function QualityView() {
  const [tab, setTab] = useState("detectors");
  const [editing, setEditing] = useState<Template | null>(null);

  // full-page template editor takes over the surface
  if (editing) {
    return <TemplateEditor template={editing} onBack={() => setEditing(null)} />;
  }

  return (
    <>
      <PageHead
        title="Quality Setup"
        sub="Where you encode your quality philosophy — detectors, templates, and assignment"
      />
      <SubTabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === "detectors" && <DetectorLibrary />}
      {tab === "templates" && <TemplateLibrary onEdit={setEditing} />}
      {tab === "assignment" && <Assignment />}
      {tab === "sampling" && <SamplingRules />}
      {tab === "dictionaries" && <Dictionaries />}
    </>
  );
}
