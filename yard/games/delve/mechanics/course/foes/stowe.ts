// The King (2026-12-22): on his turn he takes the card or thing that did the most harm this Work, with the block it lay
// on, before he strikes, and holds them in his own fist. On his next turn a Hall Miner with empty arms carries them off;
// with none he lets them go. The fist is the critic's: when he handed them on at once, felling the Miner in front, which
// every front hit does, left him nothing to take with on more than half his turns.
//
// At each notch of his health bar a Hall Miner steps in front of him at once, in her Work too (as asked, 2026-12-22):
// of 95 decks that beat him 58 lost no health to him, as nothing came between their second hit and their tenth.
//
// Each turn he sets his staff on the block that slides into the place of the one he took, and the first hit of his next
// move comes up through it, past walls and Guard, unless something of hers stands there (2026-12-23, as asked: "something
// he DOES each turn that a strong deck has to answer, seen on the stage a turn before it lands"): of 107 decks that met him
// 42 lost nothing, as their Guard met his every blow.

import type { EnemyState, EnemyUid } from "../../../../../packages/core/src/index.ts";
import { actionId, addEnemy, arrivalOrigin } from "../../../../../packages/core/src/index.ts";
import { GREAT_BLOW, KING, act3FoeId } from "../../../content/act3/foes.ts";
import { KIT } from "../../../content/kit.ts";
import { onCourse } from "../ops/counts.ts";
import { harmOf } from "../tally.ts";
import type { Built, FoeHit } from "../../types.ts";
import { ANSWERS_SAID, answers, hearsWork } from "./answers.ts";
import { placeOf } from "./arrive.ts";
import type { Foe, FoeCtx, WorkDone } from "./foe.ts";
import { armsEmpty, giveBack, heldSaid, takeCard } from "./holds.ts";
import { clearOf, stepsTo, trodden } from "./steps.ts";

const MINER = act3FoeId("hallminer");

type Target = { readonly card: number; readonly at: number };

/** The Hall Miners standing, the one nearest Wren first. */
const rank = ({ es }: FoeCtx): readonly EnemyState[] => es.enc.enemies.filter((e) => e.enemy === MINER);

/** What did the most harm from a block this Work, of two alike the one further right; null when nothing did any. What now lies beside the course is passed over. */
function hurtMost({ c }: FoeCtx, { tally }: WorkDone): Target | null {
  const beside = new Set(c.built.filter((b) => b.at < 0).map((b) => b.uid));
  let most: (Target & { readonly harm: number }) | null = null;
  for (const { card, block } of tally) {
    if (block < 0 || beside.has(card)) continue;
    const harm = harmOf(tally, card);
    if (most === null || harm > most.harm || (harm === most.harm && block > most.at)) most = { card, at: block, harm };
  }
  return most === null ? null : { card: most.card, at: most.at };
}

/** With no harm done, the thing that stands furthest right. */
function lastStanding({ c }: FoeCtx): Target | null {
  const b = c.built.filter(onCourse).sort((a, z) => z.at - a.at)[0];
  return b === undefined ? null : { card: b.uid, at: b.at };
}

/** How many notches of his bar his health is at or under. */
const behind = ({ es, foe }: FoeCtx): number => {
  const { hp, maxHp } = es.enc.enemies.find((e) => e.uid === foe)!;
  return Array.from({ length: KING.parts - 1 }, (_, i) => i + 1).filter((i) => hp * KING.parts <= maxHp * i).length;
};

/** One Hall Miner more comes in and stands in front of him, while fewer than his cap stand; null where none does. He closes ranks before he strikes. */
function call(x: FoeCtx): EnemyUid | null {
  const { es, foe } = x;
  if (rank(x).length >= KING.rankCap) return null;
  x.sign("calls", { foe });
  return addEnemy(es, MINER, { origin: arrivalOrigin(es, MINER), cast: null, ownStep: null, from: null, opensOn: actionId("hallminer_2"), ...placeOf(es, MINER) });
}

/**
 * He calls one in and sends him onto her course, or with his cap standing, of those who stand in front of him the last a
 * hit comes to (2026-12-23, as asked: "at the cap of three a man already standing steps down onto the course, so three
 * notches at once cost the last three blocks that have not fired"). In the line he keeps his place.
 */
function send(x: FoeCtx, by?: number): void {
  const man = call(x) ?? rank(x).findLast((e) => x.c.foes?.[e.uid]?.at === undefined)?.uid ?? null, at = stepsTo(x.c);
  if (man === null || at === null) return;
  // One called in the foes' turn has his own state only as hers starts.
  (x.c.foes ??= {})[man] = { ...(x.c.foes[man] ?? { ask: "hallminer" }), at };
  x.steps(man, at, by);
}

