"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

async function requireHomeUser() {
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

export async function uploadDocument(formData: FormData) {
  const { supabase, homeId, userId } = await requireHomeUser();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Choose a file to upload");
  }

  const title = String(formData.get("title") || file.name).trim();
  const documentType = String(formData.get("document_type") || "other");
  const applianceId = opt(formData.get("appliance_id"));
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `${userId}/${homeId}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from("home-docs")
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) throw new Error(uploadError.message);

  const { error } = await supabase.from("documents").insert({
    home_id: homeId,
    appliance_id: applianceId,
    title,
    document_type: documentType,
    storage_path: storagePath,
    file_name: file.name,
    mime_type: file.type || null,
    file_size: file.size,
    document_date: opt(formData.get("document_date")),
    is_important: formData.get("is_important") === "on",
    notes: opt(formData.get("notes")),
  });

  if (error) throw new Error(error.message);

  revalidatePath("/documents");
  if (applianceId) revalidatePath(`/appliances/${applianceId}`);
}

export async function getDocumentSignedUrl(storagePath: string) {
  const { supabase } = await requireHomeUser();
  const { data, error } = await supabase.storage
    .from("home-docs")
    .createSignedUrl(storagePath, 60 * 10);
  if (error) return { error: error.message };
  return { url: data.signedUrl };
}

export async function deleteDocument(documentId: string, storagePath: string) {
  const { supabase } = await requireHomeUser();
  await supabase.storage.from("home-docs").remove([storagePath]);
  const { error } = await supabase.from("documents").delete().eq("id", documentId);
  if (error) return { error: error.message };
  revalidatePath("/documents");
  return { success: true };
}
