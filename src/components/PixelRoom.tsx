"use client";

import { useRef, useEffect, useState, useCallback } from "react";

/* ═══════════════════════════════════════════════════════
   PALETTE — pink luminance ramp + accent
   ═══════════════════════════════════════════════════════ */
const P = {
  ink: "#1a1a2e",
  shadow: "#3d2b50",
  deep: "#5c3d6e",
  primary: "#FF4FA3",
  light: "#FF85C1",
  blush: "#FFC2DF",
  cream: "#FFF4F8",
  accent: "#3DD9C1",
  skin: "#FBBF7C",
  skinShadow: "#E09A54",
  // Realistic office colors
  woodDark: "#6B4226",
  wood: "#8B5E3C",
  woodLight: "#A97B50",
  woodHighlight: "#C4956A",
  floorA: "#D4C4A8",
  floorB: "#C9B898",
  carpetA: "#6B7B8D",
  carpetB: "#5D6D7E",
  wallDark: "#2C2444",
  wallMid: "#3D3458",
  wallLight: "#4E4570",
  chairDark: "#2D2D3D",
  chairMid: "#404055",
  chairLight: "#555570",
  metalGrey: "#808898",
  metalDark: "#4A4A5A",
};

/* ═══════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════ */
const TILE = 16;
const MAP_COLS = 40;
const MAP_ROWS = 25;
const VIEW_W = 480; // 30 tiles — 16:9-ish (480x272)
const VIEW_H = 272; // 17 tiles
const VIEW_COLS = VIEW_W / TILE;
const VIEW_ROWS = Math.ceil(VIEW_H / TILE);

/* ═══════════════════════════════════════════════════════
   TILE TYPES
   ═══════════════════════════════════════════════════════ */
const T = {
  VOID: 0, FLOOR: 1, WALL: 2, DESK: 3, BADGE: 4, WHITEBOARD: 5,
  SERVER: 6, SCREEN: 7, STAIRS_UP: 8, STAIRS_DN: 9, PLANT: 10,
  CHAIR: 11, TABLE: 12, DOOR: 13, BOOKSHELF: 14, TERMINAL: 15,
  WINDOW: 16, RUG: 17, LAMP: 18, COFFEE: 19, FILING: 20,
};

const SOLID = new Set([T.WALL, T.DESK, T.SERVER, T.BOOKSHELF, T.TABLE, T.FILING, T.WINDOW, T.COFFEE, T.LAMP]);

/* ═══════════════════════════════════════════════════════
   FLOOR 1 — reception, workspace, meeting, server, kitchen
   ═══════════════════════════════════════════════════════ */
const FLOOR1: number[][] = (() => {
  const m = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(T.VOID));
  const fill = (r1: number, c1: number, r2: number, c2: number, t: number) => {
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) m[r][c] = t;
  };
  const set = (r: number, c: number, t: number) => { m[r][c] = t; };

  // Outer shell: floor everywhere inside, walls on border
  fill(1, 1, 23, 38, T.FLOOR);
  fill(0, 0, 0, 39, T.WALL); fill(24, 0, 24, 39, T.WALL);
  for (let r = 0; r <= 24; r++) { set(r, 0, T.WALL); set(r, 39, T.WALL); }

  // === Reception (cols 1-9) ===
  // Badge gate
  set(10, 5, T.BADGE);
  // Reception desk + computer
  set(4, 3, T.DESK); set(4, 4, T.DESK); set(4, 5, T.SCREEN);
  set(5, 4, T.CHAIR);
  // Waiting chairs
  set(8, 2, T.CHAIR); set(8, 4, T.CHAIR);
  // Plants
  set(2, 2, T.PLANT); set(2, 7, T.PLANT);
  // Lamp
  set(6, 7, T.LAMP);
  // Rug in lobby
  set(7, 3, T.RUG); set(7, 4, T.RUG); set(7, 5, T.RUG);
  set(8, 3, T.RUG); set(8, 5, T.RUG);

  // Reception wall (separating lobby from rest)
  fill(0, 10, 24, 10, T.WALL);
  set(12, 10, T.FLOOR); set(13, 10, T.FLOOR); // door to workspace

  // === Kitchen / break area (top-left after reception, rows 1-8, cols 11-18) ===
  fill(0, 11, 0, 18, T.WALL);
  fill(8, 11, 8, 18, T.WALL);
  set(8, 14, T.FLOOR); // door
  set(2, 12, T.COFFEE); set(2, 13, T.COFFEE);
  set(4, 14, T.TABLE); set(4, 15, T.TABLE);
  set(3, 14, T.CHAIR); set(3, 15, T.CHAIR);
  set(5, 14, T.CHAIR); set(5, 15, T.CHAIR);
  set(2, 17, T.PLANT);
  set(6, 12, T.FILING);
  set(1, 15, T.WINDOW); set(1, 16, T.WINDOW);

  // === Open-plan workspace (center, rows 9-20, cols 11-27) ===
  // Desk cluster 1 (rows 10-11, cols 13-16)
  set(10, 13, T.DESK); set(10, 14, T.DESK); set(10, 15, T.SCREEN);
  set(11, 13, T.CHAIR);
  set(10, 16, T.DESK); set(10, 17, T.DESK); set(10, 18, T.SCREEN);
  set(11, 17, T.CHAIR);
  // Desk cluster 2 (rows 14-15, cols 13-16)
  set(14, 13, T.DESK); set(14, 14, T.DESK); set(14, 15, T.SCREEN);
  set(15, 13, T.CHAIR);
  set(14, 16, T.DESK); set(14, 17, T.DESK); set(14, 18, T.SCREEN);
  set(15, 17, T.CHAIR);
  // Desk cluster 3 (rows 10-11, cols 21-24)
  set(10, 21, T.DESK); set(10, 22, T.DESK); set(10, 23, T.SCREEN);
  set(11, 21, T.CHAIR);
  // Desk cluster 4 (rows 14-15, cols 21-24)
  set(14, 21, T.DESK); set(14, 22, T.DESK); set(14, 23, T.SCREEN);
  set(15, 21, T.CHAIR);
  // Filing cabinets between clusters
  set(12, 19, T.FILING); set(12, 20, T.FILING);
  set(16, 19, T.FILING);
  // Rugs in walkway
  fill(12, 13, 13, 14, T.RUG);
  fill(12, 15, 13, 16, T.RUG);
  // Plants and lamps
  set(9, 12, T.PLANT); set(9, 25, T.PLANT);
  set(16, 12, T.LAMP); set(16, 25, T.LAMP);
  set(18, 15, T.PLANT);
  // Windows on bottom wall
  set(23, 14, T.WINDOW); set(23, 16, T.WINDOW); set(23, 18, T.WINDOW);

  // === Meeting room (top-right, rows 1-8, cols 28-38) ===
  fill(0, 28, 0, 38, T.WALL);
  fill(8, 28, 8, 38, T.WALL);
  fill(1, 28, 7, 28, T.WALL);
  set(8, 32, T.FLOOR); // door
  // Conference table
  fill(3, 31, 3, 35, T.TABLE);
  // Chairs around table
  set(2, 31, T.CHAIR); set(2, 33, T.CHAIR); set(2, 35, T.CHAIR);
  set(4, 31, T.CHAIR); set(4, 33, T.CHAIR); set(4, 35, T.CHAIR);
  // Whiteboard
  set(1, 33, T.WHITEBOARD); set(1, 34, T.WHITEBOARD);
  // Windows
  set(1, 37, T.WINDOW); set(1, 36, T.WINDOW);
  set(6, 30, T.PLANT);

  // === Server room (bottom-right, rows 15-23, cols 30-38) ===
  fill(15, 30, 15, 38, T.WALL);
  fill(14, 30, 14, 38, T.WALL);
  set(14, 33, T.FLOOR); // narrow entry
  // Servers
  set(17, 32, T.SERVER); set(17, 33, T.SERVER); set(17, 34, T.SERVER); set(17, 35, T.SERVER);
  set(19, 32, T.SERVER); set(19, 33, T.SERVER); set(19, 34, T.SERVER); set(19, 35, T.SERVER);
  // Terminal
  set(21, 33, T.TERMINAL); set(21, 34, T.TERMINAL);
  set(22, 33, T.DESK);

  // === Stairs up (bottom-right corner) ===
  set(21, 37, T.STAIRS_UP); set(21, 38, T.STAIRS_UP);
  set(22, 37, T.STAIRS_UP); set(22, 38, T.STAIRS_UP);

  // Hallway lamps
  set(12, 26, T.LAMP); set(18, 26, T.LAMP);
  set(20, 12, T.PLANT); set(20, 26, T.PLANT);

  return m;
})();

