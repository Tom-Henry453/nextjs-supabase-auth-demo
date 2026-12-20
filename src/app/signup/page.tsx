import { AuthShell } from "@/components/auth-shell";
import { SignupForm } from "@/components/signup-form";

export default function SignupPage() {
  return (
    <AuthShell title="Create an account" subtitle="Sign up with an email address and a password.">
      <SignupForm />
    </AuthShell>
  );
}
