// The last fight: Perkin Loy, in the shells he has to hand. The King's; whatever she broke at the end of the second act,
// and of the first; and her own of eleven years ago. Break one and he is out on the floor, running for the next, and
// what she does to him there is done to that one already. Out of the last there is only the man.

import type { FallenFoe, FlagId, StatusKey } from "../../../../packages/core/src/index.ts";
import { changeStacks, defeatEnemies, enemyDef, enemyMaxHp, hasFlag, loseBlock, setFlag } from "../../../../packages/core/src/index.ts";
import { LEFT, LOY as SAYS } from "../../content/story.ts";
import { TUNING } from "../moult.ts";
import type { At, Coming, DeedOf, Table } from "./own.ts";
import { might, pick, risesAs, say, unit, whole, yourTurn } from "./own.ts";

/** The shells of the bosses by act, and the first and the last of them all. The flag of a boss she broke is `broke_` and its id. */
export const SHELLS = { king: "loy_king", second: ["number_nine", "robber", "victualler"], first: ["stag", "wallfish", "hornet"], hers: "loy_her" } as const;
export const OPEN = "loy_open", CAST = "loy_cast", MAN = "loy";

export type LoyRule =
  /** One of his shells; `last`: there is none after it. */
  | { readonly is: "wears"; readonly last?: true }
  | { readonly is: "runs" }
  | { readonly is: "copies"; readonly on: string; readonly times: number }
  | { readonly is: "mended" }
  | { readonly is: "sits" };

const maxOf = (a: At, id: string): number => enemyMaxHp(a.es.game, a.es.run, enemyDef(a.es.game.content, id as never));
const nameOfShell = (a: At, id: string): string => enemyDef(a.es.game.content, id as never).name;
/** The one of these she broke in this run; one by chance where a fight stands by itself. */
const broken = (a: At, of: readonly string[]): string => `loy_${of.find((id) => hasFlag(a.es.run, `broke_${id}` as FlagId)) ?? pick(a.es, "loy", of)}`;

/** The shell he is in, or runs for, is broken: he is out on the floor, for the rest of this turn and the whole of the next. */
function out(a: At, fallen: FallenFoe, inCast: boolean): void {
  const loy = a.s.beasts.loy!, running = (a.e.enemy as string) === OPEN, mine = yourTurn(a.es);
  if (!inCast) loy.at += 1;
  const next = loy.shells[loy.at];
  if (next === undefined) {
    const man = risesAs(a, fallen, MAN, "sits");
    man.mine.n = a.es.enc.turn;
    return say(man, "undone", 1, `Loy undoes it, and sits down on the floor. “${SAYS.floor}”`);
  }
  const hp = inCast ? loy.left : maxOf(a, next), rest = running ? a.mine.n : mine ? 1 : 0;
  const up = risesAs(a, fallen, OPEN, rest > 0 ? "tumbles" : "runs", hp);
  up.e.maxHp = maxOf(a, next);
  // The rest of the blow that broke it is lost.
  Object.assign(up.mine, { n: rest, done: mine });
  say(up, "shellBroken", loy.at, `${running ? "Loy runs past that one." : "It breaks, and Loy falls out of it."}${inCast ? "" : ` “${SAYS.runs[loy.at - 1] ?? ""}”`}`);
}

/** He pulls on the first that is to hand: her cast if it lies there, or else the next of his own. */
function dresses(a: At): void {
  const { s, e } = a, loy = s.beasts.loy!, cast = s.cast, into = cast > 0 ? CAST : loy.shells[loy.at]!;
  if (cast > 0) {
    loy.left = e.hp;
    s.cast = 0;
  }
  Object.assign(e, { enemy: into, ...(cast > 0 ? { hp: cast, maxHp: cast } : { maxHp: maxOf(a, into) }) });
  e.cursor.taken = 0;
  // He asks once, and does it again without asking.
  say(a.anew(e), "pullsOn", loy.at, cast > 0 ? `Loy gets into the shell you left.${loy.asked ? "" : ` “${SAYS.hers}”`}` : "Loy is in the next one.");
  if (cast > 0) loy.asked = true;
}

/** The shells after the one he wears or runs for. */
const rest = (a: At): readonly Coming[] => a.s.beasts.loy!.shells.slice(a.s.beasts.loy!.at + 1).map((id) => whole(a.es, id));

