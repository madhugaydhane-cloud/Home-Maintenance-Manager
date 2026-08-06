import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getHome, getProfile, getSessionUser } from "@/lib/data";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [profile, home] = await Promise.all([getProfile(), getHome()]);

  return (
    <AppShell homeName={home?.name} userName={profile?.full_name || user.email}>
      {children}
    </AppShell>
  );
}
