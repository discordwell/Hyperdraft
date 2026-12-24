// The Civic Improvement Ball (fights.md 6): the gilt mirror is a turn late. The first card you play each turn is still in
// the glass on the next one, and as that turn ends it does to you what it did for you: its hits land on you, and what it
// covered covers everybody else. One that does neither only looks at you. Back away from the glass, and it is over.

import type { CardUid, EncSim, Json, StepKey } from "@yard/core";
import { addBlock, cardSaid, createCard, dealHit, emitMech, gainPlace, progressSteps, trial, turned } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The step that takes you away from it. */
const awayOf = (es: EncSim): StepKey => (roomOf(es).rule as unknown as { readonly away: StepKey }).away;
const looking = (es: EncSim): boolean => progressSteps(es.enc.progress).some((x) => x.key === awayOf(es) && !x.filled);

/** The card in the glass, from last turn; the first one of this turn, which is there on the next. */
type Glass = { readonly shows: CardUid | null; readonly next: CardUid | null; /** Trial "ball": what you took out of it, a second one of the card. */ readonly took?: CardUid };
const glassOf = (s: Json): Glass => (s as Glass | null) ?? { shows: null, next: null };

export const mirrorRule: RoomRule = {
  id: "mirror",
  hooks: {
    turnStart: (es, s) => keep(es, { ...glassOf(s), shows: looking(es) ? glassOf(s).next : null, next: null }),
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
  // What is in the glass as you back away from it comes away with you: a second one, for good.
  stepFilled: (es, s, step) => {
    const { shows } = glassOf(s);
    const c = shows === null ? undefined : es.run.deck[shows];
    if (!trial("ball") || step !== awayOf(es) || c === undefined) return;
    const uid = createCard(es.run, c.card, c.tier, "run", gainPlace(es.state));
    es.log.emit({ e: "cardGained", card: uid, def: c.card, tier: c.tier, lifetime: "run" });
    keep(es, { ...glassOf(s), took: uid });
  },
  counter: (_es, s, of) => (of === "second one" && glassOf(s).took !== undefined ? 1 : 0),
  carries: true,
  value: (_es, s) => (glassOf(s).took === undefined ? 0 : 6),
  observe: (es, s) => {
    const { shows, next, took } = glassOf(s);
    if (took !== undefined && es.run.deck[took] !== undefined) return { short: `Yours: a second ${cardSaid(es.game, es.run, took)}`, sign: { off: true } };
    if (!looking(es)) return { short: "The glass is dark", sign: { off: true } };
    const name = (uid: CardUid): string => cardSaid(es.game, es.run, uid);
    return { short: shows !== null ? `In the mirror: ${name(shows)}` : next !== null ? `In the mirror next turn: ${name(next)}` : "The mirror is a turn late", ...(shows ?? next) === null ? {} : { sign: { word: name((shows ?? next)!) } } };
  },
};
