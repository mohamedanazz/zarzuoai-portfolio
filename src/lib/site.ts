/**
 * Single source of truth for brand and contact details.
 * Components never hardcode these values.
 */
export const site = {
  name: "ZarzuoAI",
  legalName: "ZarzuoAI",
  descriptor: "AI Engineering & Automation Consultancy",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://zarzuo.in").replace(/\/$/, ""),
  tagline: "AI that works inside your business.",
  description:
    "ZarzuoAI is an AI engineering and automation consultancy. We design and build AI agents, RAG knowledge assistants, n8n and API automations, custom AI applications and Python backends on AWS.",
  founder: {
    name: "Mohamed Anas",
    title: "Founder & AI Engineer, ZarzuoAI",
  },
  location: "Tamil Nadu, India",
  contact: {
    email: "zarzuo.com@gmail.com",
    emailHref: "mailto:zarzuo.com@gmail.com",
    whatsappDisplay: "+91 81221 14041",
    whatsappHref: "https://wa.me/918122114041",
    calendly: "https://calendly.com/zarzuo-com/30min",
    linkedin: "https://www.linkedin.com/company/zarzuoai",
  },
} as const;

/**
 * Meshy-generated mascot. Drop the exported file at public/models/zarzuo-robot.glb
 * and the site uses it automatically; without it, the procedural robot is shown.
 */
export const mascot = {
  modelUrl: "/models/zarzuo-robot.glb",
  /**
   * false: the robot stays in the hero (current choice).
   * true: on desktop it travels through every section as you scroll (see RobotJourney.tsx).
   */
  travel: false,
} as const;

export const nav = [
  { label: "Home", href: "/#top" },
  { label: "Services", href: "/#services" },
  { label: "Our Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
] as const;

/** Builds a WhatsApp deep link with a prefilled message. */
export function whatsappLink(message?: string) {
  if (!message) return site.contact.whatsappHref;
  return `${site.contact.whatsappHref}?text=${encodeURIComponent(message)}`;
}

/** Builds a mailto link with subject and body. */
export function mailtoLink(subject: string, body?: string) {
  const params = new URLSearchParams({ subject });
  if (body) params.set("body", body);
  // URLSearchParams encodes spaces as "+", which some mail clients keep literally.
  return `${site.contact.emailHref}?${params.toString().replace(/\+/g, "%20")}`;
}
