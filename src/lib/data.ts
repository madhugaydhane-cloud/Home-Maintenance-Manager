import { addDays, format, parseISO, startOfDay, startOfMonth } from "date-fns";
import { createClient } from "@/lib/supabase/server";
import type {
  Appliance,
  Document,
  Expense,
  Home,
  MaintenanceTask,
  Profile,
  Reminder,
  RepairRecord,
  Room,
  ServiceProvider,
} from "@/lib/types";

export async function getSessionUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const user = await getSessionUser();
  if (!user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  return data;
}

export async function getHome(): Promise<Home | null> {
  const supabase = await createClient();
  const user = await getSessionUser();
  if (!user) return null;
  const { data } = await supabase
    .from("homes")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  return data;
}

export async function getRooms(homeId: string): Promise<Room[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("rooms")
    .select("*")
    .eq("home_id", homeId)
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getAppliances(homeId: string): Promise<Appliance[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("appliances")
    .select("*, rooms(id, name)")
    .eq("home_id", homeId)
    .order("created_at", { ascending: false });
  return (data as Appliance[]) ?? [];
}

export async function getAppliance(id: string): Promise<Appliance | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("appliances")
    .select("*, rooms(id, name)")
    .eq("id", id)
    .maybeSingle();
  return data as Appliance | null;
}

export async function getTasks(homeId: string): Promise<MaintenanceTask[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("maintenance_tasks")
    .select("*, appliances(id, name, brand)")
    .eq("home_id", homeId)
    .order("due_date", { ascending: true });
  return (data as MaintenanceTask[]) ?? [];
}

export async function getRepairs(homeId: string, applianceId?: string): Promise<RepairRecord[]> {
  const supabase = await createClient();
  let query = supabase
    .from("repair_records")
    .select("*, appliances(id, name, brand)")
    .eq("home_id", homeId)
    .order("repair_date", { ascending: false });
  if (applianceId) query = query.eq("appliance_id", applianceId);
  const { data } = await query;
  return (data as RepairRecord[]) ?? [];
}

export async function getProviders(homeId: string): Promise<ServiceProvider[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("service_providers")
    .select("*")
    .eq("home_id", homeId)
    .order("company_name", { ascending: true });
  return data ?? [];
}

export async function getDocuments(homeId: string, applianceId?: string): Promise<Document[]> {
  const supabase = await createClient();
  let query = supabase
    .from("documents")
    .select("*, appliances(id, name)")
    .eq("home_id", homeId)
    .order("created_at", { ascending: false });
  if (applianceId) query = query.eq("appliance_id", applianceId);
  const { data } = await query;
  return (data as Document[]) ?? [];
}

export async function getExpenses(homeId: string): Promise<Expense[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("expenses")
    .select("*, appliances(id, name)")
    .eq("home_id", homeId)
    .order("expense_date", { ascending: false });
  return (data as Expense[]) ?? [];
}

export async function getReminders(homeId: string): Promise<Reminder[]> {
  const supabase = await createClient();
  const user = await getSessionUser();
  if (!user) return [];
  const { data } = await supabase
    .from("reminders")
    .select("*")
    .eq("home_id", homeId)
    .eq("user_id", user.id)
    .neq("status", "dismissed")
    .order("due_at", { ascending: true });
  return data ?? [];
}

export async function getDashboardData(homeId: string) {
  const [appliances, tasks, repairs, expenses, reminders] = await Promise.all([
    getAppliances(homeId),
    getTasks(homeId),
    getRepairs(homeId),
    getExpenses(homeId),
    getReminders(homeId),
  ]);

  const today = startOfDay(new Date());
  const soon = addDays(today, 7);
  const monthStart = startOfMonth(today);

  const openTasks = tasks.filter((t) => !["completed", "skipped"].includes(t.status));
  const overdueTasks = openTasks.filter((t) => parseISO(t.due_date) < today);
  const dueSoonTasks = openTasks.filter((t) => {
    const due = parseISO(t.due_date);
    return due >= today && due <= soon;
  });

  const warrantiesExpiring = appliances.filter((a) => {
    if (!a.warranty_expiry) return false;
    const expiry = parseISO(a.warranty_expiry);
    return expiry >= today && expiry <= addDays(today, 30);
  });

  const expiredWarranties = appliances.filter((a) => {
    if (!a.warranty_expiry) return false;
    return parseISO(a.warranty_expiry) < today;
  });

  const monthSpend = expenses
    .filter((e) => parseISO(e.expense_date) >= monthStart)
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const completedThisMonth = tasks.filter(
    (t) =>
      t.status === "completed" &&
      t.completed_at &&
      parseISO(t.completed_at) >= monthStart,
  ).length;

  const needsAttention = [
    ...overdueTasks.map((t) => ({
      id: t.id,
      kind: "task" as const,
      title: t.title,
      detail: `Overdue since ${format(parseISO(t.due_date), "d MMM")}`,
      tone: "danger" as const,
      href: "/tasks",
    })),
    ...dueSoonTasks.map((t) => ({
      id: t.id,
      kind: "task" as const,
      title: t.title,
      detail: `Due ${format(parseISO(t.due_date), "d MMM")}`,
      tone: "warning" as const,
      href: "/tasks",
    })),
    ...warrantiesExpiring.map((a) => ({
      id: a.id,
      kind: "warranty" as const,
      title: `${a.name} warranty`,
      detail: `Expires ${format(parseISO(a.warranty_expiry!), "d MMM yyyy")}`,
      tone: "warning" as const,
      href: `/appliances/${a.id}`,
    })),
    ...expiredWarranties.slice(0, 3).map((a) => ({
      id: a.id,
      kind: "warranty" as const,
      title: `${a.name} warranty expired`,
      detail: `Expired ${format(parseISO(a.warranty_expiry!), "d MMM yyyy")}`,
      tone: "danger" as const,
      href: `/appliances/${a.id}`,
    })),
  ].slice(0, 8);

  const upcoming = openTasks
    .filter((t) => parseISO(t.due_date) >= today)
    .slice(0, 6);

  const recentRepairs = repairs.slice(0, 5);
  const pendingReminders = reminders.filter((r) => r.status === "pending").slice(0, 6);

  return {
    appliances,
    tasks,
    repairs,
    expenses,
    reminders,
    stats: {
      applianceCount: appliances.length,
      dueSoonCount: dueSoonTasks.length,
      overdueCount: overdueTasks.length,
      warrantyExpiringCount: warrantiesExpiring.length + expiredWarranties.length,
      monthSpend,
      completedThisMonth,
    },
    needsAttention,
    upcoming,
    recentRepairs,
    pendingReminders,
  };
}
