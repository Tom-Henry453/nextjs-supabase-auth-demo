"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Server Actions: these run on the server when a form is submitted.
// The browser never talks to Supabase directly for sign-up or login.

export type FormState = {
  error?: string;
  fieldErrors?: { email?: string; password?: string; confirm?: string };
  message?: string;
  email?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

// Only allow redirects to paths inside this app (blocks "//evil.com" tricks).
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

// Turn Supabase's error messages into ones a visitor can act on.
function friendlyError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials"))
    return "That email and password don't match an account. Check both and try again.";
  if (m.includes("email not confirmed"))
    return "This email isn't confirmed yet. Open the link in the confirmation email, then log in.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "An account with this email already exists. Log in instead.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Too many attempts in a short time. Wait a minute, then try again.";
  if (m.includes("password"))
    return message;
  return "Something went wrong on our side. Try again in a moment.";
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  const fieldErrors: FormState["fieldErrors"] = {};
  if (!EMAIL_RE.test(email)) fieldErrors.email = "Enter a valid email address.";
  if (password.length < MIN_PASSWORD)
    fieldErrors.password = `Use at least ${MIN_PASSWORD} characters.`;
  if (confirm !== password) fieldErrors.confirm = "The two passwords don't match.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, email };

  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? "";

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    // Where the confirmation email's link sends people back to.
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });

  if (error) return { error: friendlyError(error.message), email };

  // If email confirmation is off in Supabase, the user is signed in right away.
  if (data.session) redirect("/dashboard");

  // Otherwise Supabase has sent a confirmation email.
  return {
    message: `Check ${email} for a confirmation link. After you open it, you'll land on your dashboard.`,
  };
}

export async function logIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const fieldErrors: FormState["fieldErrors"] = {};
  if (!EMAIL_RE.test(email)) fieldErrors.email = "Enter a valid email address.";
  if (!password) fieldErrors.password = "Enter your password.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { error: friendlyError(error.message), email };

  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login?signed_out=1");
}
