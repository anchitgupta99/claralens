import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AcceptInviteForm } from "@/components/auth/AcceptInviteForm";
import { inviteByToken } from "@/lib/data/onboarding";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const invite = inviteByToken(token);

  return (
    <AuthLayout variant="tenant">
      {invite ? (
        <AcceptInviteForm invite={invite} />
      ) : (
        <div>
          <h2 className="text-[22px] font-bold text-title">Invite not found</h2>
          <p className="mt-2 text-[13px] text-body">
            This invite link is invalid or has expired.
          </p>
          <Link
            href="/signin"
            className="mt-4 inline-block text-[13px] font-semibold text-primary hover:underline"
          >
            ← Back to sign in
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
