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

export async function createProvider(formData: FormData) {
  const { supabase, homeId } = await requireHomeId();
  const tags = formData.getAll("tags").map(String);

  const { error } = await supabase.from("service_providers").insert({
    home_id: homeId,
    company_name: String(formData.get("company_name") || "").trim(),
    technician_name: opt(formData.get("technician_name")),
    phone: opt(formData.get("phone")),
    email: opt(formData.get("email")),
    address: opt(formData.get("address")),
    services_offered: opt(formData.get("services_offered")),
    appliances_supported: opt(formData.get("appliances_supported")),
    rating: formData.get("rating") ? Number(formData.get("rating")) : null,
    tags,
    notes: opt(formData.get("notes")),
  });

  if (error) throw new Error(error.message);
  revalidatePath("/providers");
}

export async function deleteProvider(providerId: string) {
  const { supabase } = await requireHomeId();
  const { error } = await supabase
    .from("service_providers")
    .delete()
    .eq("id", providerId);
  if (error) throw new Error(error.message);
  revalidatePath("/providers");
}