/* Floor 2 */
const FLOOR2: number[][] = (() => {
  const m = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(T.VOID));
  const fill = (r1: number, c1: number, r2: number, c2: number, t: number) => {
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) m[r][c] = t;
  };
  const set = (r: number, c: number, t: number) => { m[r][c] = t; };

  fill(1, 1, 23, 38, T.FLOOR);
  fill(0, 0, 0, 39, T.WALL); fill(24, 0, 24, 39, T.WALL);
  for (let r = 0; r <= 24; r++) { set(r, 0, T.WALL); set(r, 39, T.WALL); }

  // Stairs down
  set(21, 37, T.STAIRS_DN); set(21, 38, T.STAIRS_DN);
  set(22, 37, T.STAIRS_DN); set(22, 38, T.STAIRS_DN);

  // === Eval lab (rows 1-10, cols 1-16) ===
  fill(10, 1, 10, 16, T.WALL);
  set(10, 8, T.FLOOR);
  set(3, 4, T.SCREEN); set(3, 6, T.SCREEN); set(3, 8, T.SCREEN); set(3, 10, T.SCREEN);
  set(4, 4, T.DESK); set(4, 6, T.DESK); set(4, 8, T.DESK); set(4, 10, T.DESK);
  set(5, 5, T.CHAIR); set(5, 7, T.CHAIR); set(5, 9, T.CHAIR);
  set(2, 14, T.BOOKSHELF); set(3, 14, T.BOOKSHELF);
  set(7, 3, T.PLANT); set(7, 13, T.LAMP);

  // === Deploy room (rows 1-10, cols 18-28) ===
  fill(10, 17, 10, 28, T.WALL);
  set(10, 22, T.FLOOR);
  set(3, 20, T.TERMINAL); set(3, 22, T.TERMINAL); set(3, 24, T.TERMINAL);
  set(4, 20, T.DESK); set(4, 22, T.DESK); set(4, 24, T.DESK);
  set(5, 21, T.CHAIR); set(5, 23, T.CHAIR);
  set(7, 19, T.PLANT); set(2, 26, T.FILING);

  // === Training room (rows 12-23, cols 1-16) ===
  fill(11, 1, 11, 16, T.WALL);
  set(11, 8, T.FLOOR);
  set(13, 7, T.WHITEBOARD); set(13, 8, T.WHITEBOARD);
  set(15, 4, T.CHAIR); set(15, 6, T.CHAIR); set(15, 8, T.CHAIR); set(15, 10, T.CHAIR);
  set(17, 4, T.CHAIR); set(17, 6, T.CHAIR); set(17, 8, T.CHAIR); set(17, 10, T.CHAIR);
  set(19, 3, T.PLANT); set(19, 13, T.PLANT);
  set(14, 13, T.LAMP);

  // === CTO office (rows 12-23, cols 18-38) ===
  fill(11, 17, 11, 38, T.WALL);
  set(11, 22, T.FLOOR);
  set(14, 28, T.DESK); set(14, 29, T.DESK); set(14, 30, T.SCREEN);
  set(15, 29, T.CHAIR);
  set(13, 34, T.BOOKSHELF); set(14, 34, T.BOOKSHELF);
  fill(17, 26, 18, 28, T.RUG);
  set(12, 36, T.WINDOW); set(12, 37, T.WINDOW);
  set(16, 24, T.PLANT); set(19, 32, T.LAMP);

  return m;
})();

/* ═══════════════════════════════════════════════════════
   NPCs & TASKS — same logic, cleaned up
   ═══════════════════════════════════════════════════════ */
interface NPC { x: number; y: number; floor: number; dir: number; name: string; taskId: number; }
const NPCS: NPC[] = [
  { x: 6, y: 12, floor: 0, dir: 2, name: "RECEPTIONIST", taskId: -1 },
  { x: 14, y: 4, floor: 0, dir: 0, name: "PRODUCT MGR", taskId: 0 },
  { x: 23, y: 3, floor: 0, dir: 2, name: "ARCHITECT", taskId: 1 },
  { x: 15, y: 11, floor: 0, dir: 0, name: "DEV LEAD", taskId: 2 },
  { x: 7, y: 5, floor: 1, dir: 2, name: "EVAL ENG", taskId: 3 },
  { x: 22, y: 21, floor: 0, dir: 2, name: "SEC OPS", taskId: 4 },
  { x: 22, y: 5, floor: 1, dir: 2, name: "DEPLOY ENG", taskId: 5 },
  { x: 8, y: 16, floor: 1, dir: 0, name: "CLIENT ENG", taskId: 6 },
];

interface Task {
  id: number; title: string; npcDialog: string; interactionType: string;
  fdeLine: string; artifactTitle: string; artifactLink: string; artifactProof: string[];
}

const TASKS: Task[] = [
  { id: 0, title: "Discovery Interview",
    npcDialog: "Hey, you must be the FDE. We've got data everywhere but our team can't find answers. Where do we start?",
    interactionType: "discovery", fdeLine: "The best PoCs start with shadowing, not coding.",
    artifactTitle: "Business ⇄ Engineering", artifactLink: "#planet-translator",
    artifactProof: ["10+ client PoCs delivered at IBM", "MS BAIM, Purdue — 100% Merit Scholar"] },
  { id: 1, title: "Scope the Pipeline",
    npcDialog: "We need an AI pipeline that answers questions from our docs. Sketch it out?",
    interactionType: "pipeline", fdeLine: "Scope before you build. Every time.",
    artifactTitle: "Forge — AI Agent Platform", artifactLink: "https://github.com/Mansi2221/forge",
    artifactProof: ["LangGraph multi-agent pipelines", "RAG with citation verification"] },
  { id: 2, title: "Build the RAG",
    npcDialog: "Pipeline skeleton is ready. Configure the retrieval — chunk size, overlap, and top-K matter.",
    interactionType: "rag", fdeLine: "RAG is plumbing. Get the plumbing wrong, nothing works.",
    artifactTitle: "Forge — Eval & Orchestration", artifactLink: "https://github.com/Mansi2221/forge",
    artifactProof: ["45% inaccuracy caught via eval harness", "Side-by-side LLM eval across models"] },
  { id: 3, title: "Run the Eval",
    npcDialog: "Four test results just came in. Two passed, two failed. One failure is a hallucination — find it.",
    interactionType: "eval", fdeLine: "If you can't measure it, you can't ship it.",
    artifactTitle: "Keystone — Permission-Aware Agent", artifactLink: "https://github.com/Mansi2221/keystone",
    artifactProof: ["Grounding checker catches hallucinated data", "Ablation study proves each component"] },
  { id: 4, title: "Lock It Down",
    npcDialog: "Before we ship, we need permissions. Three data requests incoming — classify each by user role.",
    interactionType: "permissions", fdeLine: "Guardrails aren't a tax. They're the unlock.",
    artifactTitle: "Guardrails & Keystone", artifactLink: "#planet-guardrails",
    artifactProof: ["RBAC over LLM tool execution", "45% fewer inaccurate responses"] },
  { id: 5, title: "Ship to Prod",
    npcDialog: "It's go time. Run through the deploy checklist before you hit that button.",
    interactionType: "deploy", fdeLine: "Production is the only demo that counts.",
    artifactTitle: "3+ Years Shipping", artifactLink: "#planet-deploy",
    artifactProof: ["Cybage → Hexaware → IBM", "Docker/Jenkins CI/CD, 10+ GenAI PoCs"] },
  { id: 6, title: "Hand It Off",
    npcDialog: "The system works. Now make sure my team can own it without you. What's the handoff summary?",
    interactionType: "handoff", fdeLine: "The best measure of my work is how quickly they forget they needed help.",
    artifactTitle: "Teaching & Leading", artifactLink: "#planet-handoff",
    artifactProof: ["TEDx Producer — 500+ attendees", "TA: RL & LLMs, Data Mining at Purdue"] },
];

/* ═══════════════════════════════════════════════════════
   TILE DRAWING — proper pixel art with shading
   ═══════════════════════════════════════════════════════ */
