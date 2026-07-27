"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Modal";

export function PlatformSignInForm() {
  const router = useRouter();

  function signIn(e: React.FormEvent) {
    e.preventDefault();
    router.push("/superadmin");
  }

  return (
    <div>
      <h2 className="text-[22px] font-bold tracking-[-0.3px] text-title">Platform sign in</h2>
      <p className="mt-1 text-[13px] text-body">Claralens operator console.</p>

      <form onSubmit={signIn} className="mt-6">
        <Field label="Operator email">
          <TextInput type="email" placeholder="you@claritel.ai" defaultValue="ops@claritel.ai" />
        </Field>
        <Field label="Password">
          <TextInput type="password" placeholder="••••••••" defaultValue="demo" />
        </Field>
        <Button type="submit" variant="primary" className="mt-1 w-full justify-center">
          Sign in to platform
        </Button>
      </form>

      <div className="mt-5 text-center text-[12px] text-body">
        <Link href="/signin" className="font-semibold text-primary hover:underline">
          ← Back to tenant sign-in
        </Link>
      </div>
    </div>
  );
}
