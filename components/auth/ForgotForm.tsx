"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Modal";

export function ForgotForm() {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-muted">
          <Icon name="mark_email_read" size={26} className="text-primary" />
        </div>
        <h2 className="mt-4 text-[20px] font-bold text-title">Check your email</h2>
        <p className="mt-2 text-[13px] text-body">
          If an account exists, we&apos;ve sent a reset link.
        </p>
        <Link
          href="/signin"
          className="mt-5 inline-block text-[13px] font-semibold text-primary hover:underline"
        >
          ← Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-[22px] font-bold tracking-[-0.3px] text-title">Reset password</h2>
      <p className="mt-1 text-[13px] text-body">
        Enter your email and we&apos;ll send a reset link.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
        className="mt-6"
      >
        <Field label="Work email">
          <TextInput type="email" placeholder="you@company.com" />
        </Field>
        <Button type="submit" variant="brand" className="mt-1 w-full justify-center">
          Send reset link
        </Button>
      </form>
      <div className="mt-5 text-center text-[12px] text-body">
        <Link href="/signin" className="font-semibold text-primary hover:underline">
          ← Back to sign in
        </Link>
      </div>
    </div>
  );
}