function drawTile(ctx: CanvasRenderingContext2D, type: number, px: number, py: number, frame: number) {
  switch (type) {
    case T.FLOOR: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.floorB;
      ctx.fillRect(px, py + 15, 16, 1); ctx.fillRect(px + 15, py, 1, 16);
      break;
    }
    case T.WALL: {
      ctx.fillStyle = P.wallDark; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.wallMid; ctx.fillRect(px + 1, py + 1, 14, 10);
      ctx.fillStyle = P.wallLight; ctx.fillRect(px + 1, py + 1, 14, 1);
      ctx.fillStyle = P.wallDark; ctx.fillRect(px, py + 11, 16, 1);
      ctx.fillStyle = P.deep; ctx.fillRect(px + 1, py + 12, 14, 3);
      ctx.fillStyle = P.shadow; ctx.fillRect(px + 7, py + 12, 1, 3);
      break;
    }
    case T.DESK: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.woodDark;
      ctx.fillRect(px + 1, py + 13, 2, 3); ctx.fillRect(px + 13, py + 13, 2, 3);
      ctx.fillStyle = P.wood; ctx.fillRect(px, py + 3, 16, 10);
      ctx.fillStyle = P.woodLight; ctx.fillRect(px + 1, py + 4, 14, 8);
      ctx.fillStyle = P.woodHighlight; ctx.fillRect(px + 2, py + 4, 6, 1);
      ctx.fillStyle = P.woodDark;
      ctx.fillRect(px, py + 3, 16, 1); ctx.fillRect(px, py + 12, 16, 1);
      break;
    }
    case T.SCREEN: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.metalDark; ctx.fillRect(px + 6, py + 12, 4, 3);
      ctx.fillStyle = P.metalGrey; ctx.fillRect(px + 5, py + 14, 6, 2);
      ctx.fillStyle = P.ink; ctx.fillRect(px + 1, py + 1, 14, 11);
      ctx.fillStyle = "#2a4a6a"; ctx.fillRect(px + 2, py + 2, 12, 9);
      ctx.fillStyle = "#4488cc";
      ctx.fillRect(px + 3, py + 3, 7, 1); ctx.fillRect(px + 3, py + 5, 4, 1);
      ctx.fillStyle = P.accent;
      ctx.fillRect(px + 3, py + 7, 6, 1); ctx.fillRect(px + 8, py + 3, 3, 1);
      ctx.fillStyle = P.primary; ctx.fillRect(px + 3, py + 9, 5, 1);
      const sl = (frame >> 3) % 9;
      ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(px + 2, py + 2 + sl, 12, 1);
      break;
    }
    case T.CHAIR: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.metalDark; ctx.fillRect(px + 6, py + 13, 4, 3);
      ctx.fillStyle = P.chairDark; ctx.fillRect(px + 3, py + 5, 10, 8);
      ctx.fillStyle = P.chairMid; ctx.fillRect(px + 4, py + 6, 8, 5);
      ctx.fillStyle = P.chairLight; ctx.fillRect(px + 5, py + 6, 4, 1);
      ctx.fillStyle = P.chairDark; ctx.fillRect(px + 2, py + 5, 2, 7); ctx.fillRect(px + 12, py + 5, 2, 7);
      break;
    }
    case T.BADGE: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.metalGrey; ctx.fillRect(px + 3, py + 2, 10, 12);
      ctx.fillStyle = P.metalDark; ctx.fillRect(px + 4, py + 3, 8, 6);
      ctx.fillStyle = P.accent;
      const scanY = (frame >> 2) % 6;
      ctx.fillRect(px + 4, py + 3 + scanY, 8, 1);
      ctx.fillStyle = P.accent; ctx.fillRect(px + 7, py + 11, 2, 2);
      ctx.fillStyle = "#fff"; ctx.fillRect(px + 5, py + 4, 6, 1);
      break;
    }
    case T.WHITEBOARD: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.metalGrey; ctx.fillRect(px + 1, py + 1, 14, 13);
      ctx.fillStyle = "#f0f0f0"; ctx.fillRect(px + 2, py + 2, 12, 10);
      ctx.fillStyle = P.primary;
      ctx.fillRect(px + 3, py + 4, 6, 1); ctx.fillRect(px + 4, py + 6, 5, 1);
      ctx.fillStyle = "#4488cc"; ctx.fillRect(px + 3, py + 8, 7, 1);
      ctx.fillStyle = P.metalDark; ctx.fillRect(px + 3, py + 12, 10, 2);
      ctx.fillStyle = "#e53935"; ctx.fillRect(px + 4, py + 12, 2, 1);
      ctx.fillStyle = "#2196f3"; ctx.fillRect(px + 7, py + 12, 2, 1);
      break;
    }
    case T.SERVER: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.ink; ctx.fillRect(px + 2, py + 1, 12, 14);
      ctx.fillStyle = P.metalDark; ctx.fillRect(px + 3, py + 2, 10, 12);
      ctx.fillStyle = P.ink;
      for (let i = 0; i < 4; i++) ctx.fillRect(px + 4, py + 3 + i * 3, 8, 1);
      ctx.fillStyle = "#44ff66"; ctx.fillRect(px + 11, py + 3, 1, 1);
      ctx.fillStyle = ((frame >> 4) & 1) ? "#44ff66" : "#ff4444";
      ctx.fillRect(px + 11, py + 6, 1, 1);
      ctx.fillStyle = "#44ff66"; ctx.fillRect(px + 11, py + 9, 1, 1);
      break;
    }
    case T.TERMINAL: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.ink; ctx.fillRect(px + 1, py + 1, 14, 12);
      ctx.fillStyle = "#0d1117"; ctx.fillRect(px + 2, py + 2, 12, 10);
      ctx.fillStyle = "#58a6ff";
      ctx.fillRect(px + 3, py + 3, 4, 1); ctx.fillRect(px + 8, py + 3, 3, 1);
      ctx.fillStyle = P.accent;
      ctx.fillRect(px + 4, py + 5, 6, 1); ctx.fillRect(px + 3, py + 7, 5, 1);
      ctx.fillStyle = "#f0883e"; ctx.fillRect(px + 9, py + 7, 2, 1);
      ctx.fillStyle = "#7ee787"; ctx.fillRect(px + 4, py + 9, 7, 1);
      if ((frame >> 3) & 1) { ctx.fillStyle = "#fff"; ctx.fillRect(px + 3, py + 9, 1, 1); }
      ctx.fillStyle = P.metalDark; ctx.fillRect(px + 5, py + 13, 6, 2);
      break;
    }
    case T.PLANT: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = "#8B5E3C"; ctx.fillRect(px + 4, py + 10, 8, 5);
      ctx.fillStyle = "#A97B50"; ctx.fillRect(px + 5, py + 11, 6, 3);
      ctx.fillStyle = "#2d7a4f"; ctx.fillRect(px + 5, py + 4, 6, 6);
      ctx.fillStyle = "#45b872"; ctx.fillRect(px + 3, py + 5, 3, 4); ctx.fillRect(px + 10, py + 5, 3, 4);
      ctx.fillStyle = "#1e5a38"; ctx.fillRect(px + 7, py + 3, 2, 3);
      ctx.fillStyle = "#6fdc9a"; ctx.fillRect(px + 6, py + 5, 1, 1); ctx.fillRect(px + 9, py + 6, 1, 1);
      break;
    }
    case T.TABLE: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.woodDark; ctx.fillRect(px + 1, py + 14, 2, 2); ctx.fillRect(px + 13, py + 14, 2, 2);
      ctx.fillStyle = P.wood; ctx.fillRect(px, py + 4, 16, 10);
      ctx.fillStyle = P.woodLight; ctx.fillRect(px + 1, py + 5, 14, 8);
      ctx.fillStyle = P.woodHighlight; ctx.fillRect(px + 2, py + 5, 6, 1);
      ctx.fillStyle = P.woodDark; ctx.fillRect(px, py + 4, 16, 1); ctx.fillRect(px, py + 12, 16, 1);
      break;
    }
    case T.STAIRS_UP: case T.STAIRS_DN: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.woodLight;
      for (let i = 0; i < 4; i++) {
        const w = 12 - i * 2;
        ctx.fillRect(px + 2 + i, py + i * 4, w, 3);
      }
      ctx.fillStyle = P.woodDark;
      for (let i = 0; i < 4; i++) ctx.fillRect(px + 2 + i, py + i * 4 + 3, 12 - i * 2, 1);
      ctx.fillStyle = P.ink; ctx.font = "bold 7px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(type === T.STAIRS_UP ? "▲" : "▼", px + 8, py + 10);
      ctx.textAlign = "start";
      break;
    }
    case T.DOOR: {
      ctx.fillStyle = P.woodDark; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.wood; ctx.fillRect(px + 2, py, 12, 16);
      ctx.fillStyle = P.woodLight; ctx.fillRect(px + 4, py + 2, 8, 6);
      ctx.fillStyle = "#d4aa70"; ctx.fillRect(px + 11, py + 7, 2, 2);
      break;
    }
    case T.BOOKSHELF: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.woodDark; ctx.fillRect(px + 1, py + 1, 14, 14);
      ctx.fillStyle = P.wood; ctx.fillRect(px + 2, py + 2, 12, 12);
      const bookColors = ["#e53935", "#2196f3", "#4caf50", P.primary, "#ff9800", P.accent];
      for (let row = 0; row < 3; row++) {
        const ry = py + 2 + row * 4;
        ctx.fillStyle = P.woodDark; ctx.fillRect(px + 2, ry + 3, 12, 1);
        for (let b = 0; b < 4; b++) {
          ctx.fillStyle = bookColors[(row * 4 + b) % bookColors.length];
          ctx.fillRect(px + 2 + b * 3, ry, 2, 3);
          ctx.fillStyle = P.woodDark;
          ctx.fillRect(px + 2 + b * 3 + 2, ry, 1, 3);
        }
      }
      break;
    }
    case T.WINDOW: {
      ctx.fillStyle = P.wallMid; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.woodDark; ctx.fillRect(px + 1, py + 2, 14, 12);
      ctx.fillStyle = "#87CEEB";
      ctx.fillRect(px + 2, py + 3, 5, 5); ctx.fillRect(px + 9, py + 3, 5, 5);
      ctx.fillRect(px + 2, py + 9, 5, 4); ctx.fillRect(px + 9, py + 9, 5, 4);
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.fillRect(px + 3, py + 4, 2, 2); ctx.fillRect(px + 10, py + 4, 2, 2);
      break;
    }
    case T.RUG: {
      ctx.fillStyle = P.carpetA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.carpetB;
      ctx.fillRect(px, py, 16, 1); ctx.fillRect(px, py + 15, 16, 1);
      ctx.fillRect(px, py, 1, 16); ctx.fillRect(px + 15, py, 1, 16);
      ctx.fillStyle = P.primary;
      ctx.fillRect(px + 7, py + 4, 2, 2); ctx.fillRect(px + 5, py + 6, 2, 2);
      ctx.fillRect(px + 9, py + 6, 2, 2); ctx.fillRect(px + 7, py + 8, 2, 2);
      break;
    }
    case T.LAMP: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = "rgba(255,230,180,0.4)"; ctx.fillRect(px + 2, py + 1, 12, 8);
      ctx.fillStyle = "#f5e6d0"; ctx.fillRect(px + 4, py + 2, 8, 5);
      ctx.fillStyle = "#ffe4b5"; ctx.fillRect(px + 5, py + 3, 6, 3);
      ctx.fillStyle = P.metalGrey; ctx.fillRect(px + 7, py + 7, 2, 8);
      ctx.fillStyle = P.metalDark; ctx.fillRect(px + 5, py + 14, 6, 2);
      break;
    }
    case T.COFFEE: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.metalDark; ctx.fillRect(px + 2, py + 4, 12, 10);
      ctx.fillStyle = P.metalGrey; ctx.fillRect(px + 3, py + 5, 10, 8);
      ctx.fillStyle = P.ink; ctx.fillRect(px + 2, py + 3, 12, 2);
      ctx.fillStyle = "#44ff66"; ctx.fillRect(px + 10, py + 7, 2, 2);
      if ((frame >> 4) & 1) {
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.fillRect(px + 5, py + 1, 1, 2); ctx.fillRect(px + 8, py + 2, 1, 1);
      }
      break;
    }
    case T.FILING: {
      ctx.fillStyle = P.floorA; ctx.fillRect(px, py, 16, 16);
      ctx.fillStyle = P.metalDark; ctx.fillRect(px + 2, py + 1, 12, 14);
      ctx.fillStyle = P.chairMid; ctx.fillRect(px + 3, py + 2, 10, 12);
      ctx.fillStyle = P.metalGrey;
      ctx.fillRect(px + 6, py + 3, 4, 1);
      ctx.fillRect(px + 6, py + 7, 4, 1);
      ctx.fillRect(px + 6, py + 11, 4, 1);
      ctx.fillStyle = P.metalDark;
      ctx.fillRect(px + 3, py + 5, 10, 1);
      ctx.fillRect(px + 3, py + 9, 10, 1);
      break;
    }
    default: {
      ctx.fillStyle = P.ink; ctx.fillRect(px, py, 16, 16);
    }
  }
}

