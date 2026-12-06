export const skillGroups = [
  {
    title: "AI & LLM Engineering",
    items: [
      "Generative AI",
      "Large Language Models",
      "Retrieval-Augmented Generation",
      "LangChain & LangGraph (fundamentals)",
      "Vector databases",
      "Prompt engineering",
    ],
  },
  {
    title: "Backend & Data",
    items: ["Python", "FastAPI", "REST APIs", "SQL & databases"],
  },
  {
    title: "Automation & Cloud",
    items: ["n8n", "Docker", "AWS"],
  },
  {
    title: "Machine Learning Foundations",
    items: ["Machine Learning fundamentals", "Deep Learning fundamentals", "TensorFlow fundamentals"],
  },
] as const;

export const process = [
  { step: "Discover", text: "Understand the business problem, the current workflow and what success should look like." },
  { step: "Architect", text: "Choose the approach, tools and integrations — and agree on scope before building." },
  { step: "Build", text: "Develop and integrate the system in small, reviewable increments." },
  { step: "Validate", text: "Test behaviour, edge cases and failure handling against real examples." },
  { step: "Deploy", text: "Prepare the system for its environment: configuration, access, logging, handover." },
  { step: "Improve", text: "Where the engagement continues, monitor usage and iterate on what matters." },
] as const;

export const faqs = [
  {
    q: "What types of businesses does ZarzuoAI work with?",
    a: "Startups building AI products, SMEs and local businesses reducing manual work, larger companies adding AI to existing systems, and agencies that need a technical delivery partner. The common thread is a concrete workflow or product problem.",
  },
  {
    q: "Can you build custom AI agents?",
    a: "Yes. Agents are built around specific tools and tasks — your APIs, databases or cloud services — with validation and human approval where actions carry risk. Scope is agreed up front so the agent's permissions are clear.",
  },
  {
    q: "Can you automate an existing business workflow?",
    a: "Usually, yes. We map the workflow first, then automate the repetitive steps with n8n or custom integrations. Some steps are better left to people; we will say so when that is the case.",
  },
  {
    q: "Can you integrate AI into existing software?",
    a: "If the software exposes an API, a database or a webhook, AI features can typically be connected to it. Feasibility depends on access and data quality, which we review during discovery.",
  },
  {
    q: "Do you build custom AI applications?",
    a: "Yes — from MVPs to internal tools: front end, Python/FastAPI backend, data layer, LLM features and deployment.",
  },
  {
    q: "Can you work with startups and SMEs?",
    a: "Yes. Engagements can start small — a focused automation or prototype — so you can see value before committing to a larger build.",
  },
  {
    q: "How does a project typically begin?",
    a: "With a 30-minute discovery call. We discuss the problem and constraints, then follow up with a suggested approach and scope. Nothing is built until the scope is agreed.",
  },
] as const;
