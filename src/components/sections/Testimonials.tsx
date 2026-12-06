import { testimonials } from "@/content/testimonials";
import { projects } from "@/content/projects";

/** Client quotes. Renders nothing until real, approved testimonials are added in content/testimonials.ts. */
export function Testimonials() {
  if (testimonials.length === 0) return null;
  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="py-28 sm:py-36">
      <div className="container-page">
        <h2 id="testimonials-title" className="display text-[2.75rem] text-fg sm:text-[4rem]">
          What clients say
        </h2>
        <div className={`mt-16 grid gap-16 ${testimonials.length > 1 ? "lg:grid-cols-2 lg:gap-20" : "max-w-3xl"}`}>
          {testimonials.map((t) => {
            const project = t.project ? projects.find((p) => p.id === t.project) : undefined;
            return (
              <figure key={`${t.name}-${t.company}`} className="border-l-2 border-cyan pl-6 sm:pl-8">
                <blockquote className="text-[1.375rem] leading-[1.45] text-fg sm:text-[1.5rem]">
                  <p>&ldquo;{t.quote}&rdquo;</p>
                </blockquote>
                <figcaption className="mt-6">
                  <span className="block font-semibold text-fg">{t.name}</span>
                  <span className="block text-fg-muted">
                    {t.role ? `${t.role}, ` : ""}
                    {t.company}
                  </span>
                  {project && (
                    <a href="#work" className="mt-2 inline-block text-sm text-cyan hover:text-cyan-soft">
                      Project: {project.title}
                    </a>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
