export interface SkillGroup {
  category: string;
  items: string[];
}

export const skills: SkillGroup[] = [
  {
    category: "Languages",
    items: ["Python", "Java", "TypeScript", "SQL"],
  },
  {
    category: "GenAI & Agents",
    items: [
      "LLMs", "Agentic AI", "Multi-Agent Systems",
      "LangGraph", "CrewAI", "LangChain", "LlamaIndex",
      "MCP", "GPT-5", "Claude API", "Claude Code",
      "Gemini", "Llama", "Azure OpenAI", "IBM watsonx.ai",
    ],
  },
  {
    category: "RAG & LLM Engineering",
    items: [
      "RAG", "Text-to-SQL", "Vector Embeddings",
      "Semantic Search", "Prompt Engineering",
      "Context Engineering", "Tool Calling", "Self-Reflection",
    ],
  },
  {
    category: "Evaluation & Safety",
    items: [
      "Ragas", "TruLens", "LangSmith",
      "NVIDIA NeMo Guardrails", "Guardrails AI",
      "Prompt Injection Mitigation", "Data Leakage Prevention",
      "Hallucination Mitigation", "LLM Observability",
    ],
  },
  {
    category: "Backend & APIs",
    items: [
      "FastAPI", "Flask", "Spring Boot",
      "REST APIs", "Microservices", "API Design",
    ],
  },
  {
    category: "Data",
    items: [
      "PostgreSQL", "MongoDB", "Redis",
      "Pinecone", "pgvector", "ETL", "Data Integration",
    ],
  },
  {
    category: "Cloud & DevOps",
    items: [
      "Azure", "AWS", "Docker", "Kubernetes",
      "OpenShift", "Jenkins", "GitHub Actions", "CI/CD",
    ],
  },
  {
    category: "Testing",
    items: ["PyTest", "JUnit", "Unit Testing", "Data Validation"],
  },
];