/**
 * For each notch his health has come past since this was last asked he strikes back at the card whose `hit` it was, and a Hall
 * Miner steps in. What he mends back is ahead of him again. A fight saved before he had notches starts from the health it has.
 */
function stepsIn(x: FoeCtx, hit?: FoeHit): void {
  const now = behind(x), was = (x.me.own?.["past"] as number | undefined) ?? now;
  x.me.own = { ...x.me.own, past: now };
  for (let i = was; i < now; i++) {
    if (hit !== undefined) answers(x, hit, KING.answers[x.hard ? 1 : 0]);
    if (x.es.enc.outcome !== null) return;
    send(x, hit?.card);
  }
}

/** He opens his fist: a Hall Miner with empty arms carries off what is in it, or with none it is hers again. */
function passOn(x: FoeCtx): void {
  const { c, me } = x;
  if (armsEmpty(me)) return;
  const carrier = rank(x).find((e) => !e.justIn && armsEmpty(c.foes?.[e.uid]));
  const his = carrier === undefined ? undefined : c.foes?.[carrier.uid];
  if (carrier === undefined || his === undefined) giveBack(x);
  else {
    Object.assign(his, { holds: me.holds, n: me.n });
    x.sign("hands", { foe: carrier.uid });
  }
  Object.assign(me, { holds: [], n: 0 });
}

/** The hit that comes up through the crack in the turn to come, before his statuses: the first of his move, and more for each time he has set his staff since the first. Null for a move that hits nothing. */
const upNow = (x: FoeCtx): number | null => {
  const first = x.first();
  return first === null ? null : first + KING.deeper[x.hard ? 1 : 0] * ((x.me.own?.["deep"] as number | undefined) ?? 0);
};
const isWall = (x: FoeCtx, b: Pick<Built, "card" | "health">): boolean => b.health > 0 && x.data(b.card).wall !== undefined;

/**
 * The first hit of his move comes up through the block his staff is set on, harder each time (`KING.deeper`). What
 * stands there holds off `KING.held` of it, a wall its health where that is more, and is thrown down where it is no wall;
 * what is left, or all of it with nothing there, takes her health; a man of his own there is in its way. It comes before he takes anything: what
 * stood there as her Work ended is what answers it.
 */
function heaves(x: FoeCtx): void {
  const { c, me: { at } } = x, amount = upNow(x), n = amount === null ? 0 : x.lands(amount);
  if (at === undefined || amount === null || n <= 0 || trodden(c, at)) return;
  const there = c.built.find((b) => !b.flat && onCourse(b) && b.at <= at && at < b.at + b.width);
  if (there === undefined) {
    x.sign("heaves", { block: at }, n);
    x.strikeUp(amount);
    return;
  }
  const wall = isWall(x, there), held = Math.min(n, wall ? Math.max(KING.held, there.health) : KING.held);
  x.sign("holds", { block: at }, held, there.uid);
  if (wall) x.strikeWall(there.uid, amount);
  else x.throwDown(there.uid);
  if (held === n) return;
  x.sign("heaves", { block: at }, n - held, there.uid);
  x.strikeUp(amount, n - held);
}

/** What each of his moves mends, said once for all of them: his page has it above his turns (wiki/king.ts). */
export const MENDS_SAID = `At each of his moves he heals ${KING.mends} of the health he has lost, unless you have the bucket the King's menders patch him with.`;

