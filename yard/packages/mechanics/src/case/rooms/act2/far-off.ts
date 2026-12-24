// The Long Drift (fights.md 41): nobody is here yet, and the short line counts them in.

import type { RoomRule } from "../rule.ts";

export const farOffRule: RoomRule = {
  id: "far_off",
  observe: (es) => {
    if (es.enc.waves.length === 0) return { short: "Nobody's coming", sign: { off: true } };
    const due = es.enc.waves.find((w) => w.came === 0)?.due;
    if (typeof due !== "number") return { short: "They're here", sign: { off: true } };
    const off = due - es.enc.turn;
    return { short: off === 1 ? "They're here next turn" : `They're ${off} turns away`, sign: { n: off } };
  },
};