/* ═══════════════════════════════════════════════════════
   CHARACTER DRAWING — proper pixel sprite
   ═══════════════════════════════════════════════════════ */
function drawCharacter(ctx: CanvasRenderingContext2D, px: number, py: number, dir: number, walkFrame: number, isNPC: boolean) {
  const bodyColor = isNPC ? P.accent : P.primary;
  const bodyDark = isNPC ? "#2A9D8F" : "#CC3D82";
  const f = walkFrame % 4;
  const walk = f === 0 ? 0 : f === 1 ? -1 : f === 2 ? 0 : 1;

  // Shadow
  ctx.fillStyle = "rgba(43,10,30,0.25)";
  ctx.fillRect(px + 2, py + 16, 10, 2);

  // Legs
  ctx.fillStyle = "#3a3a4a";
  ctx.fillRect(px + 4 + walk, py + 14, 3, 4);
  ctx.fillRect(px + 7 - walk, py + 14, 3, 4);

  // Body
  ctx.fillStyle = bodyColor;
  ctx.fillRect(px + 3, py + 8, 8, 7);
  ctx.fillStyle = bodyDark;
  ctx.fillRect(px + 3, py + 13, 8, 2); // bottom of shirt darker
  // Collar highlight
  ctx.fillStyle = P.cream;
  ctx.fillRect(px + 5, py + 8, 4, 1);

  // Arms
  ctx.fillStyle = bodyColor;
  ctx.fillRect(px + 1, py + 9, 2, 5);
  ctx.fillRect(px + 11, py + 9, 2, 5);

  // Head
  ctx.fillStyle = P.skin;
  ctx.fillRect(px + 3, py + 2, 8, 7);
  ctx.fillStyle = P.skinShadow;
  ctx.fillRect(px + 3, py + 7, 8, 2); // chin shadow

  // Hair
  ctx.fillStyle = P.ink;
  ctx.fillRect(px + 2, py + 1, 10, 3);
  if (dir === 0 || dir === 2) {
    ctx.fillRect(px + 2, py + 2, 2, 3); // side hair left
    ctx.fillRect(px + 10, py + 2, 2, 3); // side hair right
  } else if (dir === 1) {
    ctx.fillRect(px + 2, py + 2, 2, 4);
  } else {
    ctx.fillRect(px + 10, py + 2, 2, 4);
  }

  // Eyes
  ctx.fillStyle = P.ink;
  if (dir === 2 || dir === 0) { // front or back
    if (dir === 2) {
      ctx.fillRect(px + 4, py + 4, 2, 2);
      ctx.fillRect(px + 8, py + 4, 2, 2);
      // Pupils
      ctx.fillStyle = P.cream;
      ctx.fillRect(px + 5, py + 4, 1, 1);
      ctx.fillRect(px + 9, py + 4, 1, 1);
      // Mouth
      ctx.fillStyle = P.deep;
      ctx.fillRect(px + 6, py + 7, 2, 1);
    }
  } else if (dir === 1) { // left
    ctx.fillRect(px + 3, py + 4, 2, 2);
    ctx.fillStyle = P.cream; ctx.fillRect(px + 3, py + 4, 1, 1);
  } else { // right
    ctx.fillRect(px + 9, py + 4, 2, 2);
    ctx.fillStyle = P.cream; ctx.fillRect(px + 10, py + 4, 1, 1);
  }
}

/* ═══════════════════════════════════════════════════════
   INTERACTION OVERLAYS — pixel-art styled React
   ═══════════════════════════════════════════════════════ */
const panelStyle: React.CSSProperties = {
  background: P.cream, border: `3px solid ${P.ink}`, borderRadius: 0,
  boxShadow: `4px 4px 0 ${P.ink}`, fontFamily: "'Pixelify Sans', monospace",
  maxWidth: 420, width: "92%", maxHeight: "85%", overflow: "auto",
};
const titleBarStyle: React.CSSProperties = {
  padding: "6px 14px", background: P.primary, color: P.cream,
  fontSize: 13, fontWeight: 700, letterSpacing: 1,
};
const btnStyle = (active: boolean): React.CSSProperties => ({
  display: "block", width: "100%", textAlign: "left", padding: "8px 12px", marginBottom: 6,
  border: `2px solid ${active ? P.primary : P.blush}`, borderRadius: 0,
  background: active ? P.blush : P.cream, color: P.ink, cursor: "pointer",
  fontFamily: "'Pixelify Sans', monospace", fontSize: 13,
  boxShadow: active ? `2px 2px 0 ${P.shadow}` : "none",
});
const submitStyle = (ok: boolean): React.CSSProperties => ({
  marginTop: 8, padding: "8px 20px", background: ok ? P.primary : P.light,
  color: P.cream, border: `2px solid ${P.ink}`, borderRadius: 0, cursor: ok ? "pointer" : "default",
  fontFamily: "'Pixelify Sans', monospace", fontWeight: 700, fontSize: 13,
  boxShadow: ok ? `2px 2px 0 ${P.ink}` : "none",
});

function DiscoveryInteraction({ onComplete }: { onComplete: () => void }) {
  const [sel, setSel] = useState(-1);
  const [res, setRes] = useState<null | boolean>(null);
  const opts = [
    "What features do you want us to build?",
    "Walk me through what breaks when your team tries to find an answer today.",
    "Have you considered using ChatGPT?",
  ];
  return (
    <div style={{ padding: 14 }}>
      <p style={{ color: P.ink, marginBottom: 10, fontWeight: 600, fontSize: 12 }}>Pick the right discovery question:</p>
      {opts.map((o, i) => <button key={i} onClick={() => { setSel(i); setRes(null); }} style={btnStyle(sel === i)}>{o}</button>)}
      <button onClick={() => { const ok = sel === 1; setRes(ok); if (ok) setTimeout(onComplete, 800); }} disabled={sel < 0} style={submitStyle(sel >= 0)}>Submit</button>
      {res === true && <p style={{ color: P.accent, marginTop: 8, fontWeight: 700, fontSize: 12 }}>Correct! Shadowing first, features later.</p>}
      {res === false && <p style={{ color: "#e53935", marginTop: 8, fontSize: 12 }}>Not quite — think like an FDE.</p>}
    </div>
  );
}

function PipelineInteraction({ onComplete }: { onComplete: () => void }) {
  const correct = ["Ingest", "Embed", "Retrieve", "Generate"];
  const [order, setOrder] = useState<string[]>([]);
  const [avail, setAvail] = useState(["Generate", "Embed", "Ingest", "Retrieve"]);
  const [res, setRes] = useState<null | boolean>(null);
  const pick = (s: string) => {
    const next = [...order, s];
    setOrder(next); setAvail(a => a.filter(x => x !== s));
    if (next.length === 4) {
      const ok = next.every((v, i) => v === correct[i]);
      setRes(ok);
      if (ok) setTimeout(onComplete, 800);
      else setTimeout(() => { setOrder([]); setAvail(["Generate", "Embed", "Ingest", "Retrieve"]); setRes(null); }, 1200);
    }
  };
  return (
    <div style={{ padding: 14 }}>
      <p style={{ color: P.ink, marginBottom: 10, fontWeight: 600, fontSize: 12 }}>Click blocks in order to build the pipeline:</p>
      <div style={{ display: "flex", gap: 4, marginBottom: 10, minHeight: 32, flexWrap: "wrap" }}>
        {order.map((s, i) => <span key={i} style={{ padding: "4px 10px", background: P.primary, color: P.cream, fontSize: 12, fontWeight: 700, fontFamily: "'Pixelify Sans', monospace" }}>{i + 1}. {s}</span>)}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {avail.map(s => <button key={s} onClick={() => pick(s)} style={{ padding: "6px 14px", background: P.cream, border: `2px solid ${P.accent}`, color: P.ink, cursor: "pointer", fontFamily: "'Pixelify Sans', monospace", fontSize: 12, fontWeight: 600 }}>{s}</button>)}
      </div>
      {res === true && <p style={{ color: P.accent, marginTop: 8, fontWeight: 700, fontSize: 12 }}>Perfect pipeline!</p>}
      {res === false && <p style={{ color: "#e53935", marginTop: 8, fontSize: 12 }}>Wrong order — resetting.</p>}
    </div>
  );
}

