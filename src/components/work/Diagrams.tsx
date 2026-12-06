/**
 * Original conceptual diagrams for projects without public screenshots.
 * They are labelled "Illustrative" wherever they appear — they explain the
 * architecture, they do not depict a real deployed interface.
 */

type Node = { id: string; x: number; y: number; w?: number; label: string; sub?: string; accent?: boolean; muted?: boolean };
type Edge = [from: string, to: string];
type Diagram = { title: string; nodes: Node[]; edges: Edge[]; groups?: { x: number; y: number; w: number; h: number; label: string }[] };

const H = 46;

const diagrams: Record<"travel" | "aws-agent" | "n8n-booking" | "rag", Diagram> = {
  travel: {
    title: "Multi-service travel platform with the AWS infrastructure layer highlighted",
    nodes: [
      { id: "f", x: 20, y: 40, w: 104, label: "Flights", muted: true },
      { id: "h", x: 134, y: 40, w: 104, label: "Hotels", muted: true },
      { id: "b", x: 248, y: 40, w: 104, label: "Buses", muted: true },
      { id: "v", x: 362, y: 40, w: 104, label: "Visa", muted: true },
      { id: "i", x: 476, y: 40, w: 104, label: "Insurance", muted: true },
      { id: "p", x: 170, y: 150, w: 260, label: "Corporate travel platform", sub: "existing product & team" },
      { id: "aws", x: 120, y: 270, w: 360, label: "AWS infrastructure", sub: "my area of work", accent: true },
    ],
    edges: [["f", "p"], ["h", "p"], ["b", "p"], ["v", "p"], ["i", "p"], ["p", "aws"]],
  },
  "aws-agent": {
    title: "Chat request flowing through FastAPI and an LLM to AWS tools",
    nodes: [
      { id: "ui", x: 20, y: 60, w: 150, label: "Streamlit chat", sub: "natural language" },
      { id: "api", x: 225, y: 60, w: 150, label: "FastAPI", sub: "request processor" },
      { id: "llm", x: 430, y: 60, w: 150, label: "LLM", sub: "selects a tool", accent: true },
      { id: "cc", x: 330, y: 190, w: 250, label: "aws_cloud_control", sub: "create, read, update, delete, list" },
      { id: "cw", x: 20, y: 190, w: 250, label: "cloudwatch_logs", sub: "query & filter error logs" },
      { id: "aws", x: 150, y: 300, w: 300, label: "AWS account", sub: "Cloud Control API, CloudWatch", muted: true },
    ],
    edges: [["ui", "api"], ["api", "llm"], ["llm", "cc"], ["llm", "cw"], ["cc", "aws"], ["cw", "aws"]],
  },
  "n8n-booking": {
    title: "Telegram booking conversation orchestrated by an n8n workflow",
    nodes: [
      { id: "tg", x: 20, y: 70, w: 150, label: "Telegram", sub: "patient chat" },
      { id: "n8n", x: 225, y: 70, w: 150, label: "n8n workflow", sub: "collect, validate, route", accent: true },
      { id: "sh", x: 430, y: 20, w: 150, label: "Google Sheets", sub: "appointment record" },
      { id: "cal", x: 430, y: 130, w: 150, label: "Google Calendar", sub: "time slot" },
      { id: "ok", x: 225, y: 260, w: 150, label: "Confirmation", sub: "sent back in chat" },
    ],
    edges: [["tg", "n8n"], ["n8n", "sh"], ["n8n", "cal"], ["n8n", "ok"]],
  },
  rag: {
    title: "RAG pipeline: ingestion, hybrid retrieval and grounded generation",
    groups: [
      { x: 10, y: 10, w: 580, h: 96, label: "INGEST" },
      { x: 10, y: 130, w: 580, h: 230, label: "QUERY" },
    ],
    nodes: [
      { id: "d", x: 30, y: 40, w: 120, label: "Markdown docs" },
      { id: "c", x: 170, y: 40, w: 130, label: "Header chunking" },
      { id: "e", x: 320, y: 40, w: 120, label: "Embeddings" },
      { id: "db", x: 460, y: 40, w: 110, label: "ChromaDB", accent: true },
      { id: "q", x: 30, y: 170, w: 120, label: "Question" },
      { id: "bm", x: 190, y: 160, w: 110, label: "BM25" },
      { id: "vs", x: 190, y: 220, w: 110, label: "Vector" },
      { id: "rrf", x: 340, y: 190, w: 90, label: "RRF" },
      { id: "g", x: 460, y: 190, w: 110, label: "LLM", accent: true },
      { id: "a", x: 300, y: 290, w: 270, label: "Answer + citations", sub: "or “not in the documentation”" },
    ],
    edges: [["d", "c"], ["c", "e"], ["e", "db"], ["q", "bm"], ["q", "vs"], ["bm", "rrf"], ["vs", "rrf"], ["rrf", "g"], ["g", "a"]],
  },
};

