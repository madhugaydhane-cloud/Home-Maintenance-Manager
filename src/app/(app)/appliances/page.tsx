import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge, Button, EmptyState, PageHeader, Panel } from "@/components/ui";
import { getAppliances, getHome } from "@/lib/data";
import { formatDate, getWarrantyLabel } from "@/lib/utils";

export default async function AppliancesPage() {
  const home = await getHome();
  if (!home) redirect("/onboarding");
  const appliances = await getAppliances(home.id);

  return (
    <div>
      <PageHeader
        title="Appliances"
        description="Every product in your home, with warranty and service context."
        actions={
          <Link href="/appliances/new">
            <Button>Add appliance</Button>
          </Link>
        }
      />

      {appliances.length === 0 ? (
        <EmptyState
          title="No appliances yet"
          description="Add your first appliance to start tracking warranties, invoices, and maintenance."
          action={
            <Link href="/appliances/new">
              <Button>Add your first appliance</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {appliances.map((appliance) => {
            const warranty = getWarrantyLabel(appliance.warranty_expiry);
            return (
              <Link key={appliance.id} href={`/appliances/${appliance.id}`}>
                <Panel className="h-full transition hover:ring-[var(--teal)]/40">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl">{appliance.name}</h2>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {[appliance.brand, appliance.category, appliance.rooms?.name]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <Badge tone={warranty.tone}>{warranty.label}</Badge>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-[var(--muted)]">Model</dt>
                      <dd>{appliance.model_number || "—"}</dd>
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
                      <dt className="text-[var(--muted)]">Status</dt>
                      <dd className="capitalize">
                        {appliance.status.replaceAll("_", " ")}
                      </dd>
                    </div>
                  </dl>
                </Panel>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
