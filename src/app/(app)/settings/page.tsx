import { redirect } from "next/navigation";
import { PageHeader, Panel, Badge } from "@/components/ui";
import { signOut } from "@/lib/actions/auth";
import { Button } from "@/components/ui";
import { getHome, getProfile, getSessionUser } from "@/lib/data";

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const [profile, home] = await Promise.all([getProfile(), getHome()]);

  return (
    <div>
      <PageHeader
        title="Profile & settings"
        description="Account details and MVP privacy defaults."
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Panel>
          <h2 className="font-display text-2xl">Account</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-[var(--muted)]">Name</dt>
              <dd>{profile?.full_name || "—"}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Home</dt>
              <dd>{home?.name || "Not set up"}</dd>
            </div>
          </dl>
          <form action={signOut} className="mt-6">
            <Button type="submit" variant="secondary">
              Sign out
            </Button>
          </form>
        </Panel>

        <Panel>
          <h2 className="font-display text-2xl">Privacy</h2>
          <ul className="mt-4 space-y-3 text-sm text-[var(--muted)]">
            <li>Documents are stored in a private Supabase bucket.</li>
            <li>Row Level Security limits data to your account.</li>
            <li>Service providers cannot see your records unless you share them.</li>
            <li>You can delete documents and appliances at any time.</li>
          </ul>
          <div className="mt-5">
            <Badge tone="info">MVP scope</Badge>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Family collaboration, multiple homes, and AI invoice scanning are planned
              for later releases.
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
