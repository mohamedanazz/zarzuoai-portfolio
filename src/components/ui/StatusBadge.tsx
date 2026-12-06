import type { ProjectStatus } from "@/content/projects";

const dot: Record<ProjectStatus, string> = {
  "Business Project": "bg-ok",
  "Professional Experience": "bg-blue",
  "Working Prototype": "bg-warn",
  "Technical Demonstration": "bg-fg-subtle",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-fg-muted">
      <span className={`h-2 w-2 rounded-full ${dot[status]}`} aria-hidden="true" />
      {status}
    </span>
  );
}
