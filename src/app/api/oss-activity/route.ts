type Pr = { repo: string; title: string; url: string; state: "open" | "merged" | "closed"; number: number };
type Payload = {
  openPrs: number;
  mergedPrs: number;
  reviews: number;
  repos: number;
  latest: Pr[];
  updatedAt: string;
};

const USER = "Mansi2221";
const GH = "https://api.github.com";

async function ghSearch(q: string): Promise<{ total_count: number; items: unknown[] }> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`${GH}/search/issues?q=${encodeURIComponent(q)}&per_page=30&sort=created&order=desc`, {
    headers,
    next: { revalidate: 1800 },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  return res.json();
}

const FALLBACK: Payload = {
  openPrs: 32,
  mergedPrs: 0,
  reviews: 44,
  repos: 16,
  latest: [
    { repo: "qdrant/qdrant-client", title: "fix: let api_key replace an api-key header for gRPC too", url: "https://github.com/qdrant/qdrant-client/pull/1750", state: "open", number: 1750 },
    { repo: "huggingface/datasets", title: 'fix: typo "ouput" -> "output" in test_formatting', url: "https://github.com/huggingface/datasets/pull/9326", state: "open", number: 9326 },
    { repo: "stanfordnlp/dspy", title: "fix: MCP tools no longer declare optional arguments as required", url: "https://github.com/stanfordnlp/dspy/pull/10992", state: "open", number: 10992 },
  ],
  updatedAt: new Date().toISOString(),
};

export async function GET() {
  try {
    const [open, merged, reviewed] = await Promise.all([
      ghSearch(`author:${USER} is:pr is:open -user:${USER}`),
      ghSearch(`author:${USER} is:pr is:merged -user:${USER}`),
      ghSearch(`reviewed-by:${USER} is:pr -user:${USER}`),
    ]);

    type Item = { repository_url: string; title: string; html_url: string; state: string; pull_request?: { merged_at?: string | null }; number: number };
    const openItems = open.items as Item[];
    const repos = new Set(openItems.map((i) => i.repository_url));

    const latest: Pr[] = openItems.slice(0, 6).map((i) => ({
      repo: i.repository_url.replace("https://api.github.com/repos/", ""),
      title: i.title,
      url: i.html_url,
      state: i.pull_request?.merged_at ? "merged" : (i.state as "open" | "closed"),
      number: i.number,
    }));

    const payload: Payload = {
      openPrs: open.total_count,
      mergedPrs: merged.total_count,
      reviews: reviewed.total_count,
      repos: repos.size,
      latest,
      updatedAt: new Date().toISOString(),
    };
    return Response.json(payload, { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } });
  } catch {
    return Response.json(FALLBACK, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } });
  }
}
