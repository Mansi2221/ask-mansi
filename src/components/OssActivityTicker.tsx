"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Pr = { repo: string; title: string; url: string; state: string; number: number };
type Payload = {
  openPrs: number;
  mergedPrs: number;
  reviews: number;
  repos: number;
  latest: Pr[];
  updatedAt: string;
};

export default function OssActivityTicker() {
  const [data, setData] = useState<Payload | null>(null);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    let alive = true;
    fetch("/api/oss-activity")
      .then((r) => r.json())
      .then((d: Payload) => {
        if (alive) setData(d);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!data?.latest.length) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % data.latest.length), 3500);
    return () => clearInterval(t);
  }, [data]);

  if (!data) return null;
  const pr = data.latest[idx];

  return (
    <div
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: "11px",
        color: "var(--meta)",
        letterSpacing: "0.02em",
        marginTop: "18px",
        display: "flex",
        alignItems: "center",
        gap: "14px",
        flexWrap: "wrap",
      }}
    >
      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
        <span
          style={{
            width: "6px",
            height: "6px",
            borderRadius: "50%",
            background: "#22c55e",
            boxShadow: "0 0 8px #22c55e",
            animation: "oss-pulse 2s ease-in-out infinite",
          }}
        />
        <span style={{ color: "var(--text)", fontWeight: 500 }}>LIVE</span>
        <span>· OSS this week</span>
      </span>

      <span>
        <strong style={{ color: "var(--text)", fontWeight: 500 }}>{data.openPrs}</strong> open PRs
      </span>
      <span>·</span>
      <span>
        <strong style={{ color: "var(--text)", fontWeight: 500 }}>{data.reviews}</strong> reviews
      </span>
      <span>·</span>
      <span>
        <strong style={{ color: "var(--text)", fontWeight: 500 }}>{data.repos}</strong> repos
      </span>
      {data.mergedPrs > 0 && (
        <>
          <span>·</span>
          <span>
            <strong style={{ color: "var(--text)", fontWeight: 500 }}>{data.mergedPrs}</strong> merged
          </span>
        </>
      )}

      {pr && (
        <AnimatePresence mode="wait">
          <motion.a
            key={pr.url}
            href={pr.url}
            target="_blank"
            rel="noreferrer noopener"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.3 }}
            style={{
              color: "var(--text)",
              textDecoration: "none",
              borderLeft: "1px solid var(--border)",
              paddingLeft: "14px",
              maxWidth: "440px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
            title={`${pr.repo}#${pr.number} — ${pr.title}`}
          >
            <span style={{ color: "var(--meta)" }}>{pr.repo}</span>
            <span> · {pr.title}</span>
          </motion.a>
        </AnimatePresence>
      )}

      <style>{`
        @keyframes oss-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.55; transform: scale(0.85); }
        }
      `}</style>
    </div>
  );
}
