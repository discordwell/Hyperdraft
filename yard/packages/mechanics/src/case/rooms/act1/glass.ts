// Mrs. Abernathy Goes In (fights.md 20): her hatchet goes to whoever holds the glass, and that is you, for as long as the
// doorman is there to fill it as each of your turns starts. Give a man his answer, any card, and it is in his hand, which
// stops him from nothing he was about to do. Once you have hit her she comes at you, glass or no glass. With both men down she has nobody left to go for, and goes home.

import type { ActionId, EnemyId, EnemyUid, EncSim } from "@yard/core";
import { defeatEnemy, emitMech, enemyDef, hesitate, resume, showMove, trial } from "@yard/core";
import { runAtOnce } from "../../steps.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who swings, who fills the glass, her two moves, at you and at him, and by who he is what a man does with the glass in his hand. */
type Data = { readonly she: EnemyId; readonly fills: EnemyId; readonly you: ActionId; readonly him: ActionId; readonly holding: { readonly [enemy: string]: ActionId } };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** Who holds it (null: you do), and how often you have hit her. */
type Glass = { readonly holder: EnemyUid | null; readonly hits: number };
const glass = (s: Glass | null): Glass => s ?? { holder: null, hits: 0 };

/** What the count is called where a condition reads it. */
export const HITS_ON_HER = "Your hits on Mrs. Abernathy";

/** What her hatchet does (the fight's own number, for the trial). */
const HATCHET = 14;

/** What somebody who owes you one is worth, in health, as the sim has it. */
const OWED = 12;

const one = (es: EncSim, who: EnemyId) => es.enc.enemies.find((e) => e.enemy === who);
const named = (es: EncSim, uid: EnemyUid): string => {
  const e = es.enc.enemies.find((x) => x.uid === uid)!;
  return e.cast ?? enemyDef(es.game.content, e.enemy).name;
};

const holding = (es: EncSim, uid: EnemyUid): ActionId => dataOf(es).holding[es.enc.enemies.find((e) => e.uid === uid)!.enemy]!;

/** The glass changes hands, and she turns to whoever has it. */
function hand(es: EncSim, s: Glass, holder: EnemyUid | null): void {
  keep(es, { ...s, holder });
  const her = one(es, dataOf(es).she);
  if (her !== undefined) showMove(es, her.uid, holder === null || s.hits > 0 ? dataOf(es).you : dataOf(es).him);
}

export const glassRule: RoomRule<Glass | null> = {
  id: "the_glass",
  hooks: {
    turnStart: (es, was) => {
      const s = glass(was);
      // Trial "glass": as you walk in, the first of the men has it.
      const first = es.enc.enemies.find((e) => e.enemy !== dataOf(es).she && e.enemy !== dataOf(es).fills);
      if (trial("glass") && was === null && first !== undefined) return hand(es, s, first.uid);
      if (was === null || (s.holder !== null && one(es, dataOf(es).fills) !== undefined)) hand(es, s, null);
    },
  },
  hears: { hatchet: {
    apply: (es, was, n) => {
      const { holder } = glass(was);
      if (holder !== null) runAtOnce(es, [{ op: "damage", amount: n, times: 1, target: { sel: "chosen" } }], { source: { src: "case" }, target: holder, subject: null, paired: false });
    },
    text: (n) => `${n} to whoever holds the glass`,
  } },
  // Trial "glass": her hatchet falls there and then for each step you fill, on whoever holds the glass, and then not again this turn.
  stepFilled: (es, was, step) => {
    const s = glass(was), her = one(es, dataOf(es).she);
    if (!trial("glass") || her === undefined || es.enc.progress.optional?.def.key === step || step === "past_the_doorman") return;
    const at = s.hits > 0 ? null : s.holder;
    if (at === null) runAtOnce(es, [{ op: "damage", amount: HATCHET, times: 1, target: { sel: "player" } }], { source: { src: "case" }, target: null, subject: null, paired: false });
    else runAtOnce(es, [{ op: "damage", amount: HATCHET, times: 1, target: { sel: "chosen" } }], { source: { src: "case" }, target: at, subject: null, paired: false });
    const still = one(es, dataOf(es).she);
    if (still !== undefined) hesitate(es, still.uid);
  },
  counter: (_es, s) => glass(s).hits,
  foes: {
    // Asked as a turn ends, for the turn to come: the doorman hands the glass back to you as it starts.
    move: (es, was, foe, picked) => {
      const { she, fills, you, him } = dataOf(es), s = glass(was);
      if (foe !== one(es, she)?.uid) return s.holder === foe && one(es, fills) === undefined ? holding(es, foe) : picked;
      return s.hits > 0 || s.holder === null || one(es, fills) !== undefined ? you : him;
    },
    answered: (es, was, foe) => {
      if (foe === one(es, dataOf(es).she)?.uid) return;
      hand(es, glass(was), foe);
      showMove(es, foe, holding(es, foe));
      resume(es, foe);
      emitMech(es, "case", "glass", foe, () => `The glass is in ${named(es, foe)}'s hand.`);
    },
    hurt: (es, was, foe) => {
      const s = glass(was), her = one(es, dataOf(es).she);
      if (foe !== her?.uid || es.enc.phase !== "player") return;
      hand(es, { ...s, hits: s.hits + 1 }, s.holder);
      if (s.hits === 0) emitMech(es, "case", "glass", foe, () => "She has stopped caring who has the glass.");
    },
    gone: (es, was, foe) => {
      const s = glass(was), her = one(es, dataOf(es).she);
      if (s.holder === foe) hand(es, s, null);
      if (her !== undefined && es.enc.enemies.length === 1 && s.hits === 0) defeatEnemy(es, her.uid, "fled");
    },
    traits: (es, was, foe) => (glass(was).holder === foe ? [{ id: "holds_the_glass", name: "Holds the glass", says: glass(was).hits > 0 ? "She doesn't care any more." : "Her hatchet goes to him." }] : []),
  },
  observe: (es, was) => {
    const s = glass(was);
    return { glass: s.holder, sign: { who: s.hits > 0 || s.holder === null ? "you" : s.holder }, short: s.hits > 0 ? "The hatchet is for you now" : s.holder === null ? "You hold the glass" : `${named(es, s.holder)} holds the glass` };
  },
  carries: true,
  value: (_es, s) => (glass(s).hits > 0 ? -OWED : 0),
};
