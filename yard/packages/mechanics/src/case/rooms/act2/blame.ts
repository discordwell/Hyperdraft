// Dutch Albrecht's Funeral (fights.md 46): two gangs in one chapel, and nobody will go first. Cousin Otto tells everybody
// it was you, and when he has said it often enough they all come for you, as they do if you hit one of them. Put enough
// Shaken and Exposed on a mourner, or have him drop to a single card so that nobody sees whose it was, and each gang blames
// the other: from then on they swing at each other (./two-sides.ts).

import type { ActionId, EncSim, EnemyId, EnemyUid, StatusStacks } from "@yard/core";
import { emitMech, enemyByUid, showMove } from "@yard/core";
import { keep, roomOf, saysLeft } from "../rule.ts";
import type { RoomRule } from "../rule.ts";
import { sidesOf, swingOf } from "./two-sides.ts";

/** Not a scratch on him yet: only such a man can drop to one card with nobody seeing whose it was. */
const unhurt = (es: EncSim, foe: EnemyUid): boolean => { const he = enemyByUid(es, foe); return he != null && he.hp >= he.maxHp; };

/** They are at it, how often he has said it was you, and the mourners who were hurt before the card you played last. */
type Chapel = { readonly war: boolean; readonly said: number; readonly hurt: readonly EnemyUid[] };
const chapelOf = (s: Chapel | null): Chapel => s ?? { war: false, said: 0, hurt: [] };

/** How much on one man starts it; who says it was you, how often he has to, and what each of them does after it. */
type Data = { readonly blame: number; readonly talks: EnemyId; readonly says: number; readonly comes: Readonly<Record<EnemyId, ActionId>> };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;
const blameOf = (es: EncSim): number => dataOf(es).blame;
const mourner = (es: EncSim, enemy: EnemyId | undefined): boolean => sidesOf(es).some((s) => s.who === enemy);
const kindOf = (es: EncSim, foe: EnemyUid): EnemyId | undefined => enemyByUid(es, foe)?.enemy;
const on = (es: EncSim, foe: EnemyUid): number => {
  const has = enemyByUid(es, foe)?.statuses as StatusStacks | undefined;
  return (has?.["shaken"] ?? 0) + (has?.["exposed"] ?? 0);
};

function war(es: EncSim, s: Chapel | null): void {
  keep(es, { ...chapelOf(s), war: true });
  everybodySwings(es);
}

const everybodySwings = (es: EncSim): void => {
  for (const e of [...es.enc.enemies]) {
    const to = swingOf(es, e);
    if (to !== null) showMove(es, e.uid, to);
  }
};

/** What it is worth to a test player to have them at each other's throats, in health. */
const AT_IT = 12;

export const blameRule: RoomRule<Chapel | null> = {
  id: "blame",
  hooks: {
    statusApplied: (es, s, put) => {
      if (chapelOf(s).war || put.unit.unit !== "enemy" || !mourner(es, kindOf(es, put.unit.uid)) || on(es, put.unit.uid) < blameOf(es)) return;
      emitMech(es, "case", "war", 1, () => "The two gangs go for each other.");
      war(es, s);
    },
    cardPlayed: (es, s) => { if (!chapelOf(s).war) keep(es, { ...chapelOf(s), hurt: es.enc.enemies.filter((e) => e.hp < e.maxHp).map((e) => e.uid) }); },
    turnEnd: (es, s) => {
      const [now, { talks, says }] = [chapelOf(s), dataOf(es)];
      if (now.war || now.said >= says || !es.enc.enemies.some((e) => e.enemy === talks)) return;
      keep(es, { ...now, said: now.said + 1 });
      emitMech(es, "case", "said", 1, () => "Cousin Otto says it was you.");
    },
  },
  foes: {
    // Asked as a turn ends, for the one after it.
    move: (es, s, foe, picked) => {
      const him = enemyByUid(es, foe)!;
      return chapelOf(s).war ? swingOf(es, him) ?? picked : chapelOf(s).said >= dataOf(es).says ? dataOf(es).comes[him.enemy] ?? picked : picked;
    },
    gone: (es, s, foe, was) => {
      const now = chapelOf(s);
      if (now.war) return everybodySwings(es);
      if (!mourner(es, was.was.enemy) || was.was.hp > 0 || now.hurt.includes(foe)) return;
      emitMech(es, "case", "war", 1, () => "Nobody saw whose it was. The two gangs go for each other.");
      war(es, s);
    },
    traits: (es, s, foe) => {
      const [now, { talks, says, blame }] = [chapelOf(s), dataOf(es)];
      if (now.war) return [];
      if (kindOf(es, foe) === talks) return now.said >= says ? [] : [{ id: "says_it_was_you", name: "Says it was you", n: says - now.said, says: `Every turn. When he has said it ${says} times they all come for you. Nobody minds if you hit him.` }];
      return mourner(es, kindOf(es, foe)) ? [{ id: "wont_go_first", name: "Won't go first", n: Math.max(0, blame - on(es, foe)), says: `${blame} Shaken or Exposed on him${unhurt(es, foe) ? ", or one card that drops him while he's unhurt" : ""}, and the two gangs go for each other.` }] : [];
    },
  },
  value: (_es, s) => (chapelOf(s).war ? AT_IT : 0),
  observe: (es, s) => {
    const [now, { talks, says }] = [chapelOf(s), dataOf(es)];
    return now.war ? { short: "They're at each other's throats", sign: { off: true } } : now.said >= says ? { short: "They all think it was you", sign: { n: 0 } } : !es.enc.enemies.some((e) => e.enemy === talks) ? { short: "Nobody says it was you now", sign: { off: true } } : { left: { n: says - now.said, of: says, says: `Cousin Otto has to say it was you ${says - now.said === 1 ? "once" : `${says - now.said} times`} more` } };
  },
  narrate: saysLeft,
};