function RAGInteraction({ onComplete }: { onComplete: () => void }) {
  const [sel, setSel] = useState(-1);
  const [res, setRes] = useState<null | boolean>(null);
  const opts = [
    { label: "chunk=2000, overlap=0, top_k=1", desc: "Huge chunks, no overlap" },
    { label: "chunk=512, overlap=64, top_k=5", desc: "Balanced chunks, overlap for context" },
    { label: "chunk=50, overlap=50, top_k=100", desc: "Tiny chunks, full overlap" },
  ];
  return (
    <div style={{ padding: 14 }}>
      <p style={{ color: P.ink, marginBottom: 10, fontWeight: 600, fontSize: 12 }}>Pick the right RAG parameters:</p>
      {opts.map((o, i) => <button key={i} onClick={() => { setSel(i); setRes(null); }} style={btnStyle(sel === i)}><strong>{o.label}</strong><br /><span style={{ fontSize: 11, color: P.shadow }}>{o.desc}</span></button>)}
      <button onClick={() => { const ok = sel === 1; setRes(ok); if (ok) setTimeout(onComplete, 800); }} disabled={sel < 0} style={submitStyle(sel >= 0)}>Submit</button>
      {res === true && <p style={{ color: P.accent, marginTop: 8, fontWeight: 700, fontSize: 12 }}>Nailed it! Balanced chunking is the sweet spot.</p>}
      {res === false && <p style={{ color: "#e53935", marginTop: 8, fontSize: 12 }}>Not quite — think about the tradeoffs.</p>}
    </div>
  );
}

function EvalInteraction({ onComplete }: { onComplete: () => void }) {
  const [res, setRes] = useState<null | boolean>(null);
  const items = [
    { label: "✓ PASS", desc: "Revenue increased 12% in Q3 — matches source.", hall: false },
    { label: "✗ FAIL", desc: "Output formatted as XML instead of JSON.", hall: false },
    { label: "✓ PASS", desc: "Top 3 vendors listed correctly with amounts.", hall: false },
    { label: "✗ FAIL", desc: "Claims CEO approved budget — no source found.", hall: true },
  ];
  return (
    <div style={{ padding: 14 }}>
      <p style={{ color: P.ink, marginBottom: 10, fontWeight: 600, fontSize: 12 }}>Find the hallucination:</p>
      {items.map((r, i) => <button key={i} onClick={() => { const ok = r.hall; setRes(ok); if (ok) setTimeout(onComplete, 800); }}
        style={{ ...btnStyle(false), borderColor: r.label.includes("✓") ? P.accent : P.primary }}>
        <strong style={{ color: r.label.includes("✓") ? P.accent : P.primary }}>{r.label}</strong> {r.desc}
      </button>)}
      {res === true && <p style={{ color: P.accent, marginTop: 8, fontWeight: 700, fontSize: 12 }}>That's the one! Fabricated claims are the real danger.</p>}
      {res === false && <p style={{ color: "#e53935", marginTop: 8, fontSize: 12 }}>Not a hallucination — look for fabricated facts.</p>}
    </div>
  );
}

function PermissionsInteraction({ onComplete }: { onComplete: () => void }) {
  const reqs = [
    { query: "Show Q3 vendor payments", role: "INTERN", answer: "block" },
    { query: "List project milestones", role: "MANAGER", answer: "allow" },
    { query: "Export employee salaries", role: "INTERN", answer: "block" },
  ];
  const [ans, setAns] = useState<(string | null)[]>([null, null, null]);
  const [res, setRes] = useState<null | boolean>(null);
  const toggle = (i: number, v: string) => { const a = [...ans]; a[i] = v; setAns(a); };
  return (
    <div style={{ padding: 14 }}>
      <p style={{ color: P.ink, marginBottom: 10, fontWeight: 600, fontSize: 12 }}>Classify each — ALLOW or BLOCK?</p>
      {reqs.map((r, i) => (
        <div key={i} style={{ marginBottom: 8, padding: 8, background: P.cream, border: `2px solid ${P.blush}` }}>
          <p style={{ margin: 0, fontSize: 12, color: P.ink }}><strong style={{ color: P.primary }}>[{r.role}]</strong> "{r.query}"</p>
          <div style={{ marginTop: 4, display: "flex", gap: 6 }}>
            <button onClick={() => toggle(i, "allow")} style={{ padding: "3px 12px", background: ans[i] === "allow" ? P.accent : P.cream, color: ans[i] === "allow" ? P.cream : P.ink, border: `2px solid ${P.accent}`, cursor: "pointer", fontFamily: "'Pixelify Sans', monospace", fontSize: 11, fontWeight: 700 }}>ALLOW</button>
            <button onClick={() => toggle(i, "block")} style={{ padding: "3px 12px", background: ans[i] === "block" ? "#e53935" : P.cream, color: ans[i] === "block" ? P.cream : P.ink, border: `2px solid #e53935`, cursor: "pointer", fontFamily: "'Pixelify Sans', monospace", fontSize: 11, fontWeight: 700 }}>BLOCK</button>
          </div>
        </div>
      ))}
      <button onClick={() => { const ok = reqs.every((r, i) => ans[i] === r.answer); setRes(ok); if (ok) setTimeout(onComplete, 800); }}
        disabled={ans.some(a => !a)} style={submitStyle(ans.every(a => a))}>Submit</button>
      {res === true && <p style={{ color: P.accent, marginTop: 8, fontWeight: 700, fontSize: 12 }}>Locked down! Interns don't see financials.</p>}
      {res === false && <p style={{ color: "#e53935", marginTop: 8, fontSize: 12 }}>Check the roles again.</p>}
    </div>
  );
}

function DeployInteraction({ onComplete }: { onComplete: () => void }) {
  const items = ["Run test suite", "Pass eval gate", "Set up rollback plan", "Enable monitoring"];
  const [chk, setChk] = useState([false, false, false, false]);
  const [res, setRes] = useState<null | boolean>(null);
  return (
    <div style={{ padding: 14 }}>
      <p style={{ color: P.ink, marginBottom: 10, fontWeight: 600, fontSize: 12 }}>Deploy checklist — check all before shipping:</p>
      {items.map((item, i) => (
        <label key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, cursor: "pointer", fontSize: 12, color: P.ink, fontFamily: "'Pixelify Sans', monospace" }}>
          <input type="checkbox" checked={chk[i]} onChange={() => { const c = [...chk]; c[i] = !c[i]; setChk(c); setRes(null); }}
            style={{ accentColor: P.primary, width: 16, height: 16 }} />
          {item}
        </label>
      ))}
      <button onClick={() => { const ok = chk.every(Boolean); setRes(ok); if (ok) setTimeout(onComplete, 800); }}
        style={{ ...submitStyle(chk.every(Boolean)), display: "flex", alignItems: "center", gap: 6 }}>
        DEPLOY
      </button>
      {res === true && <p style={{ color: P.accent, marginTop: 8, fontWeight: 700, fontSize: 12 }}>Deployed! All checks green.</p>}
      {res === false && <p style={{ color: "#e53935", marginTop: 8, fontSize: 12 }}>Complete all checks first.</p>}
    </div>
  );
}

function HandoffInteraction({ onComplete }: { onComplete: () => void }) {
  const [sel, setSel] = useState(-1);
  const [res, setRes] = useState<null | boolean>(null);
  const opts = [
    "I built everything and I'll maintain it remotely.",
    "The system is documented, your team owns the code, and here's the runbook for the three things that can break.",
    "It works, don't touch it.",
  ];
  return (
    <div style={{ padding: 14 }}>
      <p style={{ color: P.ink, marginBottom: 10, fontWeight: 600, fontSize: 12 }}>Pick the right handoff summary:</p>
      {opts.map((o, i) => <button key={i} onClick={() => { setSel(i); setRes(null); }} style={btnStyle(sel === i)}>{o}</button>)}
      <button onClick={() => { const ok = sel === 1; setRes(ok); if (ok) setTimeout(onComplete, 800); }} disabled={sel < 0} style={submitStyle(sel >= 0)}>Submit</button>
      {res === true && <p style={{ color: P.accent, marginTop: 8, fontWeight: 700, fontSize: 12 }}>Perfect handoff. They own it now.</p>}
      {res === false && <p style={{ color: "#e53935", marginTop: 8, fontSize: 12 }}>An FDE hands off ownership, not dependency.</p>}
    </div>
  );
}

