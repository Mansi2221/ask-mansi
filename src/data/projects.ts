export interface Project {
  num: string;
  title: string;
  tagline: string;
  date: string;
  headline: string;
  details: string;
  tech: string[];
  github?: string;
  demo?: string;
  writeup?: string;
  screenshot?: string;
  previewColor: string;
}

export const projects: Project[] = [
  {
    num: "01",
    title: "Forge",
    tagline: "AI agent evaluation & orchestration platform with multi-agent workflows, RAG, eval, and guardrails",
    date: "2026",
    headline: "One platform for building, evaluating, and securing AI agent workflows",
    details: "LangGraph multi-agent pipelines (Planner → Researcher → Executor → Reviewer), RAG with citation, side-by-side LLM eval, prompt injection & PII guardrails",
    tech: ["Next.js", "FastAPI", "LangGraph", "Anthropic SDK", "pgvector", "Ragas"],
    demo: "https://web-lyart-gamma-37.vercel.app",
    github: "https://github.com/Mansi2221/forge",
    screenshot: "/shots/forge.png",
    previewColor: "#6366f1",
  },
  {
    num: "02",
    title: "TravelMind",
    tagline: "Autonomous AI travel agent — 5 tool calls, real-time web intelligence, complete briefing in 60s",
    date: "2026",
    headline: "Travel research, agentic — not a chatbot",
    details: "LangGraph agent autonomously researches flights, hotels, weather, visa, and activities. Structured JSON output, $0/month infrastructure",
    tech: ["Next.js", "LangGraph", "Groq", "Tavily", "Vercel"],
    demo: "https://travelmind-ten.vercel.app",
    github: "https://github.com/Mansi2221/travelmind",
    screenshot: "/shots/travelmind.png",
    previewColor: "#3b82f6",
  },
  {
    num: "03",
    title: "Keystone",
    tagline: "Permission-aware enterprise AI agent with eval harness and CI gate",
    date: "2026",
    headline: "LLM agent made safe by enforcing permissions in code, not prompts",
    details: "Role-based access control over tool execution, grounding checker catches hallucinated data, ablation study, Streamlit + FastAPI",
    tech: ["Python", "FastAPI", "Claude API", "RBAC", "Streamlit"],
    github: "https://github.com/Mansi2221/keystone",
    screenshot: "/shots/keystone.png",
    previewColor: "#c4704b",
  },
  {
    num: "04",
    title: "Eligible",
    tagline: "Clinical trial matching on harmonized OMOP data with agentic reasoning and PHI governance",
    date: "2026",
    headline: "Explainable patient-to-trial matching scored on n2c2 benchmark",
    details: "Harmonizes multi-source clinical data to OMOP CDM, structures free-text eligibility into checkable logic, Merkle audit trail, FHIR/mCODE output",
    tech: ["Python", "FastAPI", "LangGraph", "OMOP CDM", "FHIR", "Pinecone", "dbt"],
    github: "https://github.com/Mansi2221/eligible",
    screenshot: "/shots/eligible.png",
    previewColor: "#059669",
  },
  {
    num: "05",
    title: "CareerLens AI",
    tagline: "AI job search co-pilot — resume analyzer, job matching, LinkedIn optimizer, skill roadmaps",
    date: "2026",
    headline: "Intelligent career co-pilot for students, 100% free",
    details: "ATS scoring, bullet rewrites, keyword gap detection, match scoring, cold outreach generation. Gemini + Groq fallback",
    tech: ["Next.js", "Supabase", "Gemini", "Groq", "Recharts"],
    github: "https://github.com/Mansi2221/careerlens-ai",
    screenshot: "/shots/careerlens.png",
    previewColor: "#8b5cf6",
  },
  {
    num: "06",
    title: "GitPulse",
    tagline: "Developer intelligence dashboard — paste a GitHub username, get instant analytics",
    date: "2026",
    headline: "Instant GitHub profile analytics from any public username",
    details: "Contribution heatmap, language distribution, repo quality table, coding patterns, activity timeline. No API key required",
    tech: ["Next.js", "GitHub API", "Recharts", "Vercel"],
    demo: "https://gitpulse.vercel.app",
    github: "https://github.com/Mansi2221/gitpulse",
    screenshot: "/shots/gitpulse.png",
    previewColor: "#2a9d8f",
  },
];
