import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getService, serviceCategories, services } from "@/content/services";
import { site } from "@/lib/site";
import { LinkButton } from "@/components/ui/Button";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return {
    title: s.seoTitle,
    description: s.summary,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: `${s.seoTitle} | ${site.name}`, description: s.summary, url: `/services/${s.slug}` },
  };
}

function List({ title, items }: { title: string; items: readonly string[] }) {
  return (
    <div className="border-t border-line-strong pt-5">
      <h2 className="text-lg font-semibold text-fg">{title}</h2>
      <ul className="mt-4 list-disc space-y-2 pl-4 leading-relaxed text-fg-muted marker:text-fg-subtle">
        {items.map((i) => <li key={i}>{i}</li>)}
      </ul>
    </div>
  );
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const category = serviceCategories.find((c) => c.id === s.category)!;
  const related = services.filter((x) => x.category === s.category && x.slug !== s.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    description: s.summary,
    provider: { "@id": `${site.url}/#organization` },
    url: `${site.url}/services/${s.slug}`,
    serviceType: s.seoTitle,
  };

  return (
    <article className="pb-24 pt-32 sm:pt-40">
      <div className="container-page">
        <nav aria-label="Breadcrumb" className="text-sm text-fg-subtle">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-fg">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/#services" className="hover:text-fg">Services</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-fg-muted">{s.short}</li>
          </ol>
        </nav>

        <header className="mt-10 max-w-3xl">
          <p className="text-fg-muted">{category.title}</p>
          <h1 className="display mt-4 text-[2.75rem] text-fg sm:text-[4rem]">{s.title}</h1>
          <p className="mt-6 text-lg leading-relaxed text-fg-muted">{s.summary}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <LinkButton href={site.contact.calendly} size="lg">Book a 30-minute call</LinkButton>
            <LinkButton href="/#contact" variant="secondary" size="lg">{s.cta}</LinkButton>
          </div>
        </header>

        <div className="mt-20 grid gap-10 md:grid-cols-3">
          <List title="Problems it addresses" items={s.problems} />
          <List title="Technical capabilities" items={s.capabilities} />
          <List title="Example use cases" items={s.useCases} />
        </div>

        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-fg-subtle">
          Every engagement starts with understanding your current workflow. Use cases above are examples of what this
          service can cover — not past client results.
        </p>

        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-20 border-t border-line pt-10">
            <h2 id="related" className="text-lg font-semibold text-fg">Related services</h2>
            <ul className="mt-6 grid gap-8 md:grid-cols-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/services/${r.slug}`} className="text-lg font-medium text-cyan hover:text-cyan-soft">{r.title}</Link>
                  <p className="mt-2 leading-relaxed text-fg-muted">{r.summary}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </article>
  );
}
