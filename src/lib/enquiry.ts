/** Shared enquiry schema + validation, used by the form and the API route. */

export const projectTypes = [
  "AI agent / agentic system",
  "AI customer support",
  "RAG / knowledge assistant",
  "Workflow automation (n8n / APIs)",
  "Lead generation & sales automation",
  "AI consulting / architecture",
  "Custom AI application / SaaS",
  "Backend engineering (Python / FastAPI)",
  "Cloud & AWS deployment",
  "Agency partnership",
  "Not sure yet",
] as const;

export const budgets = [
  "Prefer not to say",
  "Under ₹50,000",
  "₹50,000 – ₹2,00,000",
  "₹2,00,000 – ₹5,00,000",
  "Above ₹5,00,000",
  "USD / other currency — will discuss",
] as const;

export const contactMethods = ["Email", "WhatsApp", "Video call"] as const;

export type Enquiry = {
  name: string;
  email: string;
  company: string;
  projectType: string;
  budget: string;
  message: string;
  contactMethod: string;
  phone: string;
};

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

export const limits = { name: 100, email: 200, company: 150, message: 4000, phone: 30 };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s()-]{7,20}$/;

export function normalise(input: Record<string, unknown>): Enquiry {
  const s = (k: string) => (typeof input[k] === "string" ? (input[k] as string).trim() : "");
  return {
    name: s("name"),
    email: s("email"),
    company: s("company"),
    projectType: s("projectType"),
    budget: s("budget"),
    message: s("message"),
    contactMethod: s("contactMethod"),
    phone: s("phone"),
  };
}

export function validate(e: Enquiry): EnquiryErrors {
  const errors: EnquiryErrors = {};
  if (e.name.length < 2) errors.name = "Please enter your name.";
  else if (e.name.length > limits.name) errors.name = "Name is too long.";

  if (!EMAIL_RE.test(e.email)) errors.email = "Please enter a valid email address.";
  else if (e.email.length > limits.email) errors.email = "Email is too long.";

  if (e.company.length > limits.company) errors.company = "Company name is too long.";

  if (!(projectTypes as readonly string[]).includes(e.projectType)) errors.projectType = "Please choose a project type.";
  if (e.budget && !(budgets as readonly string[]).includes(e.budget)) errors.budget = "Please choose a budget range.";
  if (!(contactMethods as readonly string[]).includes(e.contactMethod)) errors.contactMethod = "Please choose how we should contact you.";

  if (e.contactMethod === "WhatsApp" && !PHONE_RE.test(e.phone)) errors.phone = "Please add a WhatsApp number we can reach.";
  else if (e.phone && !PHONE_RE.test(e.phone)) errors.phone = "Please enter a valid phone number.";

  if (e.message.length < 20) errors.message = "Please describe your project in a little more detail (20+ characters).";
  else if (e.message.length > limits.message) errors.message = `Please keep it under ${limits.message} characters.`;

  return errors;
}

/** Plain-text summary used for the email body and the WhatsApp / mailto fallbacks. */
export function summarise(e: Enquiry) {
  const lines: (string | null)[] = [
    `Name: ${e.name}`,
    `Email: ${e.email}`,
    e.company ? `Company: ${e.company}` : null,
    `Project type: ${e.projectType}`,
    e.budget ? `Budget: ${e.budget}` : null,
    `Preferred contact: ${e.contactMethod}`,
    e.phone ? `Phone / WhatsApp: ${e.phone}` : null,
    "",
    e.message,
  ];
  return lines.filter((l): l is string => l !== null).join("\n");
}
