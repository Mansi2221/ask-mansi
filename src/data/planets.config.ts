export interface PlanetStory {
  index: number;       // PLANET_DATA index (0-8)
  slug: string;        // URL hash fragment
  num: string;         // display order "01"-"09"
  name: string;        // short caps name
  title: string;       // headline
  tagline: string;
  story: string;       // 3-4 line narrative
  fdeLine: string;     // italic mono closing line
  chips: { label: string; url?: string }[];
  visualType: "demo" | "eval" | "github" | "translator" | "terminal" | "guardrails" | "globe" | "spotlight" | "pipeline";
}

export const PLANET_STORIES: PlanetStory[] = [
  {
    index: 5,
    slug: "keystone",
    num: "01",
    name: "KEYSTONE",
    title: "Permission-aware enterprise agent",
    tagline: "LLM agent made safe by enforcing permissions in code, not prompts",
    story: "Enterprise AI fails on permissions before it fails on intelligence. Keystone is a role-based access control layer over LLM tool execution: each role (Intern, Manager, Finance Admin) sees different data for the same query, with redactions enforced in code — not prompt instructions. A grounding checker catches hallucinated data, and an ablation study proves each component matters. This is the project I point to when someone asks what 'production-ready AI' means to me.",
    fdeLine: "Enterprise AI fails on permissions before it fails on intelligence.",
    chips: [
      { label: "GitHub", url: "https://github.com/Mansi2221/keystone" },
      { label: "Eval harness + ablation study" },
      { label: "[PLACEHOLDER] permission violation catch rate" },
    ],
    visualType: "demo",
  },
  {
    index: 7,
    slug: "forge",
    num: "02",
    name: "FORGE",
    title: "Build, evaluate, secure — one platform",
    tagline: "Multi-agent workflows with eval and guardrails baked in",
    story: "Forge is the eval and orchestration platform I wish existed when I started building agents. LangGraph multi-agent pipelines (Planner → Researcher → Executor → Reviewer), RAG with citation, side-by-side LLM eval across models, and prompt injection + PII guardrails — all in one place. I built it because at IBM, every PoC needed the same scaffolding: an eval harness, a guardrail layer, and a way to compare outputs. So I stopped rebuilding it and made it a product.",
    fdeLine: "Evals are how I earn a customer's trust.",
    chips: [
      { label: "GitHub", url: "https://github.com/Mansi2221/forge" },
      { label: "Live demo", url: "https://web-lyart-gamma-37.vercel.app" },
      { label: "45% inaccuracy caught via eval harness" },
    ],
    visualType: "eval",
  },
  {
    index: 2,
    slug: "opensource",
    num: "03",
    name: "OPEN SOURCE",
    title: "I ship into codebases I didn't write",
    tagline: "Contributing to qdrant, huggingface, dspy, and more",
    story: "I don't just use frameworks — I read them, break them, and send patches upstream. Contributions to qdrant/qdrant-client, huggingface/datasets, stanfordnlp/dspy across API fixes, test corrections, and MCP tooling. The stats below are live from my GitHub. The best way to learn a system is to fix something in it, and the best way to prove you can parachute into unfamiliar code is to do it every week in public.",
    fdeLine: "FDE means parachuting into unfamiliar code. I practice that every week.",
    chips: [
      { label: "Google Summer of Code 2022" },
      { label: "Live OSS stats →" },
      { label: "GitHub", url: "https://github.com/Mansi2221" },
    ],
    visualType: "github",
  },
  {
    index: 6,
    slug: "translator",
    num: "04",
    name: "TRANSLATOR",
    title: "Business ⇄ engineering",
    tagline: "Half of forward deployment is listening",
    story: "I have an MBA in Marketing (Gold Medalist, #1 in cohort) and an MS in Business Analytics from Purdue on a 100% merit scholarship. That's not a detour — it's the other half of the job. At IBM, every engagement started with a client conversation, not a feature list. The best PoCs came from spending days in the client's workflow before writing a line of code. I translate what the client says into what they actually need — and then I build it.",
    fdeLine: "Half of forward deployment is listening.",
    chips: [
      { label: "MBA Marketing — Gold Medalist (#1)" },
      { label: "MS BAIM, Purdue — 100% Merit Scholar" },
      { label: "10+ client PoCs delivered at IBM" },
    ],
    visualType: "translator",
  },
  {
    index: 4,
    slug: "deploy",
    num: "05",
    name: "DEPLOY",
    title: "3+ years shipping into real enterprises",
    tagline: "Production is the only demo that counts",
    story: "Cybage (Jun 2021 – Jul 2023): Java/Spring Boot REST APIs — PostgreSQL optimization for 10% faster response times, Redis caching, Docker/Jenkins CI/CD cutting deployment steps by 15%. Hexaware (Aug 2023 – Jul 2025): RAG pipelines improved retrieval by 15%, semantic search cut manual research by 45%, CrewAI multi-agent automation reduced manual handling by 20%. IBM (May – Aug 2026): 10+ GenAI PoCs with client stakeholders, multi-agent workflows with LangGraph, 45% fewer inaccurate responses via eval harnesses.",
    fdeLine: "Production is the only demo that counts.",
    chips: [
      { label: "Cybage — Backend Engineer" },
      { label: "Hexaware — AI Engineer" },
      { label: "IBM — Forward Deployed Engineer" },
    ],
    visualType: "terminal",
  },
  {
    index: 3,
    slug: "guardrails",
    num: "06",
    name: "GUARDRAILS",
    title: "Making AI safe to say yes",
    tagline: "The safety layer that turns 'we're not ready' into 'let's go'",
    story: "Enterprise stakeholders don't block AI because they don't want it — they block it because they're afraid of what it might do. I build the safety layer: NeMo Guardrails for content policy, prompt injection mitigation, PHI redaction, audit trails. At IBM, this discipline turned skeptical compliance teams into champions. Guardrails aren't a tax on velocity — they're what makes velocity possible.",
    fdeLine: "Guardrails aren't a tax on velocity — they make velocity possible.",
    chips: [
      { label: "NeMo Guardrails + Guardrails AI" },
      { label: "Prompt injection mitigation" },
      { label: "45% fewer inaccurate responses" },
    ],
    visualType: "guardrails",
  },
  {
    index: 0,
    slug: "origin",
    num: "07",
    name: "ORIGIN",
    title: "From Maharashtra to New York",
    tagline: "Three countries, two degrees, one trajectory",
    story: "I grew up in Maharashtra, India — studied Electronics & Telecom, graduated top of my class, and spent two years building backend systems at Cybage before the AI wave pulled me in. Hexaware gave me enterprise AI at scale. Then Purdue, on a 100% merit scholarship, to bridge the gap between building models and deploying them where they matter. IBM brought it full circle: shipping GenAI into real client environments.",
    fdeLine: "I've learned to operate in unfamiliar environments fast — that's the job.",
    chips: [
      { label: "B.Tech E&TC — University Topper" },
      { label: "MS BAIM, Purdue — 100% Merit Scholar" },
      { label: "3 countries, 3 industries" },
    ],
    visualType: "globe",
  },
  {
    index: 1,
    slug: "handoff",
    num: "08",
    name: "HANDOFF",
    title: "Teaching & leading",
    tagline: "If I can teach it, I can hand it off to your team",
    story: "I produced TEDx for 500+ attendees, TA'd Reinforcement Learning & LLMs and Data Mining at Purdue, and led the BAIM Club as VP. Teaching forces clarity — if I can't explain a retrieval pipeline to a room of business students, I don't understand it well enough to deploy it for a client. Every IBM engagement ended with the client's engineers owning the code, not waiting on mine.",
    fdeLine: "The best measure of my work is how quickly they forget they needed help.",
    chips: [
      { label: "TEDx Executive Producer — 500+ attendees" },
      { label: "TA: RL & LLMs, Data Mining" },
      { label: "VP, BAIM Club — Purdue" },
    ],
    visualType: "spotlight",
  },
  {
    index: 8,
    slug: "eligible",
    num: "09",
    name: "ELIGIBLE",
    title: "Healthcare data, handled right",
    tagline: "The hardest integration problems are the ones worth solving",
    story: "Clinical trial matching on harmonized OMOP data with agentic reasoning and PHI governance. Eligible harmonizes multi-source clinical data to OMOP CDM, structures free-text eligibility into checkable logic, scores matches on the n2c2 benchmark, and maintains a Merkle audit trail. FHIR and mCODE output. The kind of problem where getting the data layer wrong means patients don't get matched to trials that could help them.",
    fdeLine: "The hardest integration problems are the ones worth solving.",
    chips: [
      { label: "GitHub", url: "https://github.com/Mansi2221/eligible" },
      { label: "OMOP CDM + FHIR/mCODE" },
      { label: "[PLACEHOLDER] match accuracy" },
    ],
    visualType: "pipeline",
  },
];

export const PLANET_STORY_MAP: Record<number, PlanetStory> = Object.fromEntries(
  PLANET_STORIES.map((s) => [s.index, s])
);

export const PLANET_SLUG_MAP: Record<string, PlanetStory> = Object.fromEntries(
  PLANET_STORIES.map((s) => [s.slug, s])
);
