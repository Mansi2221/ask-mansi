import type { Metadata } from "next";
import { Archivo, JetBrains_Mono, Pixelify_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const pixelify = Pixelify_Sans({
  subsets: ["latin"],
  variable: "--font-pixel",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const switzer = localFont({
  src: [
    { path: "../fonts/Switzer-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Switzer-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-switzer",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mansi Patil — AI Engineer · Forward Deployed Engineering",
  description:
    "I take AI from prototype to production with customers. AI Engineer with 4+ years building GenAI systems, RAG pipelines, and multi-agent workflows. MS Purdue '26.",
  metadataBase: new URL("https://ask-mansi.vercel.app"),
  alternates: { canonical: "/" },
  openGraph: {
    title: "Mansi Patil — AI Engineer",
    description: "I take AI from prototype to production with customers.",
    type: "website",
    url: "https://ask-mansi.vercel.app",
    siteName: "Mansi Patil — Portfolio",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mansi Patil — AI Engineer",
    description: "I take AI from prototype to production with customers.",
  },
  robots: { index: true, follow: true },
  category: "technology",
  keywords: [
    "AI Engineer",
    "Forward Deployed Engineer",
    "Mansi Patil",
    "GenAI",
    "RAG",
    "LLM",
    "multi-agent",
    "Purdue",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${jetbrains.variable} ${pixelify.variable} ${switzer.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme')||'dark';document.documentElement.setAttribute('data-theme',t)}catch(e){document.documentElement.setAttribute('data-theme','dark')}})()`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Mansi Patil",
              jobTitle: "AI Engineer",
              url: "https://ask-mansi.vercel.app",
              sameAs: [
                "https://github.com/Mansi2221",
                "https://linkedin.com/in/mansi-patil-purdue",
              ],
              alumniOf: {
                "@type": "CollegeOrUniversity",
                name: "Purdue University",
              },
              knowsAbout: [
                "Artificial Intelligence",
                "Machine Learning",
                "RAG Pipelines",
                "Multi-Agent Systems",
                "LLM Applications",
              ],
            }),
          }}
        />
      </head>
      <body className="min-h-dvh antialiased" style={{ background: "var(--bg)", color: "var(--text)" }}>
        <a href="#main-content" className="skip-link">Skip to main content</a>
        {children}
      </body>
    </html>
  );
}
