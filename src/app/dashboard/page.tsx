import { Suspense } from "react";
import { redirect } from "next/navigation";
import { signOut } from "@/app/auth/actions";
import { createClient } from "@/lib/supabase/server";

function formatDate(value?: string | null) {
  if (!value) return "Not yet";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })
    .format(new Date(value)) + " UTC";
}

// The header and heading are static, so they show instantly. The account card
// reads the session from cookies, so it streams in behind <Suspense>.
export default function DashboardPage() {
  return (
    <main className="min-h-dvh">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-4">
          <p className="font-semibold tracking-tight">Account access demo</p>
          <form action={signOut}>
            <button type="submit" className="rounded-lg border border-line px-3.5 py-2 text-sm font-medium hover:bg-paper">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-2 max-w-prose text-muted">
          Only signed-in people can open this page. Sign out, then try opening /dashboard
          again: you&apos;ll be sent to the login page.
        </p>

        <Suspense fallback={<CardSkeleton />}>
          <AccountCard />
        </Suspense>
      </div>
    </main>
  );
}

async function AccountCard() {
  const supabase = await createClient();
  // getUser() asks the Supabase Auth server, so the user shown here is real.
  // The proxy already redirects signed-out visitors; this check is a second guard.
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  // The "access pass": proof the session works, read from Supabase.
  return (
    <section aria-label="Your account" className="mt-10 overflow-hidden rounded-2xl border border-line bg-card">
      <div className="flex items-center gap-2.5 bg-go-soft px-6 py-3 text-sm font-medium text-go">
        <span aria-hidden className="size-2 rounded-full bg-go" />
        Signed in
      </div>
      <dl className="grid gap-6 px-6 py-7 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <dt className="text-sm text-muted">Email</dt>
          <dd className="mt-1 break-all text-xl font-semibold">{user.email}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Account created</dt>
          <dd className="mt-1">{formatDate(user.created_at)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Last sign-in</dt>
          <dd className="mt-1">{formatDate(user.last_sign_in_at)}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-sm text-muted">User ID</dt>
          <dd className="mt-1 break-all font-mono text-sm text-ink-soft">{user.id}</dd>
        </div>
      </dl>
    </section>
  );
}

function CardSkeleton() {
  return (
    <div aria-hidden className="mt-10 h-64 animate-pulse rounded-2xl border border-line bg-card" />
  );
}
