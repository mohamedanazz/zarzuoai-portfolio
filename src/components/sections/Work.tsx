import Image from "next/image";
import { experiments, projects, statusDescriptions, type Project, type ProjectStatus } from "@/content/projects";
import { ProjectDiagram } from "@/components/work/Diagrams";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ArrowUpRight } from "@/components/ui/Icons";

function Visual({ p }: { p: Project }) {
  const v = p.visual;
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-[var(--radius-card)] bg-charcoal">
      {v.kind === "screenshot" ? (
        <>
          <Image
            src={v.src}
            alt={v.alt}
            width={v.width}
            height={v.height}
            sizes="(min-width: 1024px) 600px, 100vw"
            className="h-full w-full object-cover object-top"
          />
        </>
      ) : (
        <div className="absolute inset-0 p-4 sm:p-6">
          <ProjectDiagram kind={v.diagram} />
        </div>
      )}
    </div>
  );
}

function ProjectRow({ p, i }: { p: Project; i: number }) {
  const flip = i % 2 === 1;
  return (
    <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
      <div className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`}>
        <Visual p={p} />
      </div>
      <div className={`lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
        <StatusBadge status={p.status} />
        <h3 className="mt-4 text-[2rem] font-semibold leading-tight tracking-tight text-fg">{p.title}</h3>
        <p className="mt-2 text-fg-subtle">{p.context}</p>
        <p className="mt-4 leading-relaxed text-fg-muted">{p.summary}</p>

        <dl className="mt-6 grid gap-5 text-sm">
          <div>
            <dt className="font-medium text-fg">My role</dt>
            <dd className="mt-1.5 text-fg-muted">{p.role.join(", ")}</dd>
          </div>
          <div>
            <dt className="font-medium text-fg">What it does</dt>
            <dd>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-fg-muted marker:text-fg-subtle">
                {p.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </dd>
          </div>
        </dl>

        <p className="mt-6 text-sm text-fg-subtle">
          <span className="sr-only">Technologies: </span>
          {p.stack.join(", ")}
        </p>

        {p.note && <p className="mt-4 text-sm leading-relaxed text-fg-subtle">{p.note}</p>}

        {p.link && (
          <a
            href={p.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-cyan hover:text-cyan-soft"
          >
            {p.link.label} <ArrowUpRight className="h-4 w-4" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
    </article>
  );
}

export function Work() {
  const statuses = Object.keys(statusDescriptions) as ProjectStatus[];
  return (
    <section id="work" aria-labelledby="work-title" className="relative py-28 sm:py-36">
      <div className="container-page">
        <SectionHeading
          id="work-title"
          title="Work so far"
          intro="One live business project, infrastructure work on an existing platform, and technical builds. Each one is marked with its real status."
        />

        <dl className="mt-10 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {statuses.map((s) => (
            <div key={s}>
              <dt><StatusBadge status={s} /></dt>
              <dd className="mt-1 pl-4 text-fg-subtle">{statusDescriptions[s]}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-20 space-y-24 sm:space-y-32">
          {projects.map((p, i) => <ProjectRow key={p.id} p={p} i={i} />)}
        </div>

        <div className="mt-28 grid gap-12 border-t border-line pt-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h3 className="text-xl font-semibold text-fg">Smaller experiments</h3>
            {experiments.map((x) => (
              <article key={x.title} className="mt-6">
                <h4 className="text-lg font-medium text-fg">{x.title}</h4>
                <p className="mt-1"><StatusBadge status={x.status} /></p>
                <p className="mt-2 max-w-xl leading-relaxed text-fg-muted">{x.summary}</p>
                <p className="mt-2 text-sm text-fg-subtle">{x.stack.join(", ")}</p>
              </article>
            ))}
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <h3 className="text-xl font-semibold text-fg">Have a similar problem?</h3>
            <p className="mt-3 leading-relaxed text-fg-muted">
              Describe what you want to automate or build. We will tell you honestly whether AI is the right tool for it.
            </p>
            <a href="#contact" className="mt-4 inline-block font-medium text-cyan hover:text-cyan-soft">Describe your project</a>
          </div>
        </div>
      </div>
    </section>
  );
}
