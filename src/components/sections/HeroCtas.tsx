"use client";

import { site } from "@/lib/site";
import { attentiveProps } from "@/lib/robot-store";
import { LinkButton } from "@/components/ui/Button";

export function HeroCtas() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <LinkButton href={site.contact.calendly} size="lg" {...attentiveProps}>
        Book a 30-minute call
      </LinkButton>
      <LinkButton href="/#work" variant="secondary" size="lg" {...attentiveProps}>
        See the work
      </LinkButton>
    </div>
  );
}
