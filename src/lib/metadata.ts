import type { Metadata } from "next";

const SITE_URL = "https://ask-mansi.vercel.app";

export function createMetadata(overrides: Partial<Metadata> = {}): Metadata {
  const title = overrides.title ?? "Ask Mansi";
  const description =
    (overrides.description as string) ??
    "AI-powered interactive portfolio with Three.js solar system";

  return {
    title,
    description,
    metadataBase: new URL(SITE_URL),
    openGraph: {
      title: title as string,
      description,
      url: SITE_URL,
      siteName: "Ask Mansi",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: title as string,
      description,
    },
    ...overrides,
  };
}
