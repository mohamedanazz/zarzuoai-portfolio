import { site } from "@/lib/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="py-28 sm:py-36">
      <div className="container-page grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionHeading id="about-title" title="Who's behind it" />
          <div className="mt-8 space-y-5 text-[1.0625rem] leading-relaxed text-fg-muted">
            <p>
              ZarzuoAI helps businesses work out where AI genuinely helps, and then builds it. That usually means
              connecting language models to real data and real tools: an assistant that answers from your documents, an
              agent that operates a system on request, or an automation that removes a manual step from your day.
            </p>
            <p>
              We prototype before we promise, explain trade-offs in plain language, and design systems so that a person
              stays in control where it matters. Nothing on this site is an invented result; every project shows its
              real status.
            </p>
          </div>
        </div>

        <div id="founder" className="lg:col-span-5 lg:col-start-8">
          <div className="card-surface p-8 sm:p-10">
            <h3 className="text-[1.75rem] font-semibold tracking-tight text-fg">{site.founder.name}</h3>
            <p className="mt-2 text-fg-muted">{site.founder.title}, {site.location}</p>
            <p className="mt-6 leading-relaxed text-fg-muted">
              Mohamed works across LLM applications, retrieval-augmented generation, workflow automation and Python
              backends. He founded ZarzuoAI to build AI systems that are practical to run and honest about what they can
              do. His rule: understand the problem first, build the smallest thing that proves it works, and make it
              reliable before making it bigger.
            </p>
            <div className="mt-8">
              <LinkButton href={site.contact.calendly} variant="secondary">Book a call with Mohamed</LinkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
