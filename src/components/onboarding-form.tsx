"use client";

import { useState, useTransition } from "react";
import { Button, Field, Input, Textarea } from "@/components/ui";

export function OnboardingForm({
  action,
  defaultRooms,
}: {
  action: (formData: FormData) => Promise<{ error?: string } | void>;
  defaultRooms: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4 rounded-3xl bg-white/80 p-6 ring-1 ring-[var(--line)]"
      action={(formData) => {
        startTransition(async () => {
          setError(null);
          const result = await action(formData);
          if (result?.error) setError(result.error);
        });
      }}
    >
      <Field label="Home name">
        <Input
          name="name"
          required
          placeholder="Madhura’s Apartment"
          defaultValue="My Home"
        />
      </Field>
      <Field label="Address (optional)">
        <Input name="address" placeholder="Pune, India" />
      </Field>
      <Field
        label="Rooms"
        hint="One room per line. You can edit these later."
      >
        <Textarea name="rooms" rows={8} required defaultValue={defaultRooms} />
      </Field>
      {error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Creating..." : "Continue to dashboard"}
      </Button>
    </form>
  );
}
