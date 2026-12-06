/**
 * Client testimonials — REAL QUOTES ONLY.
 *
 * Add an entry only when you have the client's own words and their permission to publish them
 * (keep the message or email where they approved it). Do not paraphrase into something they
 * didn't say, and do not add results or numbers the client didn't state.
 * While this list is empty, the Testimonials section is not shown at all.
 *
 * Example shape (not real; do not publish as-is):
 * {
 *   quote: "The client's exact words, as approved by them.",
 *   name: "Client's name",
 *   role: "Owner",                       // optional
 *   company: "Business name",
 *   project: "emirates-call-taxi",       // optional: id from content/projects.ts
 * }
 */
export type Testimonial = {
  quote: string;
  name: string;
  role?: string;
  company: string;
  /** Optional link to the related project (id from content/projects.ts). */
  project?: string;
};

export const testimonials: Testimonial[] = [];
