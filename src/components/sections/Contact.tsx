import { site } from "@/lib/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Calendar, LinkedIn, Mail, WhatsApp } from "@/components/ui/Icons";
import { ContactForm } from "./ContactForm";

const channels = [
  { label: "Book a 30-minute call", value: "Pick a time on Calendly", href: site.contact.calendly, Icon: Calendar, primary: true },
  { label: "WhatsApp", value: site.contact.whatsappDisplay, href: site.contact.whatsappHref, Icon: WhatsApp },
  { label: "Email", value: site.contact.email, href: site.contact.emailHref, Icon: Mail },
  { label: "LinkedIn", value: "ZarzuoAI company page", href: site.contact.linkedin, Icon: LinkedIn },
];

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative bg-graphite py-28 sm:py-36">
      <div className="container-page relative grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading
            id="contact-title"
            layout="stack"
            title="Tell us what you want to automate"
            intro="Share the problem, the tools you use today and any constraints. You will get a considered reply, including an honest view on whether AI is the right fit."
          />
          <div>
            <ul className="mt-10 divide-y divide-line border-y border-line">
              {channels.map(({ label, value, href, Icon, primary }) => {
                const external = href.startsWith("http");
                return (
                  <li key={label}>
                    <a
                      href={href}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex items-center gap-4 py-4"
                    >
                      <Icon className={`h-5 w-5 shrink-0 ${primary ? "text-cyan" : "text-fg-muted"}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-fg-subtle">{label}</span>
                        <span className={`block truncate ${primary ? "text-cyan group-hover:text-cyan-soft" : "text-fg group-hover:text-cyan"}`}>{value}</span>
                      </span>
                      {external && <span className="sr-only"> (opens in a new tab)</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 text-sm text-fg-subtle">
              Agencies and software companies: we also take on AI and automation work as a delivery partner.
            </p>
          </div>
        </div>
        <div className="lg:col-span-7">
          <h3 className="sr-only">Project enquiry form</h3>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
