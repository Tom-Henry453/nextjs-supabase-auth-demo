import type { InputHTMLAttributes } from "react";

// A labelled input that shows its own error message underneath.
export function Field({ label, error, id, ...props }: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  id: string;
  error?: string;
}) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="mt-1.5 block w-full rounded-lg border border-line bg-card px-3.5 py-2.5 text-base text-ink shadow-[inset_0_1px_0_rgba(24,32,46,0.04)] placeholder:text-muted/60 focus:border-go focus:outline-none aria-invalid:border-stop"
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-sm text-stop">
          {error}
        </p>
      )}
    </div>
  );
}

export function Alert({ tone, children }: { tone: "error" | "success"; children: string }) {
  const styles = tone === "error" ? "bg-stop-soft text-stop" : "bg-go-soft text-go";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-lg px-3.5 py-3 text-sm ${styles}`}>
      {children}
    </p>
  );
}

export function SubmitButton({ pending, idle, busy }: { pending: boolean; idle: string; busy: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-go px-4 py-3 font-semibold text-white transition-colors hover:bg-[#0b5741] disabled:cursor-wait disabled:opacity-70"
    >
      {pending ? busy : idle}
    </button>
  );
}
