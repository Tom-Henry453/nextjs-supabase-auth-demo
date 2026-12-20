"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp, type FormState } from "@/app/auth/actions";
import { Alert, Field, SubmitButton } from "./field";

export function SignupForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signUp, {});

  // After a successful sign-up that needs email confirmation, show only the message.
  if (state.message) {
    return (
      <div className="space-y-5">
        <Alert tone="success">{state.message}</Alert>
        <Link href="/login" className="block text-center text-sm font-medium text-go underline underline-offset-4">
          Go to log in
        </Link>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="space-y-5">
      {state.error && <Alert tone="error">{state.error}</Alert>}
      <Field
        id="email" name="email" type="email" label="Email" autoComplete="email"
        required defaultValue={state.email} error={state.fieldErrors?.email}
      />
      <Field
        id="password" name="password" type="password" label="Password" minLength={8}
        autoComplete="new-password" required placeholder="At least 8 characters"
        error={state.fieldErrors?.password}
      />
      <Field
        id="confirm" name="confirm" type="password" label="Confirm password"
        autoComplete="new-password" required error={state.fieldErrors?.confirm}
      />
      <SubmitButton pending={pending} idle="Create account" busy="Creating account…" />
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-go underline underline-offset-4">
          Log in
        </Link>
      </p>
    </form>
  );
}
