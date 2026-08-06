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
import { DocumentActions } from "@/components/document-actions";
import { uploadDocument } from "@/lib/actions/documents";
import { DOCUMENT_TYPES } from "@/lib/constants";
import { getAppliances, getDocuments, getHome } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export default async function DocumentsPage() {
  const home = await getHome();
  if (!home) redirect("/onboarding");

  const [documents, appliances] = await Promise.all([
    getDocuments(home.id),
    getAppliances(home.id),
  ]);

  return (
    <div>
      <PageHeader
        title="Bills & documents"
        description="Invoices, warranties, manuals, and receipts in one secure place."
      />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel>
          <h2 className="mb-4 font-display text-2xl">Library</h2>
          {documents.length === 0 ? (
            <EmptyState
              title="No documents uploaded"
              description="Upload purchase invoices and warranty cards so they are easy to find later."
            />
          ) : (
            <ul className="space-y-3">
              {documents.map((doc) => (
                <li
                  key={doc.id}
                  className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{doc.title}</p>
                      {doc.is_important ? <Badge tone="warning">Important</Badge> : null}
                    </div>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {DOCUMENT_TYPES.find((t) => t.value === doc.document_type)?.label ||
                        doc.document_type}
                      {doc.appliances?.name ? ` · ${doc.appliances.name}` : ""}
                      {doc.document_date ? ` · ${formatDate(doc.document_date)}` : ""}
                    </p>
                  </div>
                  <DocumentActions
                    documentId={doc.id}
                    storagePath={doc.storage_path}
                  />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <h2 className="mb-4 font-display text-2xl">Upload document</h2>
          <form action={uploadDocument} className="space-y-4">
            <Field label="Title">
              <Input name="title" required placeholder="Washing machine invoice" />
            </Field>
            <Field label="Document type">
              <Select name="document_type" defaultValue="invoice">
                {DOCUMENT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Linked appliance">
              <Select name="appliance_id" defaultValue="">
                <option value="">None</option>
                {appliances.map((appliance) => (
                  <option key={appliance.id} value={appliance.id}>
                    {appliance.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Document date">
              <Input type="date" name="document_date" />
            </Field>
            <Field label="File" hint="PDF or image, up to 10 MB.">
              <Input
                type="file"
                name="file"
                required
                accept="image/*,application/pdf"
              />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="is_important" />
              Mark as important
            </label>
            <Field label="Notes">
              <Textarea name="notes" rows={3} />
            </Field>
            <Button type="submit">Upload</Button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