export const stowe: Foe = {
  says: () => "Each turn he takes the card that hurt most, and its block. His next blow comes up through the block his staff breaks open, past Guard and harder each time; what stands there holds some of it off. At each notch of his health he strikes back at once, and a Hall Miner steps in.",
  brief: () => "Each turn he takes the card that hurt most, and his next blow comes up through the block his staff breaks. At each notch he strikes back at once.",
  more: [
    "Before he strikes he takes the card or standing thing that did the most harm this Work, to any foe, and the block it lay on. The Cracks a card lays count for it, 1 health a point. Of two that did as much, the one further right. The blocks close up over the gap, so the last block is another one. You still draw as many cards as before.",
    "His staff breaks open the block that slides into the gap. So where you lay your best card is where his next blow comes up. If he takes nothing it stays where it is, the first time on the last block.",
    `On his next turn the first hit of his move comes up through that block, before he takes anything. Your other walls and your Guard do not meet it. What stands on that block holds off ${KING.held} of it, a wall as much as it has health if that is more. A thing that is no wall is thrown down to the discard pile by it. What is left takes your health, and with nothing there all of it.`,
    `Each time he sets his staff after the first, that hit gains ${KING.deeper[0]} on Regular and ${KING.deeper[1]} on Hard. So the first one is small, and a long fight needs a taller wall each turn.`,
    "The number on the broken block is what will reach you.",
    "Only what still stands when he strikes holds it: a card that was laid and activated is gone by then, so is a wall his men have broken, and a wall that is down holds nothing. If his move has no hit nothing comes up, nor while one of his men stands on that block. The first block is broken open as your second turn starts, and from then on you see his move in the dark too.",
    "He holds what he took until his next turn. Then the Hall Miner nearest you with empty arms carries them off. If there is none, he lets go: the card is in your hand as your next turn starts, and the block is back as your last one.",
    "If nothing did harm he takes the standing thing furthest right. With nothing standing he takes nothing. What lies beside the blocks and what activates from your hand he passes over.",
    "A card that was used up has left the fight, so he takes its block alone. A wide card loses one block. You never have fewer than three blocks: at three he takes the card and leaves the block.",
    `His health bar has ${KING.parts - 1} notches. ${ANSWERS_SAID} It strikes you for ${KING.answers[0]}, or ${KING.answers[1]} on Hard.`,
    `Each time he comes down past a notch, in the middle of your Work too, a Hall Miner steps onto the block furthest right that has yet to activate. Nothing there activates or digs until he is felled. Two notches in one Work take two blocks. So what must land goes first.`,
    `He calls a new man for each. When ${KING.rankCap} stand, one of those in front of him steps down instead. Once every block has activated, the man takes the last block, for your next Work.`,
    MENDS_SAID,
    `One more Hall Miner comes in after his blow when none has empty arms, while fewer than ${KING.rankCap} stand, unless you have the King's horn.`,
  ],
  has: (me, thing) => [heldSaid(me, thing, "holds"), me.at === undefined ? null : `His staff has broken block ${me.at + 1} open.`].filter((s) => s !== null).join(" ") || null,
  readies: ({ me, c }) => {
    if (me.at !== undefined) me.at = Math.min(me.at, c.len - 1);
  },
  // As asked on 2026-12-23: "A loss she did not see coming is the one thing this must never be." In the dark no foe's hit is in
  // what Work says she will lose; his is from the first crack on, as what a foe does on the course shows there (light.hall).
  seen: (me) => me.at !== undefined,
  // The first hit is on her block, and the number over his head is what comes over the course.
  blow: (x, as) => (x.me.at === undefined || (x.move === GREAT_BLOW && !as.flags.includes("reach")) ? null : { amount: as.amount, times: as.times - 1 }),
  enters: (x) => void (x.me.own = { past: 0 }),
  starts: hearsWork,
  landed: (x, hit) => stepsIn(x, hit),
  sees: (x) => stepsIn(x),
  counted: (x, done) => {
    const { most: _, ...own } = x.me.own ?? {};
    const most = hurtMost(x, done);
    x.me.own = most === null ? own : { ...own, most };
  },
  acts: (x) => {
    const { most: took, ...own } = x.me.own ?? {};
    const most = took as Target | undefined;
    x.me.own = own;
    passOn(x);
    heaves(x);
    if (x.es.enc.outcome !== null) return;
    const target = most ?? lastStanding(x);
    if (target === null) return;
    Object.assign(x.me, takeCard(x, target.card, target.at));
    x.me.own = { ...x.me.own, gap: target.at };
  },
  after: (x) => {
    // What the Cracks took, and what he has mended.
    stepsIn(x);
    if (!x.es.run.flags.includes(KIT.song) && !rank(x).some((e) => armsEmpty(x.c.foes?.[e.uid]))) call(x);
    // Until here his staff stood where his move came from (`blow`).
    const { gap, ...own } = x.me.own ?? {};
    x.me.own = x.me.at === undefined ? own : { ...own, deep: ((own["deep"] as number | undefined) ?? 0) + 1 };
    x.me.at = clearOf(x.c, Math.min((gap as number | undefined) ?? x.me.at ?? Infinity, x.c.len - 1));
    x.sign("sets", { block: x.me.at });
  },
  works: (x, thing) => {
    const { me: { at }, c } = x, amount = upNow(x);
    if (at === undefined || amount === null || trodden(c, at) || at < thing.at || at >= thing.at + thing.width) return Infinity;
    return thing.health > x.lands(amount) && isWall(x, thing) ? Infinity : 1;
  },
};
