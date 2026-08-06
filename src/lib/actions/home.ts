"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export async function createHomeSetup(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const name = String(formData.get("name") || "").trim();
  const address = String(formData.get("address") || "").trim() || null;
  const roomsRaw = String(formData.get("rooms") || "");
  const rooms = roomsRaw
    .split("\n")
    .map((r) => r.trim())
    .filter(Boolean);

  if (!name) return { error: "Home name is required" };
  if (rooms.length === 0) return { error: "Add at least one room" };

  const { data: existing } = await supabase
    .from("homes")
    .select("id")
    .eq("owner_id", user.id)
    .limit(1)
    .maybeSingle();

  if (existing) {
    redirect("/dashboard");
  }

  const { data: home, error } = await supabase
    .from("homes")
    .insert({ owner_id: user.id, name, address })
    .select("id")
    .single();

  if (error || !home) {
    return { error: error?.message || "Could not create home" };
  }

  const roomRows = rooms.map((roomName, index) => ({
    home_id: home.id,
    name: roomName,
    sort_order: index,
  }));

  const { error: roomError } = await supabase.from("rooms").insert(roomRows);
  if (roomError) {
    return { error: roomError.message };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function addRoom(homeId: string, name: string) {
  const supabase = await createClient();
  const { data: rooms } = await supabase
    .from("rooms")
    .select("sort_order")
    .eq("home_id", homeId)
    .order("sort_order", { ascending: false })
    .limit(1);

  const sortOrder = (rooms?.[0]?.sort_order ?? -1) + 1;
  const { error } = await supabase.from("rooms").insert({
    home_id: homeId,
    name: name.trim(),
    sort_order: sortOrder,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/home");
}

export async function deleteRoom(roomId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("rooms").delete().eq("id", roomId);
  if (error) throw new Error(error.message);
  revalidatePath("/home");
}
