// What a thread of the two tools does (tools.ts, worker.ts): a piece of a look, or one fight that an answer is tried in.

import type { LookDid, LookPiece } from "../../../sim/src/ahead.ts";
import { lookPiece } from "../../../sim/src/ahead.ts";
import { comesAtNoon, openRules, pidDoor } from "../../../sim/src/doors/put-it-down.ts";
import type { Fight as Dealt, Rules } from "../../../sim/src/doors/put-it-down.ts";
import type { FightDoor } from "../../../sim/src/fight-door.ts";
import { openPid } from "./game.ts";
import type { Difficulty, Pid, RunState } from "./game.ts";
import { nameOf } from "./words.ts";

/** Whom the player has heard of: these kinds of people, or everybody the wiki has. */
export type Heard = readonly string[] | null;
/** One fight: with what, against whom, on which floor (from 0, through both acts), how many times what the game has them want it, and with which luck. `noon`: it is past, and one more of them is there; `wants`: how much, as if it were written on him, null for what is written on his kind. */
export type Order = {
  readonly deck: RunState["deck"]; readonly artifacts: RunState["artifacts"]; readonly healthMax: number; readonly difficulty: Difficulty; readonly noon: { readonly wants: number | null } | null;
  readonly group: string; readonly floor: number; readonly times: number; readonly seed: number; readonly heard: Heard;
};
export type Job = { readonly look: { readonly at: Dealt; readonly heard: Heard; readonly piece: LookPiece; readonly how: Parameters<typeof lookPiece>[3] } } | { readonly fight: Order };
export type Did = LookDid | number;

/** The game's own files that only a tool needs. */
export type Kit = { readonly p: Pid; readonly rules: Rules; readonly start: (o: object) => Dealt; readonly rulesOf: (s: Pick<Order, "difficulty" | "artifacts">) => object; readonly groups: Readonly<Record<string, { readonly act: number; readonly rank: "fight" | "hard" | "boss"; readonly foes: readonly string[]; readonly soft?: boolean }>>; /** Whether this group is met on that floor, from 0: some of the second act's only where the stairs are dry, and the others where they are wet. */ readonly stands: (group: string, floor: number) => boolean; /** It lies in the first hand. */ readonly first: (id: string) => boolean };
export async function openKit(p: Pid): Promise<Kit> {
  const at = (file: string): Promise<any> => import(new URL(`../../../../games/put-it-down/${file}`, import.meta.url).href);
  const [rules, { book }, { door }, { CARDS }, { rulesOf }, foes] = await Promise.all([openRules(), at("content/index.ts"), at("fight/door.ts"), at("fight/cards.ts"), at("../../packages/run/src/index.ts"), at("fight/foes.ts")]);
  return { p, rules, start: door.start, rulesOf: (s) => rulesOf(book, s), groups: book.groups, stands: (group, floor) => book.groups[group].act === 1 || book.groups[group].rank === "boss" || foes.WASHING.includes(group) === (floor >= foes.WET), first: (id) => CARDS[id].stays === true };
}

/** The door with the session's names for people: two boys have a letter each there. */
export function doorOf({ p, rules }: Kit, heard: Heard): FightDoor<Dealt> {
  const door = pidDoor(rules, heard === null ? null : new Set(heard));
  return {
    ...door,
    foes: (s) => door.foes(s).map((f) => { const w = s.who.find((x) => x.uid === f.id); return w === undefined ? f : { ...f, name: nameOf(p, w) }; }),
  };
}

/** The fight as it begins, by its luck. */
export function begun(kit: Kit, o: Order, door: FightDoor<Dealt> = doorOf(kit, o.heard)): Dealt {
  const { KINDS } = kit.rules.foes, { act, rank, foes } = kit.groups[o.group]!;
  // Who comes at noon, and how much he wants it, the game has written down (fight/door.ts `late`), and no page tells it: so he is put to the group here.
  const more = o.noon === null ? [] : [comesAtNoon(kit.rules, o.heard === null ? null : new Set(o.heard), o.seed)];
  const opened = kit.start({
    seed: o.seed, act, rank, group: o.group, foes: [...foes, ...more], deck: o.deck, artifacts: o.artifacts, health: o.healthMax, healthMax: o.healthMax, rules: kit.rulesOf(o), begins: [], own: { late: false, floor: o.floor },
  });
  const late = more.length === 0 ? null : opened.who[foes.filter((id) => KINDS[id]!.way !== "lift").length]!, lateTimes = late === null || o.noon!.wants === null ? 1 : o.noon!.wants / KINDS[late.id]!.want;
  const wanting = (want: number, times = 1): number => Math.round(want * o.times * times);
  const who = opened.who.map((w) => ((times) => ({ ...w, want: wanting(w.want, times), max: wanting(w.want, times) }))(w === late ? lateTimes : 1)), waits = opened.waits.map((w) => ({ ...w, want: wanting(w.want) }));
  // The first hand is dealt again with the pile, each card by its own number: a key more in the deck is then all that two answers differ by.
  const id = (uid: string): string => o.deck.find((c) => c.uid === uid)!.id, stays = opened.hand.filter((uid) => kit.first(id(uid))), n = opened.hand.length - stays.length;
  const whole = door.might({ ...opened, who, waits, hand: stays, draw: [...opened.draw, ...opened.hand.filter((uid) => !stays.includes(uid))] }, o.seed);
  return { ...whole, hand: [...stays, ...whole.draw.slice(whole.draw.length - n).reverse()], draw: whole.draw.slice(0, whole.draw.length - n) };
}

const LONGEST = 40;
/** 1: won with every rung whole; 0: with none; below that lost, by how much was still to do. */
function fought(kit: Kit, o: Order): number {
  const door = doorOf(kit, o.heard);
  let s = begun(kit, o, door);
  const all = door.health(s).foesMax;
  let left = all;
  for (let i = 0; door.over(s) === null && s.turn < LONGEST; ) {
    for (const [k, key] of door.quick!(s, o.seed + 7919 * i).entries()) {
      if (k > 0 && !door.ends(key) && !door.legal(s).includes(key)) break;
      i++;
      s = door.play(s, key);
      if (door.over(s) !== null) break;
    }
    if (door.over(s) === null) left = door.health(s).foes;
  }
  const { you, youMax } = door.health(s);
  return door.over(s) === "won" ? you / youMax : -Math.min(1, left / Math.max(1, all));
}

/** What a thread does with a job, once the game is open. */
export async function ready(): Promise<(job: Job) => Did> {
  const kit = await openKit(await openPid());
  return (job) => ("fight" in job ? fought(kit, job.fight) : lookPiece(doorOf(kit, job.look.heard), job.look.at, job.look.piece, job.look.how));
}
