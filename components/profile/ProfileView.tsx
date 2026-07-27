"use client";

import { useState } from "react";
import { PageHead } from "@/components/ui/PageHead";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Switch } from "@/components/ui/blocks";
import { Modal, Field, TextInput, Select } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { CURRENT_USER } from "@/lib/data/nav";
import { USER_PROFILE, TIMEZONES } from "@/lib/data/profile";

/** Card section with a bold header and optional trailing action. */
function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <div className="flex items-center justify-between gap-3 border-b border-divider px-5 py-4">
        <h3 className="text-[15px] font-bold text-title">{title}</h3>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </Card>
  );
}

export function ProfileView() {
  const toast = useToast();
  const [profile, setProfile] = useState(USER_PROFILE);
  const [pwOpen, setPwOpen] = useState(false);

  const set = <K extends keyof typeof profile>(
    key: K,
    value: (typeof profile)[K],
  ) => setProfile((p) => ({ ...p, [key]: value }));

  return (
    <>
      <PageHead title="My Profile" sub="Your personal account settings." />

      <div className="mx-auto flex max-w-[760px] flex-col gap-4">
        {/* Identity */}
        <Card padded>
          <div className="flex items-center gap-4">
            <div className="relative grid size-16 shrink-0 place-items-center rounded-full bg-navy text-xl font-bold text-white">
              {CURRENT_USER.initials}
              <span className="absolute bottom-0 right-0 size-3.5 rounded-full border-2 border-white bg-green-fg" />
            </div>
            <div className="min-w-0">
              <div className="text-lg font-bold text-title">
                {CURRENT_USER.name}
              </div>
              <div className="text-[13px] text-faint">{CURRENT_USER.email}</div>
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-purple-bg px-2.5 py-0.5 text-[11px] font-medium text-purple-fg">
                <span className="size-1.5 rounded-full bg-purple-fg" />
                {CURRENT_USER.role}
              </span>
            </div>
          </div>
        </Card>

        {/* Personal information */}
        <Section
          title="Personal information"
          action={
            <Button
              size="sm"
              icon="check"
              onClick={() => toast("Profile saved")}
            >
              Save
            </Button>
          }
        >
          <div className="grid gap-x-5 sm:grid-cols-2">
            <Field label="Display name">
              <TextInput
                value={profile.displayName}
                onChange={(e) => set("displayName", e.target.value)}
              />
            </Field>
            <Field label="Job title">
              <TextInput
                value={profile.jobTitle}
                onChange={(e) => set("jobTitle", e.target.value)}
              />
            </Field>
            <Field label="Email">
              <div className="flex h-9 items-center gap-1.5 rounded-lg border border-border bg-muted px-3 text-[13px] text-faint">
                <Icon name="lock" size={14} />
                {CURRENT_USER.email}
              </div>
            </Field>
            <Field label="Timezone">
              <Select
                options={TIMEZONES}
                value={profile.timezone}
                onChange={(e) => set("timezone", e.target.value)}
              />
            </Field>
          </div>
          <p className="mt-1 text-[11.5px] text-faint">
            Your email is managed by your administrator and can’t be changed
            here.
          </p>
        </Section>

        {/* Notifications */}
        <Section title="Notifications">
          <div className="flex flex-col divide-y divide-divider">
            {profile.notifications.map((n) => (
              <div
                key={n.id}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-title">
                    {n.label}
                  </div>
                  <div className="text-[12px] text-faint">{n.desc}</div>
                </div>
                <Switch
                  defaultOn={n.on}
                  onChange={(on) =>
                    set(
                      "notifications",
                      profile.notifications.map((x) =>
                        x.id === n.id ? { ...x, on } : x,
                      ),
                    )
                  }
                />
              </div>
            ))}
          </div>
        </Section>

        {/* Security */}
        <Section title="Security">
          <div className="flex flex-col divide-y divide-divider">
            <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
              <div>
                <div className="text-[13px] font-medium text-title">
                  Password
                </div>
                <div className="text-[12px] text-faint">
                  ••••••••••  ·  Last changed 3 months ago
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                icon="key"
                onClick={() => setPwOpen(true)}
              >
                Change password
              </Button>
            </div>
            <div className="flex items-center justify-between gap-4 py-3 last:pb-0">
              <div>
                <div className="text-[13px] font-medium text-title">
                  Two-factor authentication
                </div>
                <div className="text-[12px] text-faint">
                  Require a one-time code at sign-in.
                </div>
              </div>
              <Switch
                defaultOn={profile.twoFactor}
                label
                onChange={(on) => {
                  set("twoFactor", on);
                  toast(on ? "Two-factor enabled" : "Two-factor disabled");
                }}
              />
            </div>
          </div>
        </Section>
      </div>

      {pwOpen && (
        <Modal
          title="Change password"
          onClose={() => setPwOpen(false)}
          footer={
            <>
              <Button variant="ghost" size="sm" onClick={() => setPwOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setPwOpen(false);
                  toast("Password updated");
                }}
              >
                Update password
              </Button>
            </>
          }
        >
          <Field label="Current password">
            <TextInput type="password" placeholder="••••••••" />
          </Field>
          <Field label="New password">
            <TextInput type="password" placeholder="At least 8 characters" />
          </Field>
          <Field label="Confirm new password">
            <TextInput type="password" placeholder="Re-enter new password" />
          </Field>
        </Modal>
      )}
    </>
  );
}
