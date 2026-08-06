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
import { createRepair } from "@/lib/actions/repairs";
import { getAppliances, getHome, getProviders, getRepairs } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function RepairsPage() {
  const home = await getHome();
  if (!home) redirect("/onboarding");

  const [repairs, appliances, providers] = await Promise.all([
    getRepairs(home.id),
    getAppliances(home.id),
    getProviders(home.id),
  ]);

  return (
    <div>
      <PageHeader
        title="Repair history"
        description="A complete timeline of issues, visits, and parts replaced."
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel>
          <h2 className="mb-4 font-display text-2xl">Timeline</h2>
          {repairs.length === 0 ? (
            <EmptyState
              title="No repairs logged"
              description="Record the next service visit so family members can see what was done."
            />
          ) : (
            <ol className="space-y-4">
              {repairs.map((repair) => (
                <li
                  key={repair.id}
                  className="relative rounded-2xl border border-[var(--line)] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">
                        {repair.appliances?.name || "Appliance"}
                      </p>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {formatDate(repair.repair_date)}
                        {repair.service_company
                          ? ` · ${repair.service_company}`
                          : ""}
                      </p>
                    </div>
                    <Badge>
                      {repair.status.replaceAll("_", " ")}
                    </Badge>
                  </div>
                  <p className="mt-3 text-sm">{repair.issue}</p>
                  {repair.repair_performed ? (
                    <p className="mt-2 text-sm text-[var(--muted)]">
                      {repair.repair_performed}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm">
                    {formatCurrency(
                      Number(repair.repair_cost || 0) +
                        Number(repair.labour_cost || 0),
                    )}
                    {repair.warranty_used ? " · Warranty used" : ""}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <Panel>
          <h2 className="mb-4 font-display text-2xl">Log a repair</h2>
          <form action={createRepair} className="space-y-4">
            <Field label="Appliance">
              <Select name="appliance_id" required defaultValue="">
                <option value="" disabled>
                  Select appliance
                </option>
                {appliances.map((appliance) => (
                  <option key={appliance.id} value={appliance.id}>
                    {appliance.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Repair date">
              <Input type="date" name="repair_date" required />
            </Field>
            <Field label="Issue reported">
              <Textarea name="issue" required rows={3} />
            </Field>
            <Field label="Diagnosis">
              <Textarea name="diagnosis" rows={2} />
            </Field>
            <Field label="Repair performed">
              <Textarea name="repair_performed" rows={2} />
            </Field>
            <Field label="Parts replaced">
              <Input name="parts_replaced" />
            </Field>
            <Field label="Technician name">
              <Input name="technician_name" />
            </Field>
            <Field label="Service company">
              <Input name="service_company" />
            </Field>
            <Field label="Saved provider">
              <Select name="provider_id" defaultValue="">
                <option value="">None</option>
                {providers.map((provider) => (
                  <option key={provider.id} value={provider.id}>
                    {provider.company_name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Contact number">
              <Input name="contact_number" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Repair cost (₹)">
                <Input type="number" name="repair_cost" min="0" />
              </Field>
              <Field label="Labour cost (₹)">
                <Input type="number" name="labour_cost" min="0" />
              </Field>
            </div>
            <Field label="Status">
              <Select name="status" defaultValue="reported">
                <option value="reported">Reported</option>
                <option value="inspected">Inspected</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
                <option value="follow_up">Follow-up</option>
              </Select>
            </Field>
            <Field label="Follow-up date">
              <Input type="date" name="follow_up_date" />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="warranty_used" />
              Warranty used
            </label>
            <Field label="Notes">
              <Textarea name="notes" rows={3} />
            </Field>
            <Button type="submit">Save repair record</Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
