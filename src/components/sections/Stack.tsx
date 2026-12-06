import { skillGroups } from "@/content/profile";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-title" className="bg-graphite py-28 sm:py-36">
      <div className="container-page">
        <SectionHeading
          id="stack-title"
          title="Tools we use"
          intro="Picked because they are reliable and fit the job. Anything marked fundamentals means working knowledge, not deep expertise."
        />
        <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {skillGroups.map((g) => (
            <div key={g.title} className="border-t border-line-strong pt-5">
              <h3 className="font-semibold text-fg">{g.title}</h3>
              <ul className="mt-4 space-y-2 text-fg-muted">
                {g.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
