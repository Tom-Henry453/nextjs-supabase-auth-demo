import Link from "next/link";

// The proxy (src/proxy.ts) redirects "/" to /dashboard or /login,
// so visitors normally never see this. It's here as a plain fallback.
export default function Home() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <Link href="/login" className="font-medium text-go underline underline-offset-4">
        Go to log in
      </Link>
    </main>
  );
}
