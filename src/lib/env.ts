function required(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required env var: ${key}`);
  return value;
}

function optional(key: string, fallback = ""): string {
  return process.env[key] ?? fallback;
}

export const env = {
  get anthropicApiKey() {
    return optional("ANTHROPIC_API_KEY");
  },
  get googleApiKey() {
    return optional("GOOGLE_GENERATIVE_AI_API_KEY");
  },
  get nodeEnv() {
    return optional("NODE_ENV", "development");
  },
  get isProduction() {
    return this.nodeEnv === "production";
  },
  get vercelUrl() {
    return optional("VERCEL_URL");
  },
} as const;
