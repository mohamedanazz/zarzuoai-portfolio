import Link from "next/link";
import { nav, site } from "@/lib/site";
import { services } from "@/content/services";
import { Logo } from "@/components/ui/Logo";

export function Footer() {
  const year = new Date().getFullYear();
  const contacts = [
    { label: "Email", value: site.contact.email, href: site.contact.emailHref },
    { label: "WhatsApp", value: site.contact.whatsappDisplay, href: site.contact.whatsappHref },
    { label: "Calendly", value: "Book a 30-min call", href: site.contact.calendly },
    { label: "LinkedIn", value: "ZarzuoAI", href: site.contact.linkedin },
  ];

  return (
    <footer className="border-t border-line bg-ink">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-fg-muted">
            {site.descriptor}. AI agents, automation and backend systems designed around real business workflows.
          </p>
          <p className="mt-4 text-sm text-fg-subtle">{site.location}</p>
        </div>

        <nav aria-label="Footer" className="md:col-span-2">
          <h2 className="eyebrow">Site</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {nav.map((n) => (
              <li key={n.href}><a className="text-fg-muted hover:text-fg" href={n.href}>{n.label}</a></li>
            ))}
            <li><Link className="text-fg-muted hover:text-fg" href="/privacy">Privacy</Link></li>
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h2 className="eyebrow">Services</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.slug}><Link className="text-fg-muted hover:text-fg" href={`/services/${s.slug}`}>{s.short}</Link></li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="eyebrow">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {contacts.map((c) => (
              <li key={c.label}>
                <span className="block text-fg-subtle">{c.label}</span>
                <a
                  className="text-fg-muted hover:text-cyan"
                  href={c.href}
                  {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {c.value}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-fg-subtle sm:flex-row sm:justify-between">
          <p>© {year} {site.name}. Founded by {site.founder.name}.</p>
          
        </div>
      </div>
    </footer>
  );
}
