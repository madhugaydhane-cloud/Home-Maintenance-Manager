"use server";

import { revalidatePath } from "next/cache";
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
  return { supabase, homeId: home.id as string };
}

function opt(value: FormDataEntryValue | null) {
  const s = String(value ?? "").trim();
  return s || null;
}

export async function createExpense(formData: FormData) {
  const { supabase, homeId } = await requireHomeId();
  const { error } = await supabase.from("expenses").insert({
    home_id: homeId,
    category: String(formData.get("category") || "other"),
    amount: Number(formData.get("amount") || 0),
    expense_date: String(formData.get("expense_date") || ""),
    description: opt(formData.get("description")),
    appliance_id: opt(formData.get("appliance_id")),
  });
  if (error) throw new Error(error.message);
  revalidatePath("/expenses");
  revalidatePath("/dashboard");
}
