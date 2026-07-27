"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { Field, TextInput } from "@/components/ui/Modal";
import { useOnboarding } from "@/components/onboarding/OnboardingProvider";
import { DEMO_PERSONAS, DEMO_INVITE_TOKEN } from "@/lib/data/onboarding";

export function SignInForm() {
  const router = useRouter();
  const { setFirstRun, reset } = useOnboarding();

  function signIn(e: React.FormEvent) {
    e.preventDefault();
    reset(); // normal mode
    router.push("/");
  }

  function persona(id: string) {
    if (id === "returning-admin") {
      reset();
      router.push("/");
    } else if (id === "new-admin") {
      setFirstRun();
      router.push("/");
    } else {
      router.push(`/invite/${DEMO_INVITE_TOKEN}`);
    }
  }

  return (
    <div>
      <h2 className="text-[22px] font-bold tracking-[-0.3px] text-title">Sign in</h2>
      <p className="mt-1 text-[13px] text-body">Welcome back to Claralens.</p>

      <form onSubmit={signIn} className="mt-6">
        <Field label="Work email">
          <TextInput type="email" placeholder="you@company.com" defaultValue="priya@acmecollections.com" />
        </Field>
        <Field label="Password">
          <TextInput type="password" placeholder="••••••••" defaultValue="demo" />
        </Field>
        <div className="mb-4 text-right">
          <Link href="/forgot" className="text-[12px] font-semibold text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" variant="accent" className="w-full justify-center">
          Sign in
        </Button>
      </form>

      <div className="mt-5 border-t border-divider pt-4">
        <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-faint">
          Demo shortcuts
        </div>
        <div className="flex flex-col gap-2">
          {DEMO_PERSONAS.map((p) => (
            <button
              key={p.id}
              onClick={() => persona(p.id)}
              className="flex items-center gap-3 rounded-[10px] border border-border bg-white px-3 py-2.5 text-left hover:bg-muted"
            >
              <Icon name={p.icon} size={18} className="text-primary" />
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold text-title">{p.label}</span>
                <span className="block text-[11.5px] text-body">{p.desc}</span>
              </span>
              <Icon name="chevron_right" size={16} className="ml-auto text-placeholder" />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 text-center text-[12px] text-body">
        Platform operator?{" "}
        <Link href="/platform" className="font-semibold text-primary hover:underline">
          Sign in here →
        </Link>
      </div>
    </div>
  );
}