const INTERACTION_MAP: Record<string, React.FC<{ onComplete: () => void }>> = {
  discovery: DiscoveryInteraction, pipeline: PipelineInteraction, rag: RAGInteraction,
  eval: EvalInteraction, permissions: PermissionsInteraction, deploy: DeployInteraction, handoff: HandoffInteraction,
};

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */
export default function PixelRoom() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const keysRef = useRef(new Set<string>());
  const frameRef = useRef(0);
  const walkRef = useRef(0);
  const moveTimer = useRef(0);

  const [gameState, setGameState] = useState<"intro" | "playing" | "dialogue" | "interaction" | "artifact" | "end" | "recruiter">("intro");
  const [completed, setCompleted] = useState<Set<number>>(() => {
    try { const s = localStorage.getItem("fde-game-v2"); return s ? new Set(JSON.parse(s)) : new Set(); } catch { return new Set(); }
  });
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [currentFloor, setCurrentFloor] = useState(0);
  const [lightsOn, setLightsOn] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [dialogTick, setDialogTick] = useState(0);

  // Dialogue state managed via refs — HTML overlay reads these
  const dialogRef = useRef({ active: false, name: "", text: "", revealed: 0, timer: 0 });
  // Camera
  const camRef = useRef({ x: 0, y: 0 });
  // Player
  const posRef = useRef({ x: 4, y: 12, dir: 2 });
  // Lighting transition
  const lightRef = useRef({ transitioning: false, opacity: 0.88, startTime: 0, flashTimer: 0 });
  const tmpCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const saveProgress = useCallback((s: Set<number>) => {
    try { localStorage.setItem("fde-game-v2", JSON.stringify([...s])); } catch {}
  }, []);

  const startGame = useCallback(() => {
    lightRef.current = { transitioning: true, opacity: 0.88, startTime: performance.now(), flashTimer: 0 };
    setLightsOn(true);
    setGameState("playing");
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      const rfs = el.requestFullscreen || (el as any).webkitRequestFullscreen || (el as any).msRequestFullscreen;
      if (rfs) rfs.call(el).catch(() => {});
    }
  }, []);

  const interact = useCallback(() => {
    if (gameState !== "playing") return;
    const { x, y } = posRef.current;
    const map = currentFloor === 0 ? FLOOR1 : FLOOR2;

    // Stairs
    const tile = map[y]?.[x];
    if (tile === T.STAIRS_UP && currentFloor === 0) {
      setCurrentFloor(1); posRef.current = { x: 37, y: 20, dir: 0 }; return;
    }
    if (tile === T.STAIRS_DN && currentFloor === 1) {
      setCurrentFloor(0); posRef.current = { x: 37, y: 20, dir: 2 }; return;
    }

    // Badge reader (intro)
    if (!lightsOn) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (map[y + dy]?.[x + dx] === T.BADGE) { startGame(); return; }
      }
      return;
    }

    // NPCs
    for (const npc of NPCS) {
      if (npc.floor !== currentFloor) continue;
      if (Math.abs(npc.x - x) + Math.abs(npc.y - y) > 2) continue;

      if (npc.taskId < 0) {
        dialogRef.current = { active: true, name: npc.name, text: "Welcome to Meridian Health! Badge in and head through.", revealed: 0, timer: 0 };
        setGameState("dialogue"); return;
      }
      const task = TASKS[npc.taskId];
      if (completed.has(task.id)) {
        dialogRef.current = { active: true, name: npc.name, text: `✓ ${task.title} — already done!`, revealed: 0, timer: 0 };
        setGameState("dialogue"); return;
      }
      if (task.id > 0 && !completed.has(task.id - 1)) {
        dialogRef.current = { active: true, name: npc.name, text: "Not yet — finish the current task first.", revealed: 0, timer: 0 };
        setGameState("dialogue"); return;
      }
      dialogRef.current = { active: true, name: npc.name, text: task.npcDialog, revealed: 0, timer: 0 };
      setCurrentTask(task);
      setGameState("dialogue");
      return;
    }
  }, [gameState, currentFloor, completed, lightsOn, startGame]);

  const dismissDialog = useCallback(() => {
    dialogRef.current.active = false;
    if (currentTask && !completed.has(currentTask.id)) {
      setGameState("interaction");
    } else {
      setGameState("playing"); setCurrentTask(null);
    }
  }, [currentTask, completed]);

  const completeTask = useCallback(() => {
    if (!currentTask) return;
    const next = new Set(completed);
    next.add(currentTask.id);
    setCompleted(next); saveProgress(next);
    setGameState("artifact");
  }, [currentTask, completed, saveProgress]);

  const dismissArtifact = useCallback(() => {
    const size = completed.size;
    setToast(`✓ Task ${size}/7 complete`);
    setTimeout(() => setToast(null), 2000);
    if (size >= 7) { setGameState("end"); } else { setGameState("playing"); setCurrentTask(null); }
  }, [completed]);

  // Typewriter for HTML dialogue overlay
  useEffect(() => {
    if (gameState !== "dialogue") return;
    const id = setInterval(() => {
      if (dialogRef.current.revealed < dialogRef.current.text.length) {
        dialogRef.current.revealed++;
        setDialogTick(t => t + 1);
      }
    }, 30);
    return () => clearInterval(id);
  }, [gameState]);

  // Keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current.add(k);
      // Block page scroll when game is focused
      if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," ","e"].includes(k)) {
        if (document.activeElement === canvasRef.current || wrapRef.current?.contains(document.activeElement)) {
          e.preventDefault();
        }
      }
      if (k === "e" || k === " ") {
        if (gameState === "intro") startGame();
        else if (gameState === "dialogue") {
          if (dialogRef.current.revealed < dialogRef.current.text.length) {
            dialogRef.current.revealed = dialogRef.current.text.length;
            setDialogTick(t => t + 1);
          } else dismissDialog();
        }
        else if (gameState === "artifact") dismissArtifact();
        else interact();
      }
      if (k === "escape") {
        if (document.fullscreenElement) { document.exitFullscreen(); return; }
        if (gameState === "dialogue" || gameState === "interaction" || gameState === "artifact") {
          setGameState("playing"); setCurrentTask(null); dialogRef.current.active = false;
        }
        if (gameState === "recruiter") setGameState("playing");
      }
    };
    const up = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [gameState, interact, dismissDialog, dismissArtifact, startGame]);

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;

    const loop = () => {
      frameRef.current++;
      const f = frameRef.current;
      const map = currentFloor === 0 ? FLOOR1 : FLOOR2;

      // Movement (every 5 frames)
      if (gameState === "playing" || (gameState === "intro" && !lightsOn)) {
        moveTimer.current++;
        if (moveTimer.current >= 5) {
          moveTimer.current = 0;
          const keys = keysRef.current;
          let dx = 0, dy = 0;
          if (keys.has("w") || keys.has("arrowup")) { dy = -1; posRef.current.dir = 0; }
          if (keys.has("s") || keys.has("arrowdown")) { dy = 1; posRef.current.dir = 2; }
          if (keys.has("a") || keys.has("arrowleft")) { dx = -1; posRef.current.dir = 1; }
          if (keys.has("d") || keys.has("arrowright")) { dx = 1; posRef.current.dir = 3; }
          if (dx || dy) {
            walkRef.current++;
            const nx = posRef.current.x + dx, ny = posRef.current.y + dy;
            if (nx >= 0 && nx < MAP_COLS && ny >= 0 && ny < MAP_ROWS) {
              const t = map[ny]?.[nx] ?? T.VOID;
              if (t !== T.VOID && !SOLID.has(t)) {
                // Check NPC collision
                const blocked = NPCS.some(n => n.floor === currentFloor && n.x === nx && n.y === ny);
                if (!blocked) { posRef.current.x = nx; posRef.current.y = ny; }
              }
            }
          }
        }
      }

      // Camera lerp
      const targetCamX = posRef.current.x * TILE - VIEW_W / 2 + 8;
      const targetCamY = posRef.current.y * TILE - VIEW_H / 2 + 8;
      const maxCamX = MAP_COLS * TILE - VIEW_W;
      const maxCamY = MAP_ROWS * TILE - VIEW_H;
      const clampedX = Math.max(0, Math.min(maxCamX, targetCamX));
      const clampedY = Math.max(0, Math.min(maxCamY, targetCamY));
      camRef.current.x += (clampedX - camRef.current.x) * 0.12;
      camRef.current.y += (clampedY - camRef.current.y) * 0.12;
      const cx = Math.round(camRef.current.x);
      const cy = Math.round(camRef.current.y);

      // Determine visible tile range
      const startCol = Math.floor(cx / TILE);
      const startRow = Math.floor(cy / TILE);
      const endCol = Math.min(MAP_COLS - 1, startCol + VIEW_COLS + 1);
      const endRow = Math.min(MAP_ROWS - 1, startRow + VIEW_ROWS + 1);

      // Clear
      ctx.fillStyle = P.ink;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      // Draw tiles
      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const t = map[r]?.[c] ?? T.VOID;
          if (t === T.VOID) continue;
          drawTile(ctx, t, c * TILE - cx, r * TILE - cy, f);
        }
      }

      // Draw NPCs (sorted by Y for depth)
      const sortedNpcs = NPCS.filter(n => n.floor === currentFloor)
        .sort((a, b) => a.y - b.y);

      // Draw entities in Y-sorted order (NPCs and player interleaved)
      const playerY = posRef.current.y;
      let playerDrawn = false;

      for (const npc of sortedNpcs) {
        if (!playerDrawn && playerY <= npc.y) {
          drawCharacter(ctx, posRef.current.x * TILE - cx + 1, posRef.current.y * TILE - cy - 2, posRef.current.dir, walkRef.current, false);
          playerDrawn = true;
        }
        const done = npc.taskId >= 0 && completed.has(npc.taskId);
        drawCharacter(ctx, npc.x * TILE - cx + 1, npc.y * TILE - cy - 2, npc.dir, 0, true);

        // "!" bubble for available tasks
        if (!done && npc.taskId >= 0 && lightsOn) {
          const prevDone = npc.taskId === 0 || completed.has(npc.taskId - 1);
          if (prevDone) {
            const dist = Math.abs(npc.x - posRef.current.x) + Math.abs(npc.y - posRef.current.y);
            if (dist <= 4) {
              const bobY = Math.sin(f * 0.1) * 1.5;
              const bx = npc.x * TILE - cx + 3, by = npc.y * TILE - cy - 14 + bobY;
              // Bubble
              ctx.fillStyle = P.cream;
              ctx.fillRect(bx, by, 10, 10);
              ctx.fillStyle = P.ink;
              ctx.fillRect(bx - 1, by, 1, 10); ctx.fillRect(bx + 10, by, 1, 10);
              ctx.fillRect(bx, by - 1, 10, 1); ctx.fillRect(bx, by + 10, 10, 1);
              // "!"
              ctx.fillStyle = P.primary;
              ctx.font = "bold 8px 'Pixelify Sans', monospace";
              ctx.textAlign = "center";
              ctx.fillText("!", bx + 5, by + 8);
              ctx.textAlign = "start";
              // "E" prompt when close
              if (dist <= 2) {
                ctx.fillStyle = P.accent;
                ctx.font = "bold 7px 'Pixelify Sans', monospace";
                ctx.textAlign = "center";
                ctx.fillText("E", bx + 5, by + 18);
                ctx.textAlign = "start";
              }
            }
          }
        }
        // Checkmark for done
        if (done) {
          const bx = npc.x * TILE - cx + 4, by = npc.y * TILE - cy - 10;
          ctx.fillStyle = P.accent;
          ctx.font = "bold 8px 'Pixelify Sans', monospace";
          ctx.textAlign = "center";
          ctx.fillText("✓", bx + 4, by + 6);
          ctx.textAlign = "start";
        }
      }
      if (!playerDrawn) {
        drawCharacter(ctx, posRef.current.x * TILE - cx + 1, posRef.current.y * TILE - cy - 2, posRef.current.dir, walkRef.current, false);
      }

      // === LIGHTING SYSTEM ===
      if (!lightsOn || lightRef.current.transitioning) {
        let opacity = lightRef.current.opacity;

        if (lightRef.current.transitioning) {
          const elapsed = (performance.now() - lightRef.current.startTime) / 1500; // 1.5s transition
          const eased = 1 - Math.pow(1 - Math.min(elapsed, 1), 3); // ease-out cubic
          opacity = 0.88 * (1 - eased);
          lightRef.current.opacity = opacity;

          // Flash at the start
          if (elapsed < 0.1) {
            ctx.fillStyle = "rgba(255,244,248,0.15)";
            ctx.fillRect(0, 0, VIEW_W, VIEW_H);
          }
          if (elapsed >= 1) {
            lightRef.current.transitioning = false;
            lightRef.current.opacity = 0;
          }
        }

        if (opacity > 0.01) {
          const ppx = posRef.current.x * TILE - cx + 8;
          const ppy = posRef.current.y * TILE - cy + 8;
          if (!tmpCanvasRef.current) {
            tmpCanvasRef.current = document.createElement("canvas");
            tmpCanvasRef.current.width = VIEW_W;
            tmpCanvasRef.current.height = VIEW_H;
          }
          const tmp = tmpCanvasRef.current.getContext("2d")!;
          tmp.clearRect(0, 0, VIEW_W, VIEW_H);
          tmp.fillStyle = `rgba(43,10,30,${opacity})`;
          tmp.fillRect(0, 0, VIEW_W, VIEW_H);
          tmp.globalCompositeOperation = "destination-out";
          const grad = tmp.createRadialGradient(ppx, ppy, 0, ppx, ppy, 60);
          grad.addColorStop(0, "rgba(0,0,0,1)");
          grad.addColorStop(0.5, "rgba(0,0,0,0.7)");
          grad.addColorStop(1, "rgba(0,0,0,0)");
          tmp.fillStyle = grad;
          tmp.fillRect(0, 0, VIEW_W, VIEW_H);
          tmp.globalCompositeOperation = "source-over";
          ctx.drawImage(tmpCanvasRef.current, 0, 0);
        }
      }

      // (Intro overlay, dialogue box, and floor label are now HTML overlays)

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [currentFloor, gameState, completed, lightsOn]);

  // Focus canvas on mount
  useEffect(() => { canvasRef.current?.focus(); }, []);

  // Tap handler
  const handleTap = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    canvasRef.current?.focus();
    if (gameState === "intro" && !lightsOn) {
      // Check if near badge
      const { x, y } = posRef.current;
      const map = FLOOR1;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (map[y + dy]?.[x + dx] === T.BADGE) { startGame(); return; }
      }
    }
    if (gameState === "dialogue") {
      if (dialogRef.current.revealed < dialogRef.current.text.length) {
        dialogRef.current.revealed = dialogRef.current.text.length;
      } else dismissDialog();
      return;
    }
    if (gameState === "artifact") { dismissArtifact(); return; }
    if (gameState !== "playing" && gameState !== "intro") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = VIEW_W / rect.width, scaleY = VIEW_H / rect.height;
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
    const cx = camRef.current.x, cy = camRef.current.y;
    const tx = Math.floor(((clientX - rect.left) * scaleX + cx) / TILE);
    const ty = Math.floor(((clientY - rect.top) * scaleY + cy) / TILE);
    const dx = tx - posRef.current.x, dy = ty - posRef.current.y;
    if (Math.abs(dx) + Math.abs(dy) <= 2) { interact(); return; }
    // Step toward tap
    const map = currentFloor === 0 ? FLOOR1 : FLOOR2;
    if (Math.abs(dx) > Math.abs(dy)) {
      const dir = dx > 0 ? 3 : 1;
      posRef.current.dir = dir;
      const nx = posRef.current.x + (dx > 0 ? 1 : -1);
      if (nx >= 0 && nx < MAP_COLS && map[posRef.current.y]?.[nx] !== T.VOID && !SOLID.has(map[posRef.current.y]?.[nx])) {
        posRef.current.x = nx; walkRef.current++;
      }
    } else {
      const dir = dy > 0 ? 2 : 0;
      posRef.current.dir = dir;
      const ny = posRef.current.y + (dy > 0 ? 1 : -1);
      if (ny >= 0 && ny < MAP_ROWS && map[ny]?.[posRef.current.x] !== T.VOID && !SOLID.has(map[ny]?.[posRef.current.x])) {
        posRef.current.y = ny; walkRef.current++;
      }
    }
  }, [gameState, lightsOn, currentFloor, interact, dismissDialog, dismissArtifact, startGame]);

  const InteractionComp = currentTask ? INTERACTION_MAP[currentTask.interactionType] : null;

  // Confetti for end screen
  const confettiRef = useRef<{ x: number; y: number; vx: number; vy: number; c: string; }[]>([]);
  useEffect(() => {
    if (gameState !== "end") return;
    confettiRef.current = Array.from({ length: 40 }, () => ({
      x: Math.random() * 420, y: -10 - Math.random() * 100,
      vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2,
      c: [P.primary, P.accent, P.light, P.deep][Math.floor(Math.random() * 4)],
    }));
  }, [gameState]);

  /* eslint-disable @typescript-eslint/no-unused-vars */
  void dialogTick; // consumed by render to trigger re-render on typewriter tick

  return (
    <>
    <div ref={wrapRef} style={{ position: "relative", width: "100%", aspectRatio: `${VIEW_W}/${VIEW_H}`, background: P.ink, overflow: "hidden", fontFamily: "'Pixelify Sans', 'Press Start 2P', monospace", WebkitFontSmoothing: "none" } as React.CSSProperties}>
      <canvas
        ref={canvasRef}
        width={VIEW_W}
        height={VIEW_H}
        tabIndex={0}
        onClick={handleTap}
        onTouchStart={handleTap}
        onMouseEnter={() => canvasRef.current?.focus()}
        style={{ width: "100%", height: "100%", imageRendering: "pixelated", display: "block", cursor: "pointer", outline: "none", pointerEvents: (gameState === "interaction" || gameState === "artifact" || gameState === "end" || gameState === "recruiter") ? "none" : "auto" }}
      />

      {/* HTML intro overlay */}
      {gameState === "intro" && !lightsOn && !lightRef.current.transitioning && (
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 15, pointerEvents: "none" }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: P.cream, letterSpacing: 3, textShadow: `2px 2px 0 ${P.ink}` }}>DEPLOY DAY</div>
          <div style={{ fontSize: 12, color: P.blush, marginTop: 8 }}>Walk to the badge reader and press E</div>
          <div style={{ fontSize: 12, color: P.accent, marginTop: 6 }}>▶ WASD to move · E to interact</div>
        </div>
      )}

      {/* HTML dialogue box */}
      {gameState === "dialogue" && dialogRef.current.active && (
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 15, padding: "0 8px 6px" }}
          onClick={() => { if (dialogRef.current.revealed < dialogRef.current.text.length) { dialogRef.current.revealed = dialogRef.current.text.length; setDialogTick(t => t + 1); } else dismissDialog(); }}>
          <div style={{ background: P.ink, border: `3px solid ${P.cream}`, padding: 0, cursor: "pointer" }}>
            <div style={{ display: "inline-block", background: P.primary, color: P.cream, padding: "2px 10px", fontSize: 11, fontWeight: 700, marginLeft: 8, position: "relative", top: -1 }}>
              {dialogRef.current.name}
            </div>
            <div style={{ padding: "6px 12px 8px", color: P.cream, fontSize: 13, lineHeight: 1.5, minHeight: 36 }}>
              {dialogRef.current.text.substring(0, dialogRef.current.revealed)}
              {dialogRef.current.revealed >= dialogRef.current.text.length && <span style={{ color: P.primary, animation: "blink 0.6s step-end infinite" }}> ▸</span>}
            </div>
            <div style={{ padding: "0 12px 4px", textAlign: "right", fontSize: 9, color: P.shadow }}>
              Space / tap to continue
            </div>
          </div>
        </div>
      )}

      {/* HTML floor label */}
      {lightsOn && (gameState === "playing" || gameState === "dialogue") && (
        <div style={{ position: "absolute", bottom: gameState === "dialogue" ? 70 : 6, left: 8, fontSize: 10, fontWeight: 700, color: P.cream, textShadow: `1px 1px 0 ${P.ink}`, zIndex: 5 }}>
          {currentFloor === 0 ? "FLOOR 1" : "FLOOR 2"}
        </div>
      )}

      {/* HUD: task tracker + current objective */}
      {lightsOn && gameState !== "recruiter" && gameState !== "end" && (
        <div style={{ position: "absolute", top: 6, left: 8, zIndex: 15 }}>
          <div style={{ background: P.ink, padding: "3px 10px", border: `2px solid ${P.shadow}`, boxShadow: `2px 2px 0 ${P.ink}`, marginBottom: 4 }}>
            <span style={{ color: P.cream, fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>TASKS {completed.size}/7</span>
          </div>
          {completed.size < 7 && gameState === "playing" && (() => {
            const nextTask = TASKS.find(t => !completed.has(t.id) && (t.id === 0 || completed.has(t.id - 1)));
            if (!nextTask) return null;
            const npc = NPCS.find(n => n.taskId === nextTask.id);
            return (
              <div style={{ background: "rgba(43,10,30,0.85)", padding: "3px 8px", border: `1px solid ${P.shadow}`, maxWidth: 180 }}>
                <div style={{ fontSize: 9, color: P.accent, fontWeight: 700, marginBottom: 1 }}>▸ {nextTask.title}</div>
                <div style={{ fontSize: 8, color: P.blush }}>Find {npc?.name ?? "the NPC"} and press E</div>
              </div>
            );
          })()}
        </div>
      )}

      {/* HUD: recruiter + fullscreen buttons */}
      {lightsOn && gameState === "playing" && (
        <div style={{ position: "absolute", top: 6, right: 8, display: "flex", gap: 4 }}>
          <button onClick={() => setGameState("recruiter")}
            style={{ background: P.primary, color: P.cream, border: `2px solid ${P.ink}`, padding: "3px 10px", fontSize: 10, cursor: "pointer", fontFamily: "'Pixelify Sans', monospace", fontWeight: 700, boxShadow: `2px 2px 0 ${P.ink}` }}>
            RECRUITER MODE
          </button>
          <button onClick={toggleFullscreen} title="Fullscreen"
            style={{ background: P.ink, color: P.cream, border: `2px solid ${P.shadow}`, padding: "3px 8px", fontSize: 12, cursor: "pointer", fontFamily: "'Pixelify Sans', monospace", fontWeight: 700, boxShadow: `2px 2px 0 ${P.ink}` }}>
            ⛶
          </button>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{ position: "absolute", top: 32, left: "50%", transform: "translateX(-50%)", background: P.accent, color: P.cream, padding: "4px 16px", fontSize: 11, fontWeight: 700, border: `2px solid ${P.ink}`, boxShadow: `2px 2px 0 ${P.ink}`, animation: "slideDown 0.3s ease-out", zIndex: 20 }}>
          {toast}
        </div>
      )}

      {/* Interaction overlay */}
      {gameState === "interaction" && currentTask && InteractionComp && (
        <div onClick={e => e.stopPropagation()} onTouchStart={e => e.stopPropagation()} style={{ position: "absolute", inset: 0, background: "rgba(43,10,30,0.9)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 20 }}>
          <div style={panelStyle}>
            <div style={titleBarStyle}>{currentTask.title}</div>
            <InteractionComp onComplete={completeTask} />
            <div style={{ padding: "4px 14px 8px", textAlign: "right" }}>
              <button onClick={() => { setGameState("playing"); setCurrentTask(null); }}
                style={{ fontSize: 9, color: P.shadow, background: "none", border: "none", cursor: "pointer", fontFamily: "'Pixelify Sans', monospace" }}>ESC to close</button>
            </div>
          </div>
        </div>
      )}

      {/* Artifact card */}
      {gameState === "artifact" && currentTask && (
        <div style={{ position: "absolute", inset: 0, background: "rgba(43,10,30,0.9)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", zIndex: 20 }}
          onClick={dismissArtifact}>
          <div style={{ ...panelStyle, padding: 20, textAlign: "center" }}>
            <div style={{ fontSize: 28, marginBottom: 6, color: P.accent }}>✓</div>
            <h3 style={{ margin: "0 0 6px", color: P.ink, fontSize: 14 }}>{currentTask.artifactTitle}</h3>
            <div style={{ marginBottom: 10 }}>
              {currentTask.artifactProof.map((p, i) => (
                <span key={i} style={{ display: "inline-block", margin: 2, padding: "2px 8px", background: P.blush, border: `1px solid ${P.light}`, fontSize: 10, color: P.shadow }}>{p}</span>
              ))}
            </div>
            <p style={{ margin: "0 0 10px", color: P.shadow, fontSize: 11, fontStyle: "italic" }}>"{currentTask.fdeLine}"</p>
            {currentTask.artifactLink.startsWith("http") && (
              <a href={currentTask.artifactLink} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                style={{ display: "inline-block", padding: "4px 14px", background: P.primary, color: P.cream, fontSize: 10, textDecoration: "none", fontWeight: 700, border: `2px solid ${P.ink}`, boxShadow: `2px 2px 0 ${P.ink}` }}>
                View project →
              </a>
            )}
            <p style={{ margin: "10px 0 0", fontSize: 8, color: P.shadow }}>tap to continue</p>
          </div>
        </div>
      )}

      {/* End screen */}
      {gameState === "end" && (
        <div style={{ position: "absolute", inset: 0, background: P.cream, overflow: "auto", zIndex: 10, padding: 16 }}>
          <div style={{ textAlign: "center" }}>
            <h2 style={{ margin: "0 0 4px", color: P.ink, fontSize: 18, letterSpacing: 2 }}>DEPLOYMENT COMPLETE</h2>
            <p style={{ margin: "0 0 14px", color: P.primary, fontSize: 14, fontWeight: 700 }}>7 / 7 tasks</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 14 }}>
              {TASKS.map(t => (
                <div key={t.id} style={{ padding: 6, background: P.cream, border: `2px solid ${P.blush}`, textAlign: "left" }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: P.ink }}>✓ {t.title}</div>
                  <div style={{ fontSize: 8, color: P.shadow, fontStyle: "italic" }}>{t.fdeLine}</div>
                </div>
              ))}
            </div>
            <p style={{ margin: "0 0 12px", color: P.ink, fontSize: 12, fontStyle: "italic" }}>
              This is what a Forward Deployed Engineer does.<br />Want me to do it for you?
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              <a href="#contact" style={{ padding: "8px 18px", background: P.primary, color: P.cream, textDecoration: "none", fontSize: 12, fontWeight: 700, border: `2px solid ${P.ink}`, boxShadow: `3px 3px 0 ${P.ink}` }}>Book a chat</a>
              <a href="/Mansi_Patil_Resume.pdf" target="_blank" style={{ padding: "8px 18px", background: P.ink, color: P.cream, textDecoration: "none", fontSize: 12, fontWeight: 700, border: `2px solid ${P.shadow}`, boxShadow: `3px 3px 0 ${P.shadow}` }}>Download resume</a>
            </div>
            <p style={{ marginTop: 10, fontSize: 8, color: P.shadow }}>Room art credit: procedural pixel art · Pink palette remap</p>
          </div>
        </div>
      )}

      {/* Recruiter mode */}
      {gameState === "recruiter" && (
        <div style={{ position: "absolute", inset: 0, background: P.cream, overflow: "auto", padding: 14, zIndex: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <h2 style={{ margin: 0, color: P.ink, fontSize: 14 }}>Recruiter Mode</h2>
            <button onClick={() => setGameState("playing")} style={{ background: P.primary, color: P.cream, border: `2px solid ${P.ink}`, padding: "3px 10px", cursor: "pointer", fontFamily: "'Pixelify Sans', monospace", fontSize: 10, fontWeight: 700 }}>← Back</button>
          </div>
          {TASKS.map(t => (
            <div key={t.id} style={{ marginBottom: 8, padding: 8, background: P.cream, border: `2px solid ${P.blush}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ margin: 0, color: P.ink, fontSize: 12 }}>{t.id + 1}. {t.title} {completed.has(t.id) ? "✓" : ""}</h3>
                {t.artifactLink.startsWith("http") && (
                  <a href={t.artifactLink} target="_blank" rel="noopener noreferrer" style={{ fontSize: 10, color: P.primary, textDecoration: "none", fontWeight: 700 }}>View →</a>
                )}
              </div>
              <p style={{ margin: "3px 0", color: P.shadow, fontSize: 10 }}>{t.artifactTitle}</p>
              <div style={{ display: "flex", gap: 3, flexWrap: "wrap", marginBottom: 3 }}>
                {t.artifactProof.map((p, i) => <span key={i} style={{ padding: "1px 6px", background: P.blush, fontSize: 9, color: P.shadow }}>{p}</span>)}
              </div>
              <p style={{ margin: 0, color: P.primary, fontSize: 10, fontStyle: "italic" }}>"{t.fdeLine}"</p>
            </div>
          ))}
          <div style={{ textAlign: "center", marginTop: 10 }}>
            <a href="#contact" style={{ padding: "6px 14px", background: P.primary, color: P.cream, textDecoration: "none", fontSize: 11, fontWeight: 700, border: `2px solid ${P.ink}`, marginRight: 6 }}>Book a chat</a>
            <a href="/Mansi_Patil_Resume.pdf" target="_blank" style={{ padding: "6px 14px", background: P.ink, color: P.cream, textDecoration: "none", fontSize: 11, fontWeight: 700, border: `2px solid ${P.shadow}` }}>Resume</a>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideDown { from { transform: translateX(-50%) translateY(-20px); opacity: 0; } to { transform: translateX(-50%) translateY(0); opacity: 1; } }
        @keyframes blink { 50% { opacity: 0; } }
      `}</style>
    </div>
    <div style={{ fontSize: 11, color: "#888", display: "flex", justifyContent: "space-between", padding: "6px 4px 0", fontFamily: "'Pixelify Sans', monospace" }}>
      <span>Click the room or press WASD to play</span>
      <span style={{ opacity: 0.7 }}>Pixel art office</span>
    </div>
    </>
  );
}
