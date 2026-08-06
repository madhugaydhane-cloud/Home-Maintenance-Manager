import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, EmptyState, PageHeader, Panel, StatTile, Button } from "@/components/ui";
import {
  formatCurrency,
  formatDate,
  greetingForNow,
} from "@/lib/utils";
import { getDashboardData, getHome, getProfile } from "@/lib/data";
import {
  completeReminder,
  dismissReminder,
  snoozeReminder,
} from "@/lib/actions/reminders";

export default async function DashboardPage() {
  const home = await getHome();
  if (!home) redirect("/onboarding");

  const [profile, data] = await Promise.all([
    getProfile(),
    getDashboardData(home.id),
  ]);

  return (
    <div>
      <PageHeader
        title={greetingForNow(profile?.full_name)}
        description="Here is what needs attention in your home."
        actions={
          <>
            <Link href="/appliances/new">
              <Button>Add appliance</Button>
            </Link>
            <Link href="/tasks">
              <Button variant="secondary">View tasks</Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatTile label="Appliances" value={data.stats.applianceCount} />
        <StatTile
          label="Due soon"
          value={data.stats.dueSoonCount}
          tone="warning"
        />
        <StatTile
          label="Overdue"
          value={data.stats.overdueCount}
          tone="danger"
        />
        <StatTile
          label="Warranty alerts"
          value={data.stats.warrantyExpiringCount}
          tone="warning"
        />
        <StatTile
          label="Spent this month"
          value={formatCurrency(data.stats.monthSpend)}
          hint={`${data.stats.completedThisMonth} tasks completed`}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Panel>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl">Needs attention</h2>
            <Badge tone="danger">Urgent first</Badge>
          </div>
          {data.needsAttention.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">
              Nothing urgent right now. You’re in good shape.
            </p>
          ) : (
            <ul className="space-y-3">
              {data.needsAttention.map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <Link
                    href={item.href}
                    className="flex items-start justify-between gap-3 rounded-xl bg-[var(--mist)]/70 px-3 py-3 transition hover:bg-[var(--mist)]"
                  >
                    <div>
                      <p className="font-medium text-[var(--ink)]">{item.title}</p>
                      <p className="text-sm text-[var(--muted)]">{item.detail}</p>
                    </div>
                    <Badge tone={item.tone}>
                      {item.tone === "danger" ? "Overdue" : "Due soon"}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl">Upcoming schedule</h2>
            <Link href="/tasks" className="text-sm text-[var(--teal)]">
              All tasks
            </Link>
          </div>
          {data.upcoming.length === 0 ? (
            <EmptyState
              title="No upcoming tasks"
              description="Add a maintenance schedule when you register an appliance."
              action={
                <Link href="/tasks">
                  <Button variant="secondary">Create a task</Button>
                </Link>
              }
            />
          ) : (
            <ul className="space-y-3">
              {data.upcoming.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium">{task.title}</p>
                    <p className="text-sm text-[var(--muted)]">
                      {task.appliances?.name
                        ? `${task.appliances.name} · `
                        : ""}
                      {formatDate(task.due_date)}
                    </p>
                  </div>
                  <Badge tone="info">Scheduled</Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <h2 className="mb-4 font-display text-2xl">Recent repairs</h2>
          {data.recentRepairs.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">
              Repair history will appear here once you log a service visit.
            </p>
          ) : (
            <ul className="space-y-3">
              {data.recentRepairs.map((repair) => (
                <li key={repair.id} className="rounded-xl bg-[var(--mist)]/60 px-3 py-3">
                  <p className="font-medium">
                    {repair.appliances?.name || "Appliance"} · {formatDate(repair.repair_date)}
                  </p>
                  <p className="text-sm text-[var(--muted)]">{repair.issue}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl">Reminders</h2>
            <Link href="/notifications" className="text-sm text-[var(--teal)]">
              View all
            </Link>
          </div>
          {data.pendingReminders.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No pending reminders.</p>
          ) : (
            <ul className="space-y-4">
              {data.pendingReminders.map((reminder) => (
                <li key={reminder.id} className="rounded-xl border border-[var(--line)] p-3">
                  <p className="font-medium">{reminder.title}</p>
                  {reminder.message ? (
                    <p className="mt-1 text-sm text-[var(--muted)]">{reminder.message}</p>
                  ) : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <form action={completeReminder.bind(null, reminder.id)}>
                      <Button type="submit" variant="secondary">
                        Done
                      </Button>
                    </form>
                    <form action={snoozeReminder.bind(null, reminder.id, 3)}>
                      <Button type="submit" variant="ghost">
                        Snooze 3 days
                      </Button>
                    </form>
                    <form action={dismissReminder.bind(null, reminder.id)}>
                      <Button type="submit" variant="ghost">
                        Dismiss
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
