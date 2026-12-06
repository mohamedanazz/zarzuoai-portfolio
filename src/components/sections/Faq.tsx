import { faqs } from "@/content/profile";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Plus } from "@/components/ui/Icons";

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="py-28 sm:py-36">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading id="faq-title" title="Questions" />
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <ul className="divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <li key={f.q}>
                <details className="group [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-left text-lg font-medium text-fg hover:text-cyan">
                    <h3>{f.q}</h3>
                    <Plus className="h-4 w-4 shrink-0 text-fg-muted transition-transform duration-200 group-open:rotate-45" />
                  </summary>
                  <p className="-mt-1 max-w-2xl pb-6 leading-relaxed text-fg-muted">{f.a}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
