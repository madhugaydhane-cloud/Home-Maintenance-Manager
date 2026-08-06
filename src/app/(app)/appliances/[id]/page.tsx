import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ApplianceForm } from "@/components/appliance-form";
import { Badge, Button, PageHeader, Panel } from "@/components/ui";
import { deleteAppliance, updateAppliance } from "@/lib/actions/appliances";
import {
  getAppliance,
  getDocuments,
  getExpenses,
  getHome,
  getRepairs,
  getRooms,
  getTasks,
} from "@/lib/data";
import {
  formatCurrency,
  formatDate,
  getWarrantyLabel,
} from "@/lib/utils";

export default async function ApplianceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const home = await getHome();
  if (!home) redirect("/onboarding");

  const appliance = await getAppliance(id);
  if (!appliance || appliance.home_id !== home.id) notFound();

  const [rooms, repairs, documents, expenses, tasks] = await Promise.all([
    getRooms(home.id),
    getRepairs(home.id, id),
    getDocuments(home.id, id),
    getExpenses(home.id),
    getTasks(home.id),
  ]);

  const applianceExpenses = expenses.filter((e) => e.appliance_id === id);
  const applianceTasks = tasks.filter((t) => t.appliance_id === id);
  const warranty = getWarrantyLabel(appliance.warranty_expiry);
  const totalSpend = applianceExpenses.reduce(
    (sum, e) => sum + Number(e.amount || 0),
    0,
  );

  async function updateAction(formData: FormData) {
    "use server";
    return updateAppliance(id, formData);
  }

  return (
    <div>
      <PageHeader
        title={appliance.name}
        description={[appliance.brand, appliance.category, appliance.rooms?.name]
          .filter(Boolean)
          .join(" · ")}
        actions={
          <>
            <Link href="/repairs">
              <Button>Add repair</Button>
            </Link>
            <Link href="/documents">
              <Button variant="secondary">Upload document</Button>
            </Link>
            <form action={deleteAppliance.bind(null, appliance.id)}>
              <Button type="submit" variant="danger">
                Delete
              </Button>
            </form>
          </>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <Badge tone={warranty.tone}>{warranty.label}</Badge>
        <Badge>
          {appliance.status.replaceAll("_", " ")}
        </Badge>
        <Badge tone="info">Spent {formatCurrency(totalSpend)}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel className="lg:col-span-1">
          <h2 className="font-display text-2xl">Overview</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-[var(--muted)]">Model</dt>
              <dd>{appliance.model_number || "—"}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Serial</dt>
              <dd>{appliance.serial_number || "—"}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Purchased</dt>
              <dd>{formatDate(appliance.purchase_date)}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Warranty ends</dt>
              <dd>{formatDate(appliance.warranty_expiry)}</dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Service every</dt>
              <dd>
                {appliance.service_frequency_months
                  ? `${appliance.service_frequency_months} months`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--muted)]">Customer care</dt>
              <dd>{appliance.customer_care_phone || "—"}</dd>
            </div>
          </dl>
        </Panel>

        <div className="space-y-6 lg:col-span-2">
          <Panel>
            <h2 className="mb-4 font-display text-2xl">Maintenance</h2>
            {applianceTasks.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">No tasks linked yet.</p>
            ) : (
              <ul className="space-y-2">
                {applianceTasks.slice(0, 5).map((task) => (
                  <li key={task.id} className="flex justify-between text-sm">
                    <span>{task.title}</span>
                    <span className="text-[var(--muted)]">
                      {formatDate(task.due_date)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel>
            <h2 className="mb-4 font-display text-2xl">Repairs</h2>
            {repairs.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">No repair history yet.</p>
            ) : (
              <ul className="space-y-3">
                {repairs.map((repair) => (
                  <li key={repair.id} className="rounded-xl bg-[var(--mist)]/60 px-3 py-3">
                    <p className="font-medium">
                      {formatDate(repair.repair_date)} · {repair.status.replaceAll("_", " ")}
                    </p>
                    <p className="text-sm text-[var(--muted)]">{repair.issue}</p>
                    {(repair.repair_cost || repair.labour_cost) && (
                      <p className="mt-1 text-sm">
                        {formatCurrency(
                          Number(repair.repair_cost || 0) +
                            Number(repair.labour_cost || 0),
                        )}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel>
            <h2 className="mb-4 font-display text-2xl">Documents</h2>
            {documents.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">No documents linked.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {documents.map((doc) => (
                  <li key={doc.id} className="flex justify-between gap-3">
                    <span>{doc.title}</span>
                    <span className="text-[var(--muted)]">{doc.document_type}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-4 font-display text-2xl">Edit details</h2>
        <ApplianceForm
          rooms={rooms}
          appliance={appliance}
          action={updateAction}
          submitLabel="Update appliance"
        />
      </div>
    </div>
  );
}
