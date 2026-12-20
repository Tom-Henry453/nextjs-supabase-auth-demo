# Account access demo: Next.js + Supabase Auth

A small, complete example of email and password sign-up for a Next.js app:

- **Sign up** with an email and password (with a confirm-password check)
- **Log in** and get sent to a dashboard
- **Protected dashboard** that signed-out visitors can't open
- **Sign out**
- Clear error messages, and a layout that works on phones and desktops

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Server Actions, the `proxy.ts` file)
- [Supabase Auth](https://supabase.com/docs/guides/auth) through [`@supabase/ssr`](https://supabase.com/docs/guides/auth/server-side), which keeps the session in cookies
- TypeScript and Tailwind CSS

## Run it yourself

1. Create a free project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and paste in your project's URL and **publishable** key
   (Supabase dashboard: Project Settings > API Keys).
3. Install and start:

   ```bash
   npm install
   npm run dev
   ```

4. Open http://localhost:3000.

### Supabase settings worth knowing

- **Confirm email** (Authentication > Sign In / Providers > Email). When it's on, new users must click a
  link in an email before they can log in, and the app shows a "check your inbox" message. When it's off,
  sign-up logs people straight in. Supabase's built-in email service only delivers to your own team's
  addresses and sends a few emails an hour, so for a public demo either turn confirmation off or add your
  own SMTP provider.
- **URL Configuration** (Authentication > URL Configuration). Add your deployed address (for example
  `https://your-app.vercel.app/**`) to the Redirect URLs, so confirmation links can return to it.

## How it fits together

```
Browser ──form submit──▶ Server Action (src/app/auth/actions.ts) ──▶ Supabase Auth
                                   │
                                   └─ session saved as cookies
Every request ──▶ src/proxy.ts ──▶ refreshes the session, redirects if needed ──▶ page
```

| File | What it does |
| --- | --- |
| `src/proxy.ts` | Runs before each request. Refreshes the Supabase session and redirects: `/` to the right page, signed-out visitors away from `/dashboard`, signed-in users away from `/login` and `/signup`. |
| `src/lib/supabase/server.ts` | Creates a Supabase client on the server that reads and writes the session cookies. |
| `src/lib/supabase/env.ts` | Reads the Supabase URL and key from environment variables, with a clear error if they're missing. |
| `src/app/auth/actions.ts` | Server Actions for sign-up, log-in and sign-out, with input checks and friendly error messages. |
| `src/app/auth/callback/route.ts` | Where the confirmation email's link lands. Swaps the one-time code for a session. |
| `src/app/login/page.tsx`, `src/app/signup/page.tsx` | The two auth pages. |
| `src/app/dashboard/page.tsx` | The protected page. Shows the signed-in user's email, sign-up date, last sign-in and ID. |
| `src/components/` | The shared layout, form fields, error/success messages and the two forms. |

## Decisions and why

- **Server Actions instead of calling Supabase from the browser.** The password goes to our own server,
  which talks to Supabase. Errors can be cleaned up in one place, and the forms still work before
  JavaScript loads. The cost is one extra hop per submit, which doesn't matter for logins.
- **Session in cookies (`@supabase/ssr`) instead of `localStorage`.** The server can see who is signed in
  before it renders a page, so the dashboard can be protected on the server. With `localStorage`, only
  the browser knows, and protected pages flash before redirecting.
- **Two guards on the dashboard.** `proxy.ts` redirects quickly using `getClaims()`, which checks the
  token's signature. The page itself then calls `getUser()`, which asks Supabase directly. Next.js advises
  not to rely on the proxy alone, so the page checks again.
- **Next.js 16 conventions.** `middleware.ts` is now called `proxy.ts`. Cache Components is on, so the
  parts of a page that read cookies or the URL sit inside `<Suspense>`: the frame of the page loads
  instantly and only the account details wait for the request.
- **Passwords of at least 8 characters**, checked on the server (Supabase's own default minimum is 6).
- **The publishable key is the only key in the app.** It's designed to be public. The secret key is never
  used, and `.env.local` is kept out of Git.
