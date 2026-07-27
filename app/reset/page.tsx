import { AuthLayout } from "@/components/auth/AuthLayout";
import { ResetForm } from "@/components/auth/ResetForm";

export default function ResetPage() {
  return (
    <AuthLayout variant="tenant">
      <ResetForm />
    </AuthLayout>
  );
}
