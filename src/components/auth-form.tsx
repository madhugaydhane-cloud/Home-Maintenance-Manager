"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Button, Field, Input } from "@/components/ui";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export function AuthForm({
  mode,
  action,
}: {
  mode: "login" | "signup";
  action: (formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-8">
        <p className="font-display text-4xl tracking-tight text-[var(--ink)]">
          {APP_NAME}
        </p>
        <p className="mt-3 text-[var(--muted)]">{APP_TAGLINE}</p>
      </div>

      <form
        className="space-y-4 rounded-3xl bg-white/80 p-6 shadow-[0_20px_60px_rgba(26,31,74,0.1)] ring-1 ring-white/70 backdrop-blur-md"
        action={(formData) => {
          startTransition(async () => {
            setError(null);
            const result = await action(formData);
            if (result?.error) setError(result.error);
          });
        }}
      >
        <h1 className="font-display text-2xl text-[var(--ink)]">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h1>

        {mode === "signup" ? (
          <Field label="Full name">
            <Input name="fullName" required placeholder="Madhura Gaydhane" />
          </Field>
        ) : null}

        <Field label="Email">
          <Input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
          />
        </Field>

        <Field label="Password">
          <Input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder="At least 6 characters"
          />
        </Field>

        {error ? (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={pending}>
          {pending
            ? "Please wait..."
            : mode === "login"
              ? "Sign in"
              : "Create account"}
        </Button>

        <p className="text-center text-sm text-[var(--muted)]">
          {mode === "login" ? (
            <>
              New here?{" "}
              <Link href="/signup" className="font-medium text-[var(--teal)]">
                Create an account
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-[var(--teal)]">
                Sign in
              </Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}
