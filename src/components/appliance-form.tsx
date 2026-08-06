"use client";

import { useState, useTransition } from "react";
import {
  APPLIANCE_CATEGORIES,
  APPLIANCE_STATUSES,
} from "@/lib/constants";
import type { Appliance, Room } from "@/lib/types";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";

export function ApplianceForm({
  rooms,
  appliance,
  action,
  submitLabel,
}: {
  rooms: Room[];
  appliance?: Appliance | null;
  action: (formData: FormData) => Promise<{ error?: string; success?: boolean } | void>;
  submitLabel: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="grid gap-4 rounded-3xl bg-white/80 p-6 ring-1 ring-[var(--line)] md:grid-cols-2"
      action={(formData) => {
        startTransition(async () => {
          setError(null);
          setMessage(null);
          const result = await action(formData);
          if (result?.error) setError(result.error);
          if (result?.success) setMessage("Saved successfully.");
        });
      }}
    >
      <Field label="Product name">
        <Input name="name" required defaultValue={appliance?.name || ""} placeholder="Front-load washing machine" />
      </Field>
      <Field label="Category">
        <Select name="category" required defaultValue={appliance?.category || ""}>
          <option value="">Select category</option>
          {APPLIANCE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Brand">
        <Input name="brand" defaultValue={appliance?.brand || ""} placeholder="Samsung" />
      </Field>
      <Field label="Model number">
        <Input name="model_number" defaultValue={appliance?.model_number || ""} placeholder="WW80T" />
      </Field>
      <Field label="Serial number">
        <Input name="serial_number" defaultValue={appliance?.serial_number || ""} />
      </Field>
      <Field label="Room">
        <Select name="room_id" defaultValue={appliance?.room_id || ""}>
          <option value="">Unassigned</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Purchase date">
        <Input
          type="date"
          name="purchase_date"
          defaultValue={appliance?.purchase_date || ""}
        />
      </Field>
      <Field label="Purchase price (₹)">
        <Input
          type="number"
          name="purchase_price"
          min="0"
          step="1"
          defaultValue={appliance?.purchase_price ?? ""}
        />
      </Field>
      <Field label="Seller">
        <Input name="seller" defaultValue={appliance?.seller || ""} />
      </Field>
      <Field label="Installation date">
        <Input
          type="date"
          name="installation_date"
          defaultValue={appliance?.installation_date || ""}
        />
      </Field>
      <Field label="Warranty (months)" hint="Expiry is calculated automatically.">
        <Input
          type="number"
          name="warranty_months"
          min="1"
          defaultValue={appliance?.warranty_months ?? ""}
        />
      </Field>
      <Field label="Service every (months)">
        <Input
          type="number"
          name="service_frequency_months"
          min="1"
          defaultValue={appliance?.service_frequency_months ?? ""}
        />
      </Field>
      <Field label="Customer care phone">
        <Input
          name="customer_care_phone"
          defaultValue={appliance?.customer_care_phone || ""}
        />
      </Field>
      <Field label="Status">
        <Select name="status" defaultValue={appliance?.status || "working"}>
          {APPLIANCE_STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Current condition">
        <Input name="condition" defaultValue={appliance?.condition || ""} placeholder="Working well" />
      </Field>
      <div className="md:col-span-2">
        <Field label="Notes">
          <Textarea name="notes" rows={4} defaultValue={appliance?.notes || ""} />
        </Field>
      </div>

      {error ? (
        <p className="md:col-span-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="md:col-span-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </p>
      ) : null}

      <div className="md:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
