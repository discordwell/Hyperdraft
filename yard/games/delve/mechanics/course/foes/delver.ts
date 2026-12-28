// The Great Digger (2026-12-22): it Heaves and goes under the ground, where no hit finds it, and on its next turn it breaks
// out through the block it cracked: what stands there is thrown down, a stone is left there, and it strikes past walls.
//
// The King's own (`kingsDelver`, Act 3) goes under her biggest pile and breaks out in her Work, right after that block has
// activated (2026-12-23, as asked). Out after the whole Work, his blow met all her Guard and took 1 health a meeting from the
// strongest decks. So the order of her row answers him: what gives Guard helps left of that block, and what stands right
// of it can hit him again.

import type { Built } from "../../types.ts";
import type { Foe, FoeCtx } from "./foe.ts";
import { struckInWork } from "./foe.ts";

const HEAVE = "Heave";
const BREAK_GROUND = "Break Ground";
/** The block it cracks first, from 0; each time after, the one to its right, and after the last block 1. */
const FIRST = 1;
/** The block it cracks as it next goes under. */
const next = ({ me, c, nth }: FoeCtx): number => Math.min(Number(me.own?.["next"] ?? FIRST + nth), c.len - 1);

const isUnder = ({ me }: Pick<FoeCtx, "me">): boolean => me.under === true;
/** What comes of the block it breaks out through: a thing that stands there is thrown down, and a stone is left, but for a hole it goes back down (`open`). */
const breaksOut = (x: FoeCtx, at: number, open = false): void => {
  const there = x.c.built.find((b) => !b.flat && b.at <= at && at < b.at + b.width);
  if (there !== undefined) x.throwDown(there.uid);
  if (!open) x.stone(at);
};

export const delver: Foe = {
  // 2026-12-23, as asked: "when he comes up, at which block, and that the card on it works first".
  says: (_hard, _n, at) =>
    at === undefined ? "Every second turn it is under the ground, where only Cracks reach it. On its next move it comes up through a block." : `It is under block ${at + 1}, where only Cracks reach it. On its next move it comes up there, after your Work, so a card you lay there activates first.`,
  brief: (_hard, _n, at) =>
    at === undefined ? "Every second turn it is under the ground, where only Cracks reach it, and then comes up through a block." : `Under block ${at + 1} only Cracks reach it; it comes up there after your Work, so a card you lay there activates first.`,
  more: [
    "It Heaves, then goes under. While it is under no hit reaches it, not even one on every foe: a hit meant for it goes to the next foe in the line, and with none there it is lost. Cracks still bite it.",
    "On its next turn the block it is under breaks open. It comes up there after your Work, so a card you lay on that block activates first, and it strikes past your walls. What stands there is thrown down to your discard pile, and a stone is left on the block.",
    "The first time it is block 2, the next time block 3, and so on, and after the last block it is block 1. A wall that is down there stays, and then no stone is left. What lies beside the blocks is safe.",
    "If it loses its move it stays as it is, up or under, and does that on its next turn.",
  ],
  seen: [BREAK_GROUND],
  readies: ({ me, c }) => {
    if (me.at !== undefined) me.at = Math.min(me.at, c.len - 1);
  },
  shows: (x) => (isUnder(x) ? BREAK_GROUND : HEAVE),
  line: (x, line) => (isUnder(x) ? line.filter((f) => f !== x.foe) : line),
  lets: (x, hit) => (isUnder(x) ? 0 : hit.amount),
  acts: (x) => {
    if (!isUnder(x)) return;
    const at = x.me.at!;
    x.sign("bursts", { block: at }, x.lands());
    breaksOut(x, at);
  },
  after: (x) => {
    const { me, c } = x;
    if (isUnder(x)) {
      me.own = { next: (me.at! + 1) % c.len };
      delete me.at;
      delete me.under;
      return;
    }
    me.at = next(x);
    me.under = true;
    x.sign("cracks", { block: me.at });
  },
  works: (x, thing) => {
    const at = isUnder(x) ? x.me.at! : next(x);
    return thing.at <= at && at < thing.at + thing.width ? (isUnder(x) ? 1 : 2) : Infinity;
  },
};

