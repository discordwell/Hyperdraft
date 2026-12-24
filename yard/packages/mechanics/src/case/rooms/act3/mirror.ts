// The Civic Improvement Ball (fights.md 6): the gilt mirror is a turn late. The first card you play each turn is still in
// the glass on the next one, and as that turn ends it does to you what it did for you: its hits land on you, and what it
// covered covers everybody else. One that does neither only looks at you. Back away from the glass, and it is over.

import type { CardUid, EncSim, Json, StepKey } from "@yard/core";
import { addBlock, cardSaid, dealHit, emitMech, progressSteps, turned } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The step that takes you away from it. */
const awayOf = (es: EncSim): StepKey => (roomOf(es).rule as unknown as { readonly away: StepKey }).away;
const looking = (es: EncSim): boolean => progressSteps(es.enc.progress).some((x) => x.key === awayOf(es) && !x.filled);

/** The card in the glass, from last turn; the first one of this turn, which is there on the next. */
type Glass = { readonly shows: CardUid | null; readonly next: CardUid | null };
const glassOf = (s: Json): Glass => (s as Glass | null) ?? { shows: null, next: null };

export const mirrorRule: RoomRule = {
  id: "mirror",
  hooks: {
    turnStart: (es, s) => keep(es, { shows: looking(es) ? glassOf(s).next : null, next: null }),
    cardPlayed: (es, s, card) => { if (glassOf(s).next === null) keep(es, { ...glassOf(s), next: card }); },
    turnEnd: (es, s) => {
      const { shows } = glassOf(s);
      if (shows === null || !looking(es) || es.run.deck[shows] === undefined) return;
      emitMech(es, "case", "mirror", 1, () => `In the mirror you play ${cardSaid(es.game, es.run, shows)}.`);
      for (const t of turned(es, shows, 0, undefined, es.enc.player.statuses.grit)) {
        if (t.does === "block") for (const e of es.enc.enemies) addBlock(es, { unit: "enemy", uid: e.uid }, t.amount);
        else for (let i = 0; i < t.times && es.enc.outcome === null; i++) dealHit(es, { src: "case" }, null, { unit: "player" }, t.amount, true);
      }
    },
  },
  observe: (es, s) => {
    const { shows, next } = glassOf(s);
    if (!looking(es)) return { short: "The glass is dark", sign: { off: true } };
    const name = (uid: CardUid): string => cardSaid(es.game, es.run, uid);
    return { short: shows !== null ? `In the mirror: ${name(shows)}` : next !== null ? `In the mirror next turn: ${name(next)}` : "The mirror is a turn late", ...(shows ?? next) === null ? {} : { sign: { word: name((shows ?? next)!) } } };
  },
};
