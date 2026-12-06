export type ProjectStatus =
  | "Business Project"
  | "Professional Experience"
  | "Working Prototype"
  | "Technical Demonstration";

export type ProjectVisual =
  | { kind: "screenshot"; src: string; alt: string; width: number; height: number }
  | { kind: "diagram"; diagram: "travel" | "aws-agent" | "n8n-booking" | "rag" };

export type Project = {
  id: string;
  title: string;
  status: ProjectStatus;
  context: string;
  summary: string;
  role: string[];
  highlights: string[];
  stack: string[];
  visual: ProjectVisual;
  link?: { label: string; href: string };
  /** Honest note about scope or status, shown under the project. */
  note?: string;
};

export const statusDescriptions: Record<ProjectStatus, string> = {
  "Business Project": "Delivered for a real business and live online.",
  "Professional Experience": "Work performed as part of an existing team or platform.",
  "Working Prototype": "Runs end to end locally; not deployed for production use.",
  "Technical Demonstration": "Built to demonstrate an approach; not a deployed system.",
};

export const projects: Project[] = [
  {
    id: "emirates-call-taxi",
    title: "Emirates Call Taxi",
    status: "Business Project",
    context: "Taxi service in Thiruvarur, Tamil Nadu",
    summary:
      "An end-to-end website for a local taxi business, built so customers can reach the team and send a structured ride enquiry within seconds of landing.",
    role: [
      "Website design and development",
      "Deployment, domain and hosting management",
      "Booking enquiry flow and integrations",
    ],
    highlights: [
      "Validated ride-enquiry forms that hand a structured booking message to the team on WhatsApp, with an email fallback",
      "Mobile-first call / WhatsApp actions for a local, phone-led audience",
      "Local SEO foundations with schema.org structured data",
      "Containerised build served by nginx",
    ],
    stack: ["React", "TypeScript", "Tailwind CSS", "Vite", "Docker", "nginx"],
    visual: {
      kind: "screenshot",
      src: "/work/emirates-call-taxi.webp",
      alt: "Screenshot of the Emirates Call Taxi website hero with Call Now, WhatsApp to Book and enquiry actions",
      width: 1440,
      height: 900,
    },
  },
  {
    id: "corporate-travel-platform",
    title: "Corporate Travel Technology Platform",
    status: "Professional Experience",
    context: "Infrastructure work on an existing platform",
    summary:
      "Infrastructure work on an existing corporate travel platform that supports flight, hotel and bus booking alongside visa and insurance services.",
    role: ["AWS infrastructure management for the platform"],
    highlights: [
      "Hands-on exposure to the cloud infrastructure behind a multi-service booking platform",
      "Working within an established codebase and team, not a solo build",
    ],
    stack: ["AWS", "Cloud infrastructure"],
    visual: { kind: "diagram", diagram: "travel" },
    note: "The platform was built and is owned by its company. Details are generalised to protect confidential information.",
  },
  {
    id: "aws-resource-agent",
    title: "AWS Resource Management Agent",
    status: "Working Prototype",
    context: "Agentic AI for cloud operations",
    summary:
      "A chat interface for managing AWS resources in natural language. An LLM selects the right tool, and the FastAPI backend executes it against real AWS APIs.",
    role: ["Design and development"],
    highlights: [
      "LLM function calling across two tools: AWS Cloud Control (create, read, update, delete, list) and CloudWatch Logs",
      "Error-log querying with time-based filtering to help debug Lambda functions",
      "FastAPI backend with a Streamlit chat front end",
      "Least-privilege IAM policy documented for the actions it uses",
    ],
    stack: ["Python", "FastAPI", "Streamlit", "LLM tool calling", "AWS Cloud Control API", "CloudWatch Logs"],
    visual: { kind: "diagram", diagram: "aws-agent" },
    note: "Runs locally against a real AWS account. Not deployed for production or used by a business.",
  },
  {
    id: "hospital-appointment-booking",
    title: "AI Hospital Appointment Booking",
    status: "Technical Demonstration",
    context: "Workflow automation for a healthcare scenario",
    summary:
      "A conversational booking flow on Telegram, orchestrated in n8n: the patient's details are collected in chat, the request is processed, and the appointment is recorded and scheduled.",
    role: ["Workflow design and build"],
    highlights: [
      "Telegram bot as the patient-facing channel",
      "n8n workflow handling collection, processing and routing",
      "Google Sheets for appointment records",
      "Google Calendar for scheduling",
    ],
    stack: ["n8n", "Telegram", "Google Sheets", "Google Calendar"],
    visual: { kind: "diagram", diagram: "n8n-booking" },
    note: "A demonstration of the workflow. Not deployed at a hospital and not used with real patient data.",
  },
  {
    id: "rag-documentation-assistant",
    title: "RAG Documentation Assistant",
    status: "Technical Demonstration",
    context: "Retrieval-augmented generation",
    summary:
      "A modular RAG pipeline over technical documentation that answers with citations — and declines when the answer is not in the source material.",
    role: ["Design and development"],
    highlights: [
      "Structure-aware chunking at Markdown headers, with sub-splitting for long sections, compared against fixed-size splitting",
      "Embeddings with all-MiniLM-L6-v2, stored in ChromaDB",
      "Hybrid retrieval: BM25 keyword search plus vector search, merged with Reciprocal Rank Fusion",
      "LangGraph pipeline: retrieve → build prompt → generate, with source citations",
    ],
    stack: ["Python", "LangGraph", "ChromaDB", "sentence-transformers", "BM25", "OpenAI API"],
    visual: { kind: "diagram", diagram: "rag" },
    note: "A demonstration project. No accuracy benchmarks are claimed.",
  },
];

export type Experiment = { title: string; status: ProjectStatus; summary: string; stack: string[] };

export const experiments: Experiment[] = [
  {
    title: "Symposium RAG Bot with Semantic Cache",
    status: "Technical Demonstration",
    summary:
      "A PDF question-answering chatbot that checks a semantic cache before calling the LLM, so near-duplicate questions reuse an earlier answer. The UI shows when a cache hit occurs.",
    stack: ["FastAPI", "Streamlit", "LangChain", "FAISS", "Valkey", "OpenAI embeddings"],
  },
];
