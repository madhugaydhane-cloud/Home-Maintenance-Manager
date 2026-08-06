"use server";

import { revalidatePath } from "next/cache";
import { addMonths, format, parseISO } from "date-fns";
import { createClient } from "@/lib/supabase/server";

async function requireHomeId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  const { data: home } = await supabase
    .from("homes")
    .select("id")
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!home) throw new Error("Home not found");
  return { supabase, homeId: home.id as string, userId: user.id };
}

function opt(value: FormDataEntryValue | null) {
  const s = String(value ?? "").trim();
  return s || null;
}

function optNum(value: FormDataEntryValue | null) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export async function createTask(formData: FormData) {
  const { supabase, homeId } = await requireHomeId();
  const { error } = await supabase.from("maintenance_tasks").insert({
    home_id: homeId,
    title: String(formData.get("title") || "").trim(),
    appliance_id: opt(formData.get("appliance_id")),
    provider_id: opt(formData.get("provider_id")),
    due_date: String(formData.get("due_date") || ""),
    frequency_months: optNum(formData.get("frequency_months")),
    priority: String(formData.get("priority") || "medium"),
    estimated_cost: optNum(formData.get("estimated_cost")),
    notes: opt(formData.get("notes")),
    status: "upcoming",
  });
  if (error) throw new Error(error.message);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function completeTask(taskId: string) {
  const { supabase, homeId, userId } = await requireHomeId();
  const { data: task } = await supabase
    .from("maintenance_tasks")
    .select("*")
    .eq("id", taskId)
    .maybeSingle();

  if (!task) throw new Error("Task not found");

  const { error } = await supabase
    .from("maintenance_tasks")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
    })
    .eq("id", taskId);

  if (error) throw new Error(error.message);

  if (task.frequency_months) {
    const nextDue = format(
      addMonths(parseISO(task.due_date), task.frequency_months),
      "yyyy-MM-dd",
    );
    await supabase.from("maintenance_tasks").insert({
      home_id: homeId,
      appliance_id: task.appliance_id,
      provider_id: task.provider_id,
      title: task.title,
      due_date: nextDue,
      frequency_months: task.frequency_months,
      priority: task.priority,
      estimated_cost: task.estimated_cost,
      notes: task.notes,
      status: "upcoming",
    });
  }

  await supabase
    .from("reminders")
    .update({ status: "completed" })
    .eq("task_id", taskId)
    .eq("user_id", userId);

  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function skipTask(taskId: string) {
  const { supabase } = await requireHomeId();
  const { error } = await supabase
    .from("maintenance_tasks")
    .update({ status: "skipped" })
    .eq("id", taskId);
  if (error) throw new Error(error.message);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}
