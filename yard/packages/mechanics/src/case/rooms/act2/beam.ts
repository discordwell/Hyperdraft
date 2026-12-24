// The Breakwater Light (fights.md 40): whoever stands in the lamp's beam cannot see to hit, and only he can be hit. It is
// on you as you walk in, so your first turn reaches nobody and puts a card less on the case. Then the keeper turns it on
// the row of them, one man to the right each turn, and back on you as a turn ends in which you hit one. A hand on the
// lamp holds it where it is, and with the keeper down it goes on only when whoever it is on goes down.

import type { EncSim, EnemyId, EnemyUid } from "@yard/core";
import { emitMech, enemyDef, hesitate } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Whom the beam is on, null for you; the place in the row it is at, or comes back to; and whether a hit of yours met anybody this turn. */
type Lit = { readonly uid: EnemyUid | null; readonly at: number; readonly hit: boolean };

/** Who turns the lamp. */
const keeperOf = (es: EncSim): EnemyId => (roomOf(es).rule as unknown as { readonly keeper: EnemyId }).keeper;
const turned = (es: EncSim): boolean => es.enc.enemies.some((e) => e.enemy === keeperOf(es));
const held = (es: EncSim): boolean => es.enc.progress.optional?.filled === true;
const onYou = (s: Lit | null): boolean => s !== null && s.uid === null;
/** How many cards fewer you see to spend with it in your eyes, down to one: a lens on the lamp is all that holds it. */
const GLARE = 1;

/** Puts the beam on the man at this place in the row, the first one again past its end. He loses the swing he was about to take, if he was to take one: a man just in keeps his for the turn after. */
function shine(es: EncSim, at: number, hit: boolean): void {
  const row = es.enc.enemies;
  if (row.length === 0) return;
  const to = at % row.length;
  const lit = row[to]!;
  keep(es, { uid: lit.uid, at: to, hit });
  if (!lit.justIn) hesitate(es, lit.uid);
}

/** The keeper will put it on you as this turn ends. */
const onYouNext = (es: EncSim, s: Lit): boolean => s.uid !== null && s.hit && turned(es) && !held(es);

/** What it is worth to a test player not to stand in it, in health. */
const BLIND = 8;

export const beamRule: RoomRule<Lit | null> = {
  id: "beam",
  hooks: {
    turnStart: (es, s) => {
      const lamp = es.enc.progress.optional;
      if (s === null) keep(es, { uid: null, at: 0, hit: false });
      // On you it stays for the turn. It has been on you for one when no hit of yours can have brought it.
      else if (s.uid === null && s.hit) keep(es, { ...s, hit: false });
      else {
        const at = es.enc.enemies.findIndex((e) => e.uid === s.uid);
        shine(es, at === -1 ? s.at : held(es) || !turned(es) ? at : at + 1, false);
      }
      // The case's optional step is the hand on the lamp, and it can be filled again.
      if (lamp !== null) { lamp.filled = false; lamp.placed = 0; }
    },
    turnEnd: (es, s) => {
      if (s === null || !onYouNext(es, s)) return;
      const next = es.enc.enemies.findIndex((e) => e.uid === s.uid) + 1;
      keep(es, { uid: null, at: next, hit: true });
      emitMech(es, "case", "on_you", 1, () => "The light swings round on you.");
    },
  },
  spendLimit: (_es, s, n) => (onYou(s) ? Math.max(1, n - GLARE) : n),
  foes: {
    struck: (es, s) => { if (s !== null && s.uid !== null && !s.hit) keep(es, { ...s, hit: true }); },
    // The beam does not rest on nobody, and with the keeper gone it does not stay on you.
    gone: (es, s, foe, { was }) => {
      if (s === null) return;
      if (foe === s.uid || (s.uid === null && was.enemy === keeperOf(es))) shine(es, s.at, s.uid !== null && s.hit);
    },
    reach: (_es, s, foe) => s === null || foe === s.uid,
    traits: (es, s, foe) => {
      if (s === null) return [];
      const keeper = es.enc.enemies.some((e) => e.uid === foe && e.enemy === keeperOf(es)) ? [{ id: "turns_the_lamp", name: "Turns the lamp", says: "Hit anybody, and as your turn ends he puts the light on you. Put him down, and nobody turns it." }] : [];
      return [
        foe === s.uid
          ? { id: "in_the_light", name: "In the light", says: "Your hits can reach him, and he can't see to swing." }
          : { id: "in_the_dark", name: "In the dark", says: s.uid === null ? "The light is in your eyes. You can't hit him this turn." : "You can't hit him until the light is on him." },
        ...keeper,
      ];
    },
  },
  value: (_es, s) => (onYou(s) ? -BLIND : 0),
  observe: (es, s) => {
    if (s === null) return null;
    const lit = es.enc.enemies.find((e) => e.uid === s.uid);
    // Whom it moves on to as the next turn starts: a lamp nobody turns, or that is held, stays where it is.
    const row = es.enc.enemies;
    const next = onYouNext(es, s) ? ("you" as const) : s.uid === null ? null : held(es) || !turned(es) || row.length < 2 ? null : (row[(row.findIndex((e) => e.uid === s.uid) + 1) % row.length]?.uid ?? null);
    return { sign: { who: s.uid ?? "you", ...(next === null ? {} : { then: next }) }, short: s.uid === null ? "In your eyes: spend 1 fewer" : onYouNext(es, s) ? "The light turns on you next" : turned(es) ? "The light moves right next" : `The light stays on ${lit === undefined ? "him" : lit.cast ?? enemyDef(es.game.content, lit.enemy).name}` };
  },
};
