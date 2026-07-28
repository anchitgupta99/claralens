"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal, Field, Select, TextInput } from "@/components/ui/Modal";
import { Icon } from "@/components/ui/Icon";
import { Hint } from "@/components/ui/blocks";
import { useToast } from "@/components/ui/Toast";
import { makeInviteToken, savePendingInvite } from "@/lib/onboarding/pendingInvites";
import type { Tenant } from "@/lib/data/superadmin";
import type { Invite } from "@/lib/types";

export function ProvisionTenantModal({
  onClose,
  onProvisioned,
}: {
  onClose: () => void;
  onProvisioned: (t: Tenant) => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [plan, setPlan] = useState<Tenant["plan"]>("Enterprise");
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [sent, setSent] = useState<Invite | null>(null);

  function provision() {
    const company = name.trim() || "New Tenant";
    const slug = company.toLowerCase().replace(/[^a-z0-9]+/g, "") || "tenant";
    const token = makeInviteToken(company);
    const invite: Invite = {
      token,
      workspace: company,
      inviterName: "Platform ops",
      role: "Admin",
      email: adminEmail.trim() || `admin@${slug}.com`,
      firstAdmin: true,
    };
    savePendingInvite(invite);
    const since = new Date().toLocaleString("en-US", { month: "short", year: "numeric" });
    onProvisioned({
      id: token,
      name: company,
      plan,
      vol: "—",
      users: 1,
      status: "pending",
      since,
      usage: 0,
    });
    setSent(invite);
  }

  if (sent) {
    const link = `/invite/${sent.token}`;
    return (
      <Modal
        title="Invite sent"
        onClose={onClose}
        footer={
          <>
            <button
              onClick={onClose}
              className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"
            >
              Close
            </button>
            <button
              onClick={() => router.push(link)}
              className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
            >
              <Icon name="open_in_new" size={16} />
              Open invite →
            </button>
          </>
        }
      >
        <div className="mb-3.5 flex items-center gap-2.5">
          <Icon name="mark_email_read" size={22} className="text-primary" />
          <p className="text-[13px] text-body">
            Emailed a setup invite to{" "}
            <b className="text-title">{adminName.trim() ? `${adminName.trim()} (${sent.email})` : sent.email}</b>{" "}
            to join <b className="text-title">{sent.workspace}</b> as Admin.
          </p>
        </div>
        <Field label="Invite link">
          <div className="flex gap-2">
            <TextInput
              readOnly
              value={link}
              className="read-only:bg-muted font-mono text-[12px]"
            />
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.origin + link);
                toast("Invite link copied", "content_copy");
              }}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"
            >
              <Icon name="content_copy" size={15} />
              Copy
            </button>
          </div>
        </Field>
        <Hint icon="info">
          The tenant shows as &ldquo;Pending setup&rdquo; until the admin finishes onboarding.
        </Hint>
      </Modal>
    );
  }

  return (
    <Modal
      title="Provision new tenant"
      onClose={onClose}
      footer={
        <>
          <button
            onClick={onClose}
            className="inline-flex h-[34px] items-center rounded-lg border border-border bg-white px-3 text-xs font-bold text-navy hover:bg-muted"
          >
            Cancel
          </button>
          <button
            onClick={provision}
            className="inline-flex h-[34px] items-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-bold text-white hover:bg-navy-hover"
          >
            <Icon name="check" size={16} />
            Provision &amp; send invite
          </button>
        </>
      }
    >
      <Field label="Tenant name">
        <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Axis Bank" />
      </Field>
      <Field label="Plan">
        <Select
          options={["Enterprise", "Growth", "Trial"]}
          value={plan}
          onChange={(e) => setPlan(e.target.value as Tenant["plan"])}
        />
      </Field>
      <Field label="First admin — name">
        <TextInput value={adminName} onChange={(e) => setAdminName(e.target.value)} placeholder="e.g. Priya Nair" />
      </Field>
      <Field label="First admin — email">
        <TextInput
          type="email"
          value={adminEmail}
          onChange={(e) => setAdminEmail(e.target.value)}
          placeholder="admin@company.com"
        />
      </Field>
      <Hint icon="library_books">
        Seeds the tenant with the global template + detector library, and emails the admin a setup invite.
      </Hint>
    </Modal>
  );
}
