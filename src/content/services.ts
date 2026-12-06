export type ServiceCategoryId = "intelligent-systems" | "business-automation" | "ai-engineering";

export type Service = {
  slug: string;
  category: ServiceCategoryId;
  title: string;
  /** Short title for cards and menus. */
  short: string;
  summary: string;
  problems: string[];
  capabilities: string[];
  useCases: string[];
  cta: string;
  /** Search-intent phrase used for page metadata. */
  seoTitle: string;
};

export const serviceCategories: { id: ServiceCategoryId; index: string; title: string; intro: string }[] = [
  {
    id: "intelligent-systems",
    index: "01",
    title: "Intelligent Systems",
    intro: "Agents, assistants and knowledge systems that reason over your data and act through your tools — with people kept in the loop where it matters.",
  },
  {
    id: "business-automation",
    index: "02",
    title: "Business Automation",
    intro: "Connect the software you already use and remove the copy-paste work between it. Practical automation, scoped to real workflows.",
  },
  {
    id: "ai-engineering",
    index: "03",
    title: "AI Engineering",
    intro: "The engineering underneath: applications, APIs, data and cloud infrastructure built to be maintained after launch.",
  },
];

export const services: Service[] = [
  {
    slug: "ai-agents",
    category: "intelligent-systems",
    title: "AI Agents & Agentic AI Systems",
    short: "AI Agents",
    seoTitle: "AI Agent Development",
    summary:
      "LLM-powered agents that use tools — APIs, databases, cloud services — to complete multi-step tasks, with clear limits on what they are allowed to do.",
    problems: [
      "Routine operational tasks that need judgement but follow a known pattern",
      "Staff switching between several systems to complete one request",
      "Internal tools that are powerful but hard for non-specialists to use",
    ],
    capabilities: [
      "Tool and function calling against your APIs",
      "Multi-step workflow orchestration (LangGraph fundamentals)",
      "Guardrails, validation and human approval steps",
      "Conversation memory and structured outputs",
    ],
    useCases: [
      "A natural-language assistant for cloud resource operations",
      "An agent that drafts, checks and files routine reports",
      "An internal helper that queries several systems for one answer",
    ],
    cta: "Discuss an agent",
  },
  {
    slug: "ai-customer-support",
    category: "intelligent-systems",
    title: "AI Customer Support & AI Employees",
    short: "AI Customer Support",
    seoTitle: "AI Customer Support Automation",
    summary:
      "Support assistants that answer common questions from your own content, collect the right details, and hand over to a person when they should.",
    problems: [
      "The same questions answered manually every day",
      "Enquiries arriving after hours with no first response",
      "Support details scattered across chats, email and spreadsheets",
    ],
    capabilities: [
      "Answers grounded in your documentation and policies",
      "Website, WhatsApp or Telegram channel integration",
      "Structured data capture into sheets, CRMs or databases",
      "Escalation and human-in-the-loop handover",
    ],
    useCases: [
      "Appointment requests collected and logged automatically",
      "Order and service FAQs answered from a knowledge base",
      "Lead qualification before a sales conversation",
    ],
    cta: "Plan a support assistant",
  },
  {
    slug: "rag-knowledge-assistants",
    category: "intelligent-systems",
    title: "RAG Systems & Enterprise Knowledge Assistants",
    short: "RAG & Knowledge Assistants",
    seoTitle: "RAG Application Development",
    summary:
      "Retrieval-augmented generation over your documents, so answers come from your own sources — with citations, and a refusal when the answer is not there.",
    problems: [
      "Company knowledge locked in PDFs, wikis and shared drives",
      "New team members repeatedly asking the same questions",
      "Generic chatbots that answer confidently but incorrectly",
    ],
    capabilities: [
      "Document ingestion and structure-aware chunking",
      "Embeddings and vector search (ChromaDB, FAISS)",
      "Hybrid retrieval — keyword (BM25) plus semantic search",
      "Source citations and grounded-answer prompting",
      "Semantic caching to avoid repeated LLM calls",
    ],
    useCases: [
      "An internal documentation assistant for engineers",
      "A policy and procedure assistant for operations teams",
      "Product question answering for an e-commerce catalogue",
    ],
    cta: "Discuss a knowledge assistant",
  },
  {
    slug: "business-process-automation",
    category: "business-automation",
    title: "Business Process Automation — n8n & API Integrations",
    short: "Process Automation",
    seoTitle: "Business Process Automation with n8n",
    summary:
      "Workflow automation with n8n and custom API integrations that moves data between your tools and triggers the next step without manual effort.",
    problems: [
      "Data re-typed between forms, spreadsheets and CRMs",
      "Follow-ups and reminders that depend on someone remembering",
      "Tools that do not talk to each other",
    ],
    capabilities: [
      "n8n workflow design, self-hosted or cloud",
      "REST API and webhook integrations",
      "Google Workspace, Telegram and messaging integrations",
      "Error handling, retries and run logging",
    ],
    useCases: [
      "Booking requests written to Sheets and Calendar automatically",
      "Form submissions routed, enriched and notified",
      "Scheduled reports compiled from several sources",
    ],
    cta: "Automate a workflow",
  },
  {
    slug: "lead-generation-sales-automation",
    category: "business-automation",
    title: "AI-Powered Lead Generation & Sales Automation",
    short: "Lead & Sales Automation",
    seoTitle: "AI Sales Automation",
    summary:
      "Systems that capture, organise and follow up on leads consistently — with AI assisting on research and drafting, and your team deciding what gets sent.",
    problems: [
      "Leads arriving through several channels and getting lost",
      "Slow or inconsistent first responses",
      "Manual research before every outreach",
    ],
    capabilities: [
      "Lead capture and routing from web, WhatsApp and forms",
      "Enrichment and qualification workflows",
      "AI-drafted, human-approved follow-ups",
      "CRM and spreadsheet synchronisation",
    ],
    useCases: [
      "Website enquiries qualified and assigned automatically",
      "A follow-up sequence that pauses when a lead replies",
      "Prospect lists prepared with researched context",
    ],
    cta: "Discuss sales automation",
  },
  {
    slug: "ai-consulting",
    category: "business-automation",
    title: "AI Consulting, Architecture & Integration",
    short: "AI Consulting",
    seoTitle: "AI Consulting & Architecture",
    summary:
      "Help deciding where AI is worth using, what to build first, and how it should fit into your existing systems — before money is spent on the wrong thing.",
    problems: [
      "Unclear which processes would genuinely benefit from AI",
      "Uncertainty about cost, data privacy and reliability",
      "An AI pilot that never made it into daily use",
    ],
    capabilities: [
      "Workflow and opportunity assessment",
      "Solution architecture and model selection",
      "Integration planning with existing software",
      "Prototype scoping and implementation roadmap",
    ],
    useCases: [
      "A short discovery engagement ending in a scoped plan",
      "Architecture review of an existing LLM feature",
      "Build-vs-buy guidance for an automation project",
    ],
    cta: "Book a discovery call",
  },
  {
    slug: "custom-ai-applications",
    category: "ai-engineering",
    title: "Custom AI Applications & SaaS Development",
    short: "Custom AI Applications",
    seoTitle: "Custom AI Application Development",
    summary:
      "End-to-end development of AI-enabled web applications and MVPs — interface, backend, data and the LLM features in between.",
    problems: [
      "An idea that needs a working MVP to test with users",
      "Off-the-shelf tools that do not fit the workflow",
      "An existing product that needs an AI feature added properly",
    ],
    capabilities: [
      "LLM application development",
      "Web front ends and dashboards",
      "Authentication, data models and APIs",
      "Deployment and handover documentation",
    ],
    useCases: [
      "An MVP for a startup's AI product idea",
      "An internal tool wrapping an LLM workflow",
      "An AI feature integrated into an existing platform",
    ],
    cta: "Discuss your application",
  },
  {
    slug: "backend-engineering",
    category: "ai-engineering",
    title: "Backend Engineering — Python, FastAPI, REST APIs",
    short: "Backend Engineering",
    seoTitle: "Python & FastAPI Backend Development",
    summary:
      "Python backends and REST APIs with FastAPI: well-structured, documented and designed to integrate cleanly with front ends, automations and AI services.",
    problems: [
      "A product that needs a reliable API layer",
      "Business logic living in spreadsheets or scripts",
      "Integrations that break whenever something changes",
    ],
    capabilities: [
      "FastAPI and REST API design",
      "SQL database integration and data modelling",
      "Background jobs and third-party API integration",
      "Docker-based packaging",
    ],
    useCases: [
      "The API behind an AI assistant or RAG system",
      "A service that connects internal tools to an LLM",
      "A backend for a web or mobile MVP",
    ],
    cta: "Discuss a backend",
  },
  {
    slug: "cloud-infrastructure-aws",
    category: "ai-engineering",
    title: "Cloud Infrastructure & AI Deployment — AWS",
    short: "Cloud & AWS Deployment",
    seoTitle: "AWS Deployment for AI Applications",
    summary:
      "Deploying and managing AI applications and services on AWS, with attention to access control, logging and running costs.",
    problems: [
      "A working prototype that needs to run reliably online",
      "Cloud resources that are hard to see and manage",
      "Unclear permissions and monitoring",
    ],
    capabilities: [
      "AWS infrastructure setup and management",
      "Containerised deployment with Docker",
      "IAM least-privilege access and CloudWatch logging",
      "Domain, hosting and environment configuration",
    ],
    useCases: [
      "Deploying a FastAPI + LLM service to AWS",
      "Managing infrastructure for an existing web platform",
      "Setting up logging to debug production issues",
    ],
    cta: "Discuss deployment",
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}
