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

function optNum(value: FormDataEntryValue | null) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export async function createRepair(formData: FormData) {
  const { supabase, homeId } = await requireHomeId();
  const repairCost = optNum(formData.get("repair_cost"));
  const labourCost = optNum(formData.get("labour_cost"));
  const applianceId = String(formData.get("appliance_id") || "");
  const repairDate = String(formData.get("repair_date") || "");

  const { data: repair, error } = await supabase
    .from("repair_records")
    .insert({
      home_id: homeId,
      appliance_id: applianceId,
      provider_id: opt(formData.get("provider_id")),
      repair_date: repairDate,
      issue: String(formData.get("issue") || "").trim(),
      diagnosis: opt(formData.get("diagnosis")),
      repair_performed: opt(formData.get("repair_performed")),
      parts_replaced: opt(formData.get("parts_replaced")),
      technician_name: opt(formData.get("technician_name")),
      service_company: opt(formData.get("service_company")),
      contact_number: opt(formData.get("contact_number")),
      repair_cost: repairCost,
      labour_cost: labourCost,
      warranty_used: formData.get("warranty_used") === "on",
      follow_up_date: opt(formData.get("follow_up_date")),
      status: String(formData.get("status") || "reported"),
      notes: opt(formData.get("notes")),
    })
    .select("id")
    .single();

  if (error || !repair) throw new Error(error?.message || "Could not save repair");

  const total = (repairCost || 0) + (labourCost || 0);
  if (total > 0) {
    await supabase.from("expenses").insert({
      home_id: homeId,
      appliance_id: applianceId,
      repair_id: repair.id,
      category: "repairs",
      amount: total,
      expense_date: repairDate,
      description: String(formData.get("issue") || "Repair"),
    });
  }

  const status = String(formData.get("status") || "reported");
  if (status === "in_progress" || status === "reported") {
    await supabase
      .from("appliances")
      .update({ status: "under_repair" })
      .eq("id", applianceId);
  }
  if (status === "completed") {
    await supabase
      .from("appliances")
      .update({ status: "working" })
      .eq("id", applianceId);
  }

  revalidatePath("/repairs");
  revalidatePath(`/appliances/${applianceId}`);
  revalidatePath("/dashboard");
  revalidatePath("/expenses");
}
