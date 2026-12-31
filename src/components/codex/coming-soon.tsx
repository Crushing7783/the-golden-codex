import type { ErrorComponentProps } from "@tanstack/react-router";

import { PageHeader } from "@/components/codex/bits";

export function ComingSoon({ title }: { title: string }) {
  return (
    <PageHeader eyebrow="The archive" title={title}>
      <p>Coming soon.</p>
    </PageHeader>
  );
}

export function MissingEntry({ title }: { title: string }) {
  return (
    <PageHeader eyebrow="The archive" title={title}>
      <p>It may have been moved or never written.</p>
    </PageHeader>
  );
}

export function EntryError({ reset }: ErrorComponentProps) {
  return (
    <PageHeader eyebrow="The archive" title="This page didn't load">
      <button type="button" onClick={reset} className="text-primary underline underline-offset-4">
        Try again
      </button>
    </PageHeader>
  );
}
