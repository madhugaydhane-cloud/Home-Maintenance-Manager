import { redirect } from "next/navigation";
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  PageHeader,
  Panel,
  Textarea,
} from "@/components/ui";
import { createProvider, deleteProvider } from "@/lib/actions/providers";
import { PROVIDER_TAGS } from "@/lib/constants";
import { getHome, getProviders } from "@/lib/data";

export default async function ProvidersPage() {
  const home = await getHome();
  if (!home) redirect("/onboarding");
  const providers = await getProviders(home.id);

  return (
    <div>
      <PageHeader
        title="Service providers"
        description="Keep technician contacts ready before the next breakdown."
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel>
          <h2 className="mb-4 font-display text-2xl">Your contacts</h2>
          {providers.length === 0 ? (
            <EmptyState
              title="No providers saved"
              description="Add authorised centres and trusted local technicians."
            />
          ) : (
            <ul className="space-y-3">
              {providers.map((provider) => (
                <li
                  key={provider.id}
                  className="rounded-2xl border border-[var(--line)] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{provider.company_name}</p>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {[provider.technician_name, provider.phone, provider.email]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <form action={deleteProvider.bind(null, provider.id)}>
                      <Button type="submit" variant="ghost">
                        Remove
                      </Button>
                    </form>
                  </div>
                  {provider.tags?.length ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {provider.tags.map((tag) => (
                        <Badge key={tag}>
                          {PROVIDER_TAGS.find((t) => t.value === tag)?.label || tag}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                  {provider.services_offered ? (
                    <p className="mt-3 text-sm text-[var(--muted)]">
                      {provider.services_offered}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <h2 className="mb-4 font-display text-2xl">Add provider</h2>
          <form action={createProvider} className="space-y-4">
            <Field label="Company name">
              <Input name="company_name" required placeholder="CoolAir Services" />
            </Field>
            <Field label="Technician name">
              <Input name="technician_name" />
            </Field>
            <Field label="Phone">
              <Input name="phone" />
            </Field>
            <Field label="Email">
              <Input name="email" type="email" />
            </Field>
            <Field label="Address">
              <Input name="address" />
            </Field>
            <Field label="Services offered">
              <Input name="services_offered" placeholder="AC gas refill, servicing" />
            </Field>
            <Field label="Appliances supported">
              <Input name="appliances_supported" placeholder="AC, refrigerator" />
            </Field>
            <Field label="Rating (0-5)">
              <Input type="number" name="rating" min="0" max="5" step="0.5" />
            </Field>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Tags</legend>
              <div className="space-y-2">
                {PROVIDER_TAGS.map((tag) => (
                  <label key={tag.value} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="tags" value={tag.value} />
                    {tag.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Notes">
              <Textarea name="notes" rows={3} />
            </Field>
            <Button type="submit">Save provider</Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
