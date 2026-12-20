import type { ReactNode } from "react";

// Shared layout for the login and sign-up pages:
// a short explanation of the demo beside the form (stacked on phones).
export function AuthShell({ title, subtitle, children }: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <section className="order-2 bg-ink px-6 py-10 text-paper sm:px-10 lg:order-1 lg:flex lg:flex-col lg:justify-between lg:py-14">
        <div className="max-w-md">
          <p className="text-lg font-semibold tracking-tight">Account access demo</p>
          <p className="mt-4 leading-relaxed text-paper/75">
            A working example of email and password sign-up for a Next.js app.
            Create an account, log in, and open a page only signed-in people can see.
          </p>
        </div>
        <ul className="mt-8 max-w-md space-y-3 text-sm text-paper/75 lg:mt-0">
          <li>Next.js App Router with Server Actions</li>
          <li>Supabase Auth, with the session kept in secure cookies</li>
          <li>The dashboard is protected on the server, not only in the browser</li>
        </ul>
      </section>

      <section className="order-1 flex items-center justify-center px-6 py-12 sm:px-10 lg:order-2">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </main>
  );
}
