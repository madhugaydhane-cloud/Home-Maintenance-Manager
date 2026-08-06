"use server";

import { revalidatePath } from "next/cache";
import { addDays } from "date-fns";
import { createClient } from "@/lib/supabase/server";

export async function completeReminder(reminderId: string) {
  const supabase = await createClient();
  await supabase
    .from("reminders")
    .update({ status: "completed" })
    .eq("id", reminderId);
  revalidatePath("/dashboard");
  revalidatePath("/notifications");
}

export async function dismissReminder(reminderId: string) {
  const supabase = await createClient();
  await supabase
    .from("reminders")
    .update({ status: "dismissed" })
    .eq("id", reminderId);
  revalidatePath("/dashboard");
  revalidatePath("/notifications");
}

export async function snoozeReminder(reminderId: string, days = 3) {
  const supabase = await createClient();
  await supabase
    .from("reminders")
    .update({
      status: "snoozed",
      snoozed_until: addDays(new Date(), days).toISOString(),
      due_at: addDays(new Date(), days).toISOString(),
    })
    .eq("id", reminderId);
  revalidatePath("/dashboard");
  revalidatePath("/notifications");
}
