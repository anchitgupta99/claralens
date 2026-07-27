import { AuthLayout } from "@/components/auth/AuthLayout";
import { PlatformSignInForm } from "@/components/auth/PlatformSignInForm";

export default function PlatformPage() {
  return (
    <AuthLayout variant="platform">
      <PlatformSignInForm />
    </AuthLayout>
  );
}
