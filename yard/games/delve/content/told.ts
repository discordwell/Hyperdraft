import type { Line } from "../../../packages/core/src/index.ts";
import { foeId } from "./foes.ts";

// 2026-12-23, as asked: a fight says nothing as it opens and nothing as it closes, in all three acts. Its room's name
// stands over it (client/slice.tsx `openingOf`), and the bible keeps each piece's way in and way out as the reason nobody
// says (bible/story.ts). Only a boss who can speak says one line of his own, these two word for word as asked; the Great
// Tor is a rock and says nothing.
/** The Mason's line and the King's, each as his fight opens. */
export const BOSS_SAYS: Readonly<Record<"mason" | "king", Line>> = {
  mason: { who: { by: "enemy", enemy: foeId("maren") }, says: "This stair comes up under your house." },
  king: { who: { by: "enemy", enemy: foeId("stowe") }, says: "You’re building on my roof." },
};
