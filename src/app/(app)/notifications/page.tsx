import { redirect } from "next/navigation";
import { Badge, Button, EmptyState, PageHeader, Panel } from "@/components/ui";
import {
  completeReminder,
  dismissReminder,
  snoozeReminder,
} from "@/lib/actions/reminders";
import { getHome, getReminders } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export default async function NotificationsPage() {
  const home = await getHome();
  if (!home) redirect("/onboarding");
  const reminders = await getReminders(home.id);
  const pending = reminders.filter((r) => r.status === "pending" || r.status === "snoozed");

  return (
    <div>
      <PageHeader
        title="Reminders"
        description="Service due dates, warranty alerts, and follow-ups — without noise."
      />

      <Panel>
        {pending.length === 0 ? (
          <EmptyState
            title="Inbox clear"
            description="Reminders appear automatically when you add warranties and service intervals."
          />
        ) : (
          <ul className="space-y-4">
            {pending.map((reminder) => (
              <li
                key={reminder.id}
                className="rounded-2xl border border-[var(--line)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{reminder.title}</p>
                    {reminder.message ? (
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {reminder.message}
                      </p>
                    ) : null}
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      Due {formatDate(reminder.due_at)}
                    </p>
                  </div>
                  <Badge tone={reminder.status === "snoozed" ? "warning" : "info"}>
                    {reminder.reminder_type.replaceAll("_", " ")}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <form action={completeReminder.bind(null, reminder.id)}>
                    <Button type="submit">Mark complete</Button>
                  </form>
                  <form action={snoozeReminder.bind(null, reminder.id, 3)}>
                    <Button type="submit" variant="secondary">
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
  );
}
