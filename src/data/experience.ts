export interface Role {
  title: string;
  company: string;
  type?: string;
  period: string;
  location: string;
  durationPct: number;
  bullets: string[];
  tags: string[];
}

export const roles: Role[] = [
  {
    title: "Forward Deployed Engineer (GenAI)",
    company: "IBM",
    type: "Intern",
    period: "May 2026 – Aug 2026",
    location: "USA",
    durationPct: 100,
    bullets: [
      "Engineered multi-agent workflows (LangGraph, watsonx.ai, MCP) with planning, tool routing, and self-reflection for enterprise SDLC",
      "Built RAG pipelines with watsonx.data + FastAPI; ~20% less manual information lookup in client PoCs",
      "Evaluated GPT-5, Claude, Gemini, DeepSeek, Llama with Guardrails AI, NeMo Guardrails, Ragas, TruLens: 45% fewer inaccurate responses, 26% more consistent outputs",
      "Delivered 10+ GenAI PoCs with client stakeholders; Claude Code + Copilot cut solution evaluation time by 35%",
    ],
    tags: ["LangGraph", "watsonx.ai", "MCP", "FastAPI", "Ragas", "TruLens", "NeMo Guardrails"],
  },
  {
    title: "AI Engineer",
    company: "Hexaware Technologies",
    period: "Aug 2023 – Jul 2025",
    location: "India",
    durationPct: 75,
    bullets: [
      "Scoped GenAI use cases with business and client teams and supported secure enterprise deployments",
      "RAG pipelines (LangChain, LlamaIndex) improved retrieval relevance by 15%",
      "Semantic search + Text-to-SQL on Azure OpenAI and Pinecone cut manual research effort by 45%",
      "CrewAI multi-agent automation reduced manual handling time by 20%",
      "Prompt/retrieval tuning with Ragas + LangSmith cut token consumption by 10%",
    ],
    tags: ["Azure OpenAI", "LangChain", "LlamaIndex", "CrewAI", "Pinecone", "FastAPI", "Flask"],
  },
  {
    title: "Backend Software Engineer",
    company: "Cybage Software",
    period: "Jun 2021 – Jul 2023",
    location: "India",
    durationPct: 60,
    bullets: [
      "Java/Spring Boot REST APIs, business logic, and integrations for enterprise apps",
      "PostgreSQL query optimization + indexing: 10% faster response times",
      "Redis caching and microservice components; JUnit coverage cut recurring defects by 8%",
      "Docker/Jenkins/AWS CI/CD cut manual deployment steps by 15%",
    ],
    tags: ["Java", "Spring Boot", "PostgreSQL", "Redis", "Docker", "Jenkins", "AWS"],
  },
];

export interface AlsoItem {
  label: string;
  detail: string;
}

export const alsoItems: AlsoItem[] = [
  { label: "Google Summer of Code", detail: "" },
  { label: "TA — Data Mining", detail: "Purdue" },
  { label: "TA — RL & LLMs", detail: "Purdue" },
  { label: "VP, BAIM Club", detail: "Purdue" },
  { label: "TEDx Executive Producer", detail: "500+ attendees" },
];

export interface Education {
  degree: string;
  school: string;
  period: string;
  honors?: string;
}

export const education: Education[] = [
  {
    degree: "MS Business Analytics & Information Management",
    school: "Purdue University, Daniels School of Business",
    period: "Aug 2025 – Dec 2026",
    honors: "100% Merit Scholar",
  },
];
