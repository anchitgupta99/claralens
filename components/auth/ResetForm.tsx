"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Modal";

export function ResetForm() {
  const router = useRouter();
  return (
    <div>
      <h2 className="text-[22px] font-bold tracking-[-0.3px] text-title">Set a new password</h2>
      <p className="mt-1 text-[13px] text-body">Choose a strong password you&apos;ll remember.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push("/signin");
        }}
        className="mt-6"
      >
        <Field label="New password">
          <TextInput type="password" placeholder="••••••••" />
        </Field>
        <Field label="Confirm password">
          <TextInput type="password" placeholder="••••••••" />
        </Field>
        <p className="mb-4 text-[11.5px] text-faint">
          Use at least 8 characters, with a number and a symbol.
        </p>
        <Button type="submit" variant="brand" className="w-full justify-center">
          Set password
        </Button>
      </form>
    </div>
  );
}
