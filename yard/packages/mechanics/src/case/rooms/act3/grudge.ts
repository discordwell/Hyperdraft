// Grudge Night (fights.md 67): a man for each case the run has closed with its fists. Who they are and when they come in
// is the case's own data (waves whose slots ask for so many, `EnemySlot.ifFists`); this counts them for the screen.

import type { EncSim } from "@yard/core";
import { caseDef, slotComes } from "@yard/core";
import type { RoomRule } from "../rule.ts";

export const grudgeRule: RoomRule = {
  id: "grudge",
  observe: (es: EncSim) => {
    const kase = caseDef(es.game.content, es.enc.caseId);
    const waves = kase.waves.map((w) => w.enemies.filter((slot) => slotComes(es.run, slot)).length);
    const left = waves.reduce((n, w, i) => n + (es.enc.waves[i]?.came === 0 ? w : 0), 0);
    const all = kase.enemies.filter((slot) => slotComes(es.run, slot)).length + waves.reduce((n, w) => n + w, 0);
    return { short: left === 0 ? `${all} men, all here` : `${all} men, ${left} to come` };
  },
};
