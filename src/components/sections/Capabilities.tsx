import { SectionHeading } from "@/components/ui/SectionHeading";

const principles = [
  {
    title: "Built around your workflow",
    text: "We start from the process you run today — who does what, in which tools — and automate the parts that are repetitive, not the parts that need judgement.",
  },
  {
    title: "Grounded and controllable",
    text: "Assistants answer from your own sources with citations. Agents act within defined permissions, with human approval where an action carries risk.",
  },
  {
    title: "Engineered to be maintained",
    text: "Typed APIs, version control, logging and documentation. The system should be understandable by whoever looks after it next.",
  },
];

const outcomes = [
  "Automate repetitive operations",
  "Improve customer support",
  "Make company knowledge accessible",
  "Build intelligent applications",
  "Connect existing software systems",
  "Deploy and maintain AI infrastructure",
];

const audiences = [
  { who: "Startup founders", what: "AI products, MVPs and intelligent automation" },
  { who: "SMEs & local businesses", what: "Less manual work, smoother operations" },
  { who: "Growing & established companies", what: "AI integrations, internal assistants, backends" },
  { who: "Marketing & digital agencies", what: "A technical partner for AI delivery" },
];

export function Capabilities() {
  return (
    <section id="approach" aria-labelledby="approach-title" className="relative py-28 sm:py-36">
      <div className="container-page">
        <SectionHeading
          id="approach-title"
          title="How we think about AI"
          intro="The model is rarely the hard part. The value comes from connecting it to the right data and tools, with limits your team can trust."
        />

        <div className="mt-20 grid gap-12 md:grid-cols-3 md:gap-10">
          {principles.map((p) => (
            <div key={p.title} className="border-t border-line-strong pt-6">
              <h3 className="text-xl font-semibold text-fg">{p.title}</h3>
              <p className="mt-3 leading-relaxed text-fg-muted">{p.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-24 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h3 className="text-xl font-semibold text-fg">What clients usually want</h3>
            <ul className="mt-5 space-y-2.5 text-lg text-fg-muted">
              {outcomes.map((o) => <li key={o}>{o}</li>)}
            </ul>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h3 className="text-xl font-semibold text-fg">Who we work with</h3>
            <dl className="mt-5 grid gap-x-10 gap-y-6 sm:grid-cols-2">
              {audiences.map((a) => (
                <div key={a.who}>
                  <dt className="font-medium text-fg">{a.who}</dt>
                  <dd className="mt-1 leading-relaxed text-fg-muted">{a.what}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
