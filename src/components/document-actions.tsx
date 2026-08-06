"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui";
import { deleteDocument, getDocumentSignedUrl } from "@/lib/actions/documents";

export function DocumentActions({
  documentId,
  storagePath,
}: {
  documentId: string;
  storagePath: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      <Button
        type="button"
        variant="secondary"
        disabled={pending}
        onClick={() => {
          startTransition(async () => {
            const result = await getDocumentSignedUrl(storagePath);
            if (result.url) window.open(result.url, "_blank", "noopener,noreferrer");
          });
        }}
      >
        Open
      </Button>
      <Button
        type="button"
        variant="ghost"
        disabled={pending}
        onClick={() => {
          startTransition(async () => {
            await deleteDocument(documentId, storagePath);
          });
        }}
      >
        Delete
      </Button>
    </div>
  );
}
