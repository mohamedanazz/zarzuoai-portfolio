import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `How ${site.name} handles information submitted through this website.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <article className="container-page max-w-3xl pb-24 pt-32 sm:pt-40">
      <h1 className="display text-[3rem] text-fg">Privacy note</h1>
      <div className="mt-10 space-y-6 leading-relaxed text-fg-muted">
        <p>
          This website does not use advertising trackers. When you send an enquiry through the contact form, the details
          you enter (name, email, company, project information and optional phone number) are delivered to {site.name} by
          email so that we can reply to you.
        </p>
        <p>
          We use these details only to respond to your enquiry and discuss your project. We do not sell or share them
          with third parties for marketing. Email delivery is handled by a transactional email provider acting on our behalf.
        </p>
        <p>
          If you contact us through WhatsApp, Calendly or LinkedIn, those services process your information under their own
          privacy policies.
        </p>
        <p>
          To ask about or remove information you have sent us, email{" "}
          <a className="text-cyan hover:text-cyan-soft" href={site.contact.emailHref}>{site.contact.email}</a>.
        </p>
      </div>
    </article>
  );
}
