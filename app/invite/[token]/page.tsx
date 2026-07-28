import { AuthLayout } from "@/components/auth/AuthLayout";
import { InviteResolver } from "@/components/auth/InviteResolver";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <AuthLayout variant="tenant">
      <InviteResolver token={token} />
    </AuthLayout>
  );
}
