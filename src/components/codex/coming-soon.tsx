import { PageHeader } from "@/components/codex/bits";

export function ComingSoon({ title }: { title: string }) {
  return (
    <PageHeader eyebrow="The archive" title={title}>
      <p>Coming soon.</p>
    </PageHeader>
  );
}
