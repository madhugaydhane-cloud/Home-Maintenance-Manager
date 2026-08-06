"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addMonths, format, parseISO, subDays } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import { calculateWarrantyExpiry } from "@/lib/utils";
import { WARRANTY_REMINDER_DAYS } from "@/lib/constants";

async function requireUserHome() {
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
  return { supabase, user, homeId: home.id as string };
}

function parseOptionalNumber(value: FormDataEntryValue | null) {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseOptionalString(value: FormDataEntryValue | null) {
  const s = String(value ?? "").trim();
  return s || null;
}

async function createWarrantyReminders(
  supabase: Awaited<ReturnType<typeof createClient>>,
  args: {
    homeId: string;
    userId: string;
    applianceId: string;
    applianceName: string;
    warrantyExpiry: string;
  },
) {
  const rows = WARRANTY_REMINDER_DAYS.map((days) => {
    const due = days === 0
      ? parseISO(args.warrantyExpiry)
      : subDays(parseISO(args.warrantyExpiry), days);
    const title =
      days === 0
        ? `${args.applianceName} warranty expires today`
        : `${args.applianceName} warranty expires in ${days} days`;
    return {
      home_id: args.homeId,
      user_id: args.userId,
      appliance_id: args.applianceId,
      title,
      message: `Your ${args.applianceName} warranty expires on ${format(parseISO(args.warrantyExpiry), "d MMMM yyyy")}. Review the appliance before the warranty ends.`,
      reminder_type: "warranty_expiry" as const,
      due_at: due.toISOString(),
      status: "pending" as const,
    };
  });

  await supabase.from("reminders").insert(rows);
}

async function createServiceTask(
  supabase: Awaited<ReturnType<typeof createClient>>,
  args: {
    homeId: string;
    applianceId: string;
    applianceName: string;
    serviceMonths: number;
    baseDate: string | null;
  },
) {
  const base = args.baseDate ? parseISO(args.baseDate) : new Date();
  const due = addMonths(base, args.serviceMonths);
  await supabase.from("maintenance_tasks").insert({
    home_id: args.homeId,
    appliance_id: args.applianceId,
    title: `${args.applianceName} maintenance`,
    due_date: format(due, "yyyy-MM-dd"),
    frequency_months: args.serviceMonths,
    priority: "medium",
    status: "upcoming",
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("reminders").insert({
    home_id: args.homeId,
    user_id: user.id,
    appliance_id: args.applianceId,
    title: `${args.applianceName} maintenance is due soon`,
    message: `${args.applianceName} maintenance is due on ${format(due, "d MMMM yyyy")}.`,
    reminder_type: "service_due",
    due_at: subDays(due, 7).toISOString(),
    status: "pending",
  });
}

export async function createAppliance(formData: FormData) {
  const { supabase, user, homeId } = await requireUserHome();

  const name = String(formData.get("name") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const purchaseDate = parseOptionalString(formData.get("purchase_date"));
  const warrantyMonths = parseOptionalNumber(formData.get("warranty_months"));
  const warrantyExpiry = calculateWarrantyExpiry(purchaseDate, warrantyMonths);
  const serviceMonths = parseOptionalNumber(formData.get("service_frequency_months"));

  const payload = {
    home_id: homeId,
    name,
    category,
    brand: parseOptionalString(formData.get("brand")),
    model_number: parseOptionalString(formData.get("model_number")),
    serial_number: parseOptionalString(formData.get("serial_number")),
    room_id: parseOptionalString(formData.get("room_id")),
    purchase_date: purchaseDate,
    purchase_price: parseOptionalNumber(formData.get("purchase_price")),
    seller: parseOptionalString(formData.get("seller")),
    installation_date: parseOptionalString(formData.get("installation_date")),
    warranty_months: warrantyMonths,
    warranty_expiry: warrantyExpiry,
    service_frequency_months: serviceMonths,
    customer_care_phone: parseOptionalString(formData.get("customer_care_phone")),
    notes: parseOptionalString(formData.get("notes")),
    condition: parseOptionalString(formData.get("condition")),
    status: String(formData.get("status") || "working"),
  };

  if (!name || !category) {
    return { error: "Name and category are required" };
  }

  const { data: appliance, error } = await supabase
    .from("appliances")
    .insert(payload)
    .select("id, name")
    .single();

  if (error || !appliance) {
    return { error: error?.message || "Could not create appliance" };
  }

  if (purchaseDate && payload.purchase_price) {
    await supabase.from("expenses").insert({
      home_id: homeId,
      appliance_id: appliance.id,
      category: "purchase",
      amount: payload.purchase_price,
      expense_date: purchaseDate,
      description: `Purchase of ${name}`,
    });
  }

  if (warrantyExpiry) {
    await createWarrantyReminders(supabase, {
      homeId,
      userId: user.id,
      applianceId: appliance.id,
      applianceName: appliance.name,
      warrantyExpiry,
    });
  }

  if (serviceMonths) {
    await createServiceTask(supabase, {
      homeId,
      applianceId: appliance.id,
      applianceName: appliance.name,
      serviceMonths,
      baseDate: payload.installation_date || purchaseDate,
    });
  }

  revalidatePath("/appliances");
  revalidatePath("/dashboard");
  redirect(`/appliances/${appliance.id}`);
}

export async function updateAppliance(applianceId: string, formData: FormData) {
  const { supabase } = await requireUserHome();

  const purchaseDate = parseOptionalString(formData.get("purchase_date"));
  const warrantyMonths = parseOptionalNumber(formData.get("warranty_months"));
  const warrantyExpiry = calculateWarrantyExpiry(purchaseDate, warrantyMonths);

  const { error } = await supabase
    .from("appliances")
    .update({
      name: String(formData.get("name") || "").trim(),
      category: String(formData.get("category") || "").trim(),
      brand: parseOptionalString(formData.get("brand")),
      model_number: parseOptionalString(formData.get("model_number")),
      serial_number: parseOptionalString(formData.get("serial_number")),
      room_id: parseOptionalString(formData.get("room_id")),
      purchase_date: purchaseDate,
      purchase_price: parseOptionalNumber(formData.get("purchase_price")),
      seller: parseOptionalString(formData.get("seller")),
      installation_date: parseOptionalString(formData.get("installation_date")),
      warranty_months: warrantyMonths,
      warranty_expiry: warrantyExpiry,
      service_frequency_months: parseOptionalNumber(
        formData.get("service_frequency_months"),
      ),
      customer_care_phone: parseOptionalString(formData.get("customer_care_phone")),
      notes: parseOptionalString(formData.get("notes")),
      condition: parseOptionalString(formData.get("condition")),
      status: String(formData.get("status") || "working"),
    })
    .eq("id", applianceId);

  if (error) return { error: error.message };

  revalidatePath(`/appliances/${applianceId}`);
  revalidatePath("/appliances");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteAppliance(applianceId: string) {
  const { supabase } = await requireUserHome();
  const { error } = await supabase.from("appliances").delete().eq("id", applianceId);
  if (error) throw new Error(error.message);
  revalidatePath("/appliances");
  revalidatePath("/dashboard");
  redirect("/appliances");
}
