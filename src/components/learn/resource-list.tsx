import { ExternalLink } from "lucide-react";

export interface ResourceLink {
  title: string;
  url: string;
  kind?: "article" | "video" | "docs" | "book";
}

export function ResourceList({ resources }: { resources: ResourceLink[] }) {
  if (resources.length === 0) return null;

  return (
    <section aria-labelledby="lesson-resources-heading" className="mt-8 space-y-3">
      <h2 id="lesson-resources-heading" className="text-lg font-bold text-fg">
        Further Reading
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {resources.map((resource) => (
          <li key={resource.url}>
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-4 py-3 text-sm font-medium text-fg transition-colors hover:border-accent hover:text-accent"
            >
              <span className="truncate">{resource.title}</span>
              <span className="flex shrink-0 items-center gap-1.5 text-xs text-fg-muted">
                {resource.kind && <span className="capitalize">{resource.kind}</span>}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
