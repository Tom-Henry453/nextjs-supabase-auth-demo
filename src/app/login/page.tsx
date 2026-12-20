import { Suspense } from "react";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/login-form";

// The page frame is static and loads instantly. Only the part that reads the
// URL's query string (?next=, ?signed_out=) waits for the request.
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell title="Log in" subtitle="Use the email and password you signed up with.">
      <Suspense fallback={<LoginForm />}>
        <LoginFormWithParams searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function LoginFormWithParams({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;

  let notice: string | undefined;
  if (params.signed_out) notice = "You're signed out.";
  if (params.error === "confirm")
    notice = "That confirmation link didn't work or has expired. Log in, or sign up again for a new link.";

  return <LoginForm next={next} notice={notice} />;
}
