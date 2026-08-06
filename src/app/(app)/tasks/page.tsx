import { redirect } from "next/navigation";
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Panel,
  Select,
  Textarea,
} from "@/components/ui";
import { completeTask, createTask, skipTask } from "@/lib/actions/tasks";
import { TASK_PRIORITIES } from "@/lib/constants";
import { getAppliances, getHome, getProviders, getTasks } from "@/lib/data";
import { formatDate, getTaskUrgency } from "@/lib/utils";

export default async function TasksPage() {
  const home = await getHome();
  if (!home) redirect("/onboarding");

  const [tasks, appliances, providers] = await Promise.all([
    getTasks(home.id),
    getAppliances(home.id),
    getProviders(home.id),
  ]);

  const openTasks = tasks.filter((t) => !["completed", "skipped"].includes(t.status));
  const doneTasks = tasks.filter((t) => ["completed", "skipped"].includes(t.status));

  return (
    <div>
      <PageHeader
        title="Maintenance tasks"
        description="One-time, recurring, and seasonal work for your home."
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel>
          <h2 className="mb-4 font-display text-2xl">Upcoming</h2>
          {openTasks.length === 0 ? (
            <EmptyState
              title="No open tasks"
              description="Create a task or add a service interval on an appliance."
            />
          ) : (
            <ul className="space-y-3">
              {openTasks.map((task) => {
                const urgency = getTaskUrgency(task.due_date, task.status);
                return (
                  <li
                    key={task.id}
                    className="rounded-2xl border border-[var(--line)] p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {task.appliances?.name
                            ? `${task.appliances.name} · `
                            : ""}
                          Due {formatDate(task.due_date)}
                        </p>
                      </div>
                      <Badge tone={urgency.tone}>{urgency.label}</Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <form action={completeTask.bind(null, task.id)}>
                        <Button type="submit">Mark complete</Button>
                      </form>
                      <form action={skipTask.bind(null, task.id)}>
                        <Button type="submit" variant="ghost">
                          Skip
                        </Button>
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {doneTasks.length > 0 ? (
            <div className="mt-8">
              <h3 className="mb-3 font-medium text-[var(--muted)]">Recently completed</h3>
              <ul className="space-y-2 text-sm">
                {doneTasks.slice(0, 5).map((task) => (
                  <li key={task.id} className="flex justify-between gap-3">
                    <span>{task.title}</span>
                    <Badge tone="success">{task.status}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </Panel>

        <Panel>
          <h2 className="mb-4 font-display text-2xl">Add task</h2>
          <form action={createTask} className="space-y-4">
            <Field label="Task name">
              <Input name="title" required placeholder="AC filter cleaning" />
            </Field>
            <Field label="Appliance">
              <Select name="appliance_id" defaultValue="">
                <option value="">No appliance</option>
                {appliances.map((appliance) => (
                  <option key={appliance.id} value={appliance.id}>
                    {appliance.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Due date">
              <Input type="date" name="due_date" required />
            </Field>
            <Field label="Repeat every (months)">
              <Input type="number" name="frequency_months" min="1" />
            </Field>
            <Field label="Priority">
              <Select name="priority" defaultValue="medium">
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Service provider">
              <Select name="provider_id" defaultValue="">
                <option value="">None</option>
                {providers.map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.company_name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Estimated cost (₹)">
              <Input type="number" name="estimated_cost" min="0" />
            </Field>
            <Field label="Notes">
              <Textarea name="notes" rows={3} />
            </Field>
            <Button type="submit">Create task</Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
