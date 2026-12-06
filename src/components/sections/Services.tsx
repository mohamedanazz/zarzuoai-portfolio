import Link from "next/link";
import { serviceCategories, services, type Service } from "@/content/services";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Plus } from "@/components/ui/Icons";

function ServiceRow({ s }: { s: Service }) {
  return (
    <li className="grid gap-4 border-t border-line py-8 md:grid-cols-12 md:gap-8">
      <div className="md:col-span-4">
        <h4 className="text-xl font-semibold leading-snug text-fg">
          <Link href={`/services/${s.slug}`} className="hover:text-cyan">{s.title}</Link>
        </h4>
      </div>
      <div className="md:col-span-8">
        <p className="max-w-2xl leading-relaxed text-fg-muted">{s.summary}</p>
        <ul className="mt-4 grid max-w-2xl gap-x-8 gap-y-1.5 text-[0.9375rem] text-fg/85 sm:grid-cols-2" aria-label="What it includes">
          {s.capabilities.map((c) => <li key={c}>{c}</li>)}
        </ul>

        <details className="group/d mt-4 max-w-2xl [&_summary::-webkit-details-marker]:hidden">
          <summary className="inline-flex cursor-pointer list-none items-center gap-2 text-[0.9375rem] text-cyan hover:text-cyan-soft">
            <Plus className="h-3.5 w-3.5 transition-transform duration-200 group-open/d:rotate-45" />
            Problems it solves and example uses
          </summary>
          <div className="mt-4 grid gap-6 text-[0.9375rem] sm:grid-cols-2">
            <div>
              <p className="font-medium text-fg">Problems it solves</p>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-fg-muted marker:text-fg-subtle">
                {s.problems.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>
            <div>
              <p className="font-medium text-fg">Example uses</p>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-fg-muted marker:text-fg-subtle">
                {s.useCases.map((u) => <li key={u}>{u}</li>)}
              </ul>
            </div>
          </div>
        </details>
      </div>
    </li>
  );
}

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="relative bg-graphite py-28 sm:py-36">
      <div className="container-page">
        <SectionHeading
          id="services-title"
          title="What we build"
          intro="Nine services in three groups, from one automated workflow to a full AI application. Each service has its own page with more detail."
        />

        <div className="mt-20 space-y-20">
          {serviceCategories.map((cat) => (
            <div key={cat.id}>
              <div className="max-w-2xl">
                <h3 id={`cat-${cat.id}`} className="text-[1.75rem] font-semibold tracking-tight text-fg">{cat.title}</h3>
                <p className="mt-3 leading-relaxed text-fg-muted">{cat.intro}</p>
              </div>
              <ul aria-labelledby={`cat-${cat.id}`} className="mt-8 border-b border-line">
                {services.filter((s) => s.category === cat.id).map((s) => <ServiceRow key={s.slug} s={s} />)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