function path(a: Node, b: Node) {
  const aw = a.w ?? 140;
  const bw = b.w ?? 140;
  const horizontal = b.x >= a.x + aw - 4 || b.x + bw <= a.x + 4;
  if (horizontal && Math.abs(a.y - b.y) < 90) {
    const forward = b.x > a.x;
    const x1 = forward ? a.x + aw : a.x;
    const x2 = forward ? b.x : b.x + bw;
    const y1 = a.y + H / 2;
    const y2 = b.y + H / 2;
    const mx = (x1 + x2) / 2;
    return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
  }
  const down = b.y > a.y;
  const x1 = a.x + aw / 2;
  const x2 = b.x + bw / 2;
  const y1 = down ? a.y + H : a.y;
  const y2 = down ? b.y : b.y + H;
  const my = (y1 + y2) / 2;
  return `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`;
}

export function ProjectDiagram({ kind }: { kind: keyof typeof diagrams }) {
  const d = diagrams[kind];
  const byId = Object.fromEntries(d.nodes.map((n) => [n.id, n]));
  return (
    <figure className="relative h-full w-full">
      <svg viewBox="0 0 600 370" role="img" aria-label={`Illustrative diagram: ${d.title}`} className="h-full w-full">
        <defs>
          <linearGradient id={`edge-${kind}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="600" y2="370">
            <stop offset="0" stopColor="#2fd8ff" stopOpacity="0.15" />
            <stop offset="1" stopColor="#2fd8ff" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        {d.groups?.map((g) => (
          <g key={g.label}>
            <rect x={g.x} y={g.y} width={g.w} height={g.h} rx="14" fill="none" stroke="rgb(255 255 255 / 0.07)" strokeDasharray="3 5" />
            <text x={g.x + 14} y={g.y + 20} fill="#86868b" fontSize="11" fontFamily="var(--font-sans)">{g.label}</text>
          </g>
        ))}
        {d.edges.map(([f, t]) => (
          <g key={`${f}-${t}`}>
            <path d={path(byId[f], byId[t])} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="1.5" />
            <path d={path(byId[f], byId[t])} fill="none" stroke={`url(#edge-${kind})`} strokeWidth="1.5" />
          </g>
        ))}
        {d.nodes.map((n) => {
          const w = n.w ?? 140;
          return (
            <g key={n.id}>
              <rect
                x={n.x}
                y={n.y}
                width={w}
                height={H}
                rx="12"
                fill={n.accent ? "rgb(47 216 255 / 0.08)" : "rgb(255 255 255 / 0.03)"}
                stroke={n.accent ? "rgb(47 216 255 / 0.55)" : n.muted ? "rgb(255 255 255 / 0.08)" : "rgb(255 255 255 / 0.16)"}
              />
              <text
                x={n.x + w / 2}
                y={n.y + (n.sub ? 20 : 27)}
                textAnchor="middle"
                fill={n.muted ? "#a1a1a6" : "#f5f5f7"}
                fontSize="12.5"
                fontWeight="500"
                fontFamily={n.id === "cc" || n.id === "cw" ? "var(--font-mono)" : "var(--font-sans)"}
              >
                {n.label}
              </text>
              {n.sub && (
                <text x={n.x + w / 2} y={n.y + 35} textAnchor="middle" fill={n.accent ? "#8be9ff" : "#86868b"} fontSize="9.5" fontFamily="var(--font-sans)">
                  {n.sub}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="absolute bottom-3 right-4 text-xs text-fg-subtle">
        Illustrative diagram
      </figcaption>
    </figure>
  );
}
