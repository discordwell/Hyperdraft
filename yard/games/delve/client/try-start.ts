// A run to try the cards of the day with (2026-12-24, asked for so): `?start=where-it-lies` sets out on the first morning, on Hard,
// with the eight cards that go by where they lie in a small pack, as she would find them. One of the shell's starts (`Engine.starts`), as a boss's is:
// it counts in no row of wins and is written nowhere, and the run she has under way stays as it was.

import { NEW_PROFILE, cardId, newRun, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { DelveState } from "./shape.tsx";

const EIGHT = ["digin", "counterweight", "drawedge", "counting", "foot", "kit", "hurdle", "weakspot"] as const;
const BESIDE = ["pick", "pick", "hammer", "mattock", "chisel", "brace", "brace", "wall", "cairn"] as const;

export const TRY_STARTS: Readonly<Record<string, (n: number) => DelveState>> = {
  "where-it-lies": (n) => ({
    inner: newRun(game, { seed: seed(n >>> 0), difficulty: "hard", profile: NEW_PROFILE, deck: [...EIGHT.map((k) => ({ k, tier: 0 })), ...BESIDE.map((k) => ({ k, tier: game.content.tuning.starterTier ?? 0 }))].map(({ k, tier }) => ({ card: cardId(`delve_${k}`), upgraded: false, tier })), relics: [], flags: [] }),
    row: [],
  }),
};
