"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logIn, type FormState } from "@/app/auth/actions";
import { Alert, Field, SubmitButton } from "./field";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  // useActionState runs the server action and keeps its result (errors) in state.
  const [state, action, pending] = useActionState<FormState, FormData>(logIn, {});

  return (
    <form action={action} noValidate className="space-y-5">
      {notice && !state.error && <Alert tone="success">{notice}</Alert>}
      {state.error && <Alert tone="error">{state.error}</Alert>}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field
        id="email" name="email" type="email" label="Email" autoComplete="email"
        required defaultValue={state.email} error={state.fieldErrors?.email}
      />
      <Field
        id="password" name="password" type="password" label="Password"
        autoComplete="current-password" required error={state.fieldErrors?.password}
      />
      <SubmitButton pending={pending} idle="Log in" busy="Logging in…" />
      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link href="/signup" className="font-medium text-go underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </form>
  );
}