export const LOY: Table<LoyRule> = {
  wears: {
    words: { name: "Perkin Loy", says: (r) => (r.last === true ? "Break the shell. There is no next one." : "Break the shell and Loy runs for the next one.") },
    begins(a) {
      a.s.beasts.loy ??= { shells: [SHELLS.king, broken(a, SHELLS.second), broken(a, SHELLS.first), SHELLS.hers], at: 0, left: 0 };
    },
    gone: (a, _r, was) => void (was.was.hp <= 0 && out(a, was, (a.e.enemy as string) === CAST)),
    toCome: (a) => ((a.e.enemy as string) === CAST ? [{ ...whole(a.es, a.s.beasts.loy!.shells[a.s.beasts.loy!.at]!), hp: a.s.beasts.loy!.left }, ...rest(a)] : rest(a)),
  },
  // n: turns he lies there before he runs; done: the rest of the blow that broke the last one is lost.
  runs: {
    words: { name: "In the open", says: () => "Loy has nothing on and does not hit you. Health Loy loses now is missing from the next shell. If your cast lies there when Loy moves, that is the next shell." },
    live: true,
    put: (a) => (a.mine.n > 0 ? "tumbles" : null),
    takes: (a, _r, n) => (a.mine.done ? 0 : n),
    card: (a) => void (a.mine.done = false),
    turn: (a) => void (a.mine.done = false),
    gone: (a, _r, was) => void (was.was.hp <= 0 && out(a, was, false)),
    // His health now is the next shell's: it is told as good as gone, for what it will do to her.
    toCome: (a) => [{ ...whole(a.es, a.s.beasts.loy!.shells[a.s.beasts.loy!.at]!), hp: 1 }, ...rest(a)],
    acted(a, _r, move) {
      if (move === "tumbles") a.mine.n = 0;
      else dresses(a);
    },
    marks(a) {
      const { loy } = a.s.beasts, next = loy === null ? undefined : loy.shells[loy.at];
      if (next === undefined) return [];
      return [a.s.cast > 0 ? { id: "toCast", name: "Runs for your cast", says: "It is the nearest." } : { id: "toNext", name: `Runs for ${nameOfShell(a, next).replace("Loy in ", "")}`, says: "It starts with the health Loy has left now." }];
    },
  },
  // What she does, he does: the third of his turns is a moult and a Crusher.
  copies: {
    words: { name: "Does what you do", says: (r) => `Loy plays the deck you began with, and climbs out as you do: 1 Might for every ${TUNING.per} Shell. Might counts ${r.times} times on the Crusher.` },
    size: (a, r, move, n) => (move === r.on ? n + (r.times - 1) * a.e.statuses.grit + r.times * Math.floor(a.e.block / TUNING.per) : n),
  },
  // done: he has been hit this turn.
  mended: {
    words: { name: "Mended on the left", says: () => "The first hit on Loy each turn does half." },
    takes: (a, _r, n) => (a.mine.done ? n : Math.ceil(n / 2)),
    struck: (a) => void (a.mine.done = true),
    turn: (a) => void (a.mine.done = false),
    marks: (a) => (a.mine.done ? [] : [{ id: "half", name: "First hit", says: "It does half." }]),
  },
  // n: the turn he sat down in. Nothing touches him until her next, which she has whole.
  sits: {
    words: null,
    open: (a) => a.es.enc.turn > a.mine.n,
    takes: (a, _r, n) => (a.es.enc.turn > a.mine.n ? n : 0),
    dusk(a) {
      // What the card that broke the last shell left on him is off again before it can act.
      if (a.es.enc.turn <= a.mine.n) return bare(a);
      ends(a, LEFT.alive);
      say(a, "left", 1, null);
      defeatEnemies(a.es, [a.e.uid], "fled");
    },
    fell: (a) => ends(a, LEFT.dead),
  },
};
function bare(a: At): void {
  for (const [id, n] of Object.entries(a.e.statuses)) if (n > 0) changeStacks(a.es, unit(a.e), id as StatusKey, -n);
}
/** How it ended, for the story. */
const ends = (a: At, how: FlagId): void => void setFlag(a.es, how);

export const LOY_DEEDS = {
  sheds: {
    says: (n) => `gains ${n} Might`,
    now: (a) => Math.floor(a.e.block / TUNING.per),
    does(a, now) {
      loseBlock(a.es, unit(a.e), a.e.block);
      say(a, "sheds", now, "Loy climbs out, the way you do.");
      might(a.es, a.e, now);
    },
  },
  tumbles: { says: () => "does nothing this turn or the next" },
  runs: { says: () => "pulls on the next shell" },
  sits: { says: () => "does nothing" },
} satisfies Record<string, DeedOf>;