/** What of hers on the blocks has the most health, of two alike the one further right; undefined with nothing standing there. */
const biggest = ({ c }: FoeCtx): Built | undefined => c.built.filter((b) => b.at >= 0 && !b.flat).reduce<Built | undefined>((best, b) => (best === undefined || b.health > best.health || (b.health === best.health && b.at > best.at) ? b : best), undefined);
/** The block the King's Digger goes under next. */
const underNext = (x: FoeCtx): number => biggest(x)?.at ?? Math.min(FIRST, x.c.len - 1);
/** Whether he has broken out in this turn's Work, which was his move. */
const isOut = (x: FoeCtx): boolean => struckInWork(x) !== undefined;
/**
 * Whether he goes back down the hole he comes up through, on Hard and once after each Heave (2026-12-24, as asked: "the Digger on turns 2
 * and 3"). Under her biggest pile again he threw down a second wall of hers, and a Hound bit through the gap: 48 in one replayed turn, with
 * the same blow 29 so. It stays open for him, with no stone in it (2026-12-25): the Hod-carrier fills every block left of it
 * (filler.ts), so that block is where her Guard for the second time goes.
 */
const goesBack = (x: FoeCtx): boolean => x.hard && x.me.own?.["again"] !== true;

export const kingsDelver: Foe = {
  ...delver,
  // 2026-12-23, as asked: "The words are behind the pointer: two sentences, about 30 words."
  says: (hard, _n, at) =>
    at === undefined ? (hard ? "After it Heaves it goes under your biggest pile, where only Cracks reach it, and comes up there in your next Work. Then it does so once more, through the same hole." : "Every second turn it goes under your biggest pile, where only Cracks reach it. In your next Work it comes up there.") : `It is under block ${at + 1}, where only Cracks reach it. In your Work it comes up there, right after that block activates, and only the Guard you have by then meets its blow.`,
  brief: (hard, _n, at) =>
    at === undefined ? (hard ? "After it Heaves it goes under your biggest pile, and comes up there in your next Work and once more, through the same hole, in the one after." : "Every second turn it goes under your biggest pile, where only Cracks reach it, and comes up there in your next Work.") : `Under block ${at + 1} only Cracks reach it; it comes up there in your Work, right after that block activates, and only the Guard you have by then meets its blow.`,
  more: [
    "It Heaves, then goes under the block where the most health of yours stands, of two alike the one further right. With nothing standing on the blocks it is block 2. While it is under no hit reaches it, not even one on every foe: a hit meant for it goes to the next foe in the line, and with none there it is lost. Cracks still bite it.",
    "In your next Work it breaks out there, once that block has activated. That is its move for the turn. Its blow passes your walls and meets the Guard you have by then, so Guard helps from the left of that block or on it. The blocks to its right can hit it again in the same Work.",
    "What stands there is thrown down to your discard pile, and a stone is left on the block. With only a fallen wall there, the wall stays and no stone is left. What lies beside the blocks is safe.",
    "On Hard it goes back down the same hole in the turn it came up, and comes up there once more in your next Work. Then it Heaves. The hole stays open in between, with no stone in it, so Guard you lay on that block still comes before its blow.",
    "If it loses its move it stays as it is, up or under, and does that on its next turn.",
  ],
  passed: (x, block) => {
    const { me } = x;
    if (!isUnder(x) || block !== me.at) return;
    x.sign("erupts", { block }, x.lands());
    // He is up before he strikes, so what strikes back at him finds him.
    delete me.at;
    delete me.under;
    me.own = { ...me.own, hole: block };
    breaksOut(x, block, goesBack(x));
    x.make();
  },
  acts: (x) => isUnder(x) || isOut(x),
  after: (x) => {
    const hole = isOut(x) && goesBack(x) ? Number(x.me.own!["hole"]) : undefined;
    if (isUnder(x) || (isOut(x) && hole === undefined)) return;
    if (hole === undefined) delete x.me.own;
    else x.me.own = { again: true };
    x.me.at = hole ?? underNext(x);
    x.me.under = true;
    x.sign("cracks", { block: x.me.at });
  },
  works: (x, thing) => (isUnder(x) ? (thing.at <= x.me.at! && x.me.at! < thing.at + thing.width ? 1 : Infinity) : biggest(x) === thing ? 2 : Infinity),
};
