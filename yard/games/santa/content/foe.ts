// What a foe is made of, whichever act it stands in: its moves, in the engine's words, and its way, which is everything it does beside them.

import type { ActNo, ActionDef, ActionId, CaseDef, EffectSource, EncSim, EnemyDef, EnemyState, EnemyUid, FoeTrait, Op, TraitDef } from "../../../packages/core/src/index.ts";
import { actionDef, actionId, addEnemy, arrivalOrigin, caseId, coreOps, enemyDef, enemyId, hesitate, resume, showMove } from "../../../packages/core/src/index.ts";
import { TURNS, now, set, turnNext, turnNow, type Fight, type Kept, type Turn } from "./night.ts";
import { limit } from "./words.ts";

// ---- its moves -----------------------------------------------------------------------------------------------------------

export const strikes = (amount: Extract<Op, { op: "attack" }>["amount"], times: Extract<Op, { op: "attack" }>["times"] = 1): Op => ({ op: "attack", amount, times });
export const grows = (stacks: number): Op => limit("grit", stacks);
export const holds = (amount: number): Op => ({ op: "gainBlock", amount, target: { sel: "self" } });
/** A number that counts something: the words are read out as they stand (limit.ts `COUNTED`). */
export const each = (base: number, per: number, of: string) => ({ base, per, of: { count: "mech", id: "limit", of } }) as const;

/** A hit that a word of the game's own follows is marked with it, and its text ends in a comma (`SAID`). */
export const move = (id: string, name: string, how: ActionDef["how"] | null, ...effect: Op[]): ActionDef => ({ id: actionId(id), name, effect: effect.map((op, i) => (op.op === "attack" && effect[i + 1]?.op === "mech" ? { ...op, flags: ["and"] } : op)), ...(how === null || how === undefined ? {} : { how }) });
/** One that does nothing says so in its name: with no effect it has no sign in a fight. */
export const idle = (id: string, name: string, does = "does nothing"): ActionDef => move(id, `${name}: ${does}`, null);
export const trait = (id: string, name: string, says: string): TraitDef => ({ id, name, says });

/**
 * How a hit and a newcomer are said here, each in place of core's words for it (the owner, 2026-12-25: every text is understood at first sight).
 * The last two are counts of limit.ts. index.ts gives them to the engine, so a sign, the wiki and the text read the same.
 */
const OURS: readonly (readonly [RegExp, string])[] = [
  [/^(\d+) damage twice$/, "2 hits of $1"], [/^(\d+) damage (\d+) times$/, "$2 hits of $1"],
  [/^(\d+) damage once for each /, "a hit of $1 for each "], [/^(\d+) damage, and again for each /, "a hit of $1, and another hit of $1 for each "],
  [/^damage equal to /, "1 damage for each "], [/plus 1 for each the /, "plus the "],
  [/^(\d+) (.+?) arrive(s?)\b/, "$1 more $2 come$3"], [/, up to (\d+) .*$/, ", up to $1"], [/^no (.+) arrive$/, "no more $1 can come now"],
  [/reset so far$/, "clock reset so far, counting the start of the fight"], [/name on his list$/, "card on his list"],
];
const ours = (said: string): string => OURS.reduce((s, [from, to]) => s.replace(from, to), said);
export const SAID: Pick<typeof coreOps, "attack" | "summon"> = {
  attack: { ...coreOps.attack, text: (op, tc) => `${ours(coreOps.attack.text(op, tc))}${op.flags?.includes("and") === true ? "," : ""}` },
  summon: { ...coreOps.summon, text: (op, tc) => ours(coreOps.summon.text(op, tc)) },
};
/** "14 damage" while all of it is still to be done, "8 more damage" once some of it is. */
export const still = (n: number, of: number): string => `${n}${n < of ? " more" : ""} damage`;
export const tokens = (n: number): string => `${n} ${n === 1 ? "token" : "tokens"}`;
/** What the hit of this move is, or adds for each thing it counts, on this run's difficulty: for a sign that names it. */
export function hitOf(es: Pick<EncSim, "game" | "run">, foe: string, move: string): { readonly base: number; readonly per: number } {
  const [op] = actionDef(enemyDef(es.game.content, enemyId(foe)).pattern, actionId(move), es.run.difficulty).effect, amount = op?.op === "attack" ? op.amount : 0;
  return typeof amount === "number" ? { base: amount, per: 0 } : "per" in amount && "base" in amount ? { base: amount.base, per: amount.per } : { base: 0, per: 0 };
}

type Role = "regular" | "elite" | "boss";
/** What Hard makes of a foe's health and of its hits, act by act; `plain`: of the hits of those in the one-story houses, where 41 of 80 first runs ended (2026-12-26). The first act is the same one on both, but for a little health: whoever loses there has seen nothing yet. */
const HARD: readonly { readonly health: number; readonly hits: number; readonly plain?: number }[] = [{ health: 1.15, hits: 1 }, { health: 1.15, hits: 1.15, plain: 1.05 }, { health: 1.15, hits: 1.15, plain: 1.05 }, { health: 1.2, hits: 1.15 }];
const hardOf = (act: ActNo) => HARD[act - 1]!;
/** What Regular leaves of its hits as they are written, act by act: 5 of 40 won there, for a way hardly gentler than Hard's and a last fight that ended 9 of 14 (2026-12-26, wanted are 25 to 45 of 100). */
const REGULAR = [1, 0.85, 0.85, 0.85] as const;
/** A hit so many times as hard, whatever it counts; anything else as it is. */
const hit = (times: number) => (op: Op): Op => {
  const more = (n: number): number => Math.round(n * times);
  if (op.op !== "attack") return op;
  const { amount } = op;
  return typeof amount === "number" ? { ...op, amount: more(amount) } : "per" in amount && "base" in amount ? { ...op, amount: { ...amount, base: more(amount.base), per: more(amount.per) } as typeof amount } : op;
};
/** One foe with numbers of its own on each difficulty: health and hits as the first has them on Regular, as the second has them on Hard. The moves are the same, in the same order. */
export const twoWays = (regular: EnemyDef, hard: EnemyDef): EnemyDef => ({ ...regular, hardBaseHp: hard.hardBaseHp!, pattern: { ...regular.pattern, actions: regular.pattern.actions.map((m, i) => { const { effect, hardEffect = effect } = hard.pattern.actions[i]!; return effect.some((op) => op.op === "attack") ? { ...m, hardEffect } : m; }) as never } });
/** A move as each difficulty has it in this act: its hits, whatever they count, and the rest of it as it is. */
function harder(m: ActionDef, act: ActNo, role: Role): ActionDef {
  const { hits, plain = hits } = hardOf(act), by = role === "regular" ? plain : hits, soft = REGULAR[act - 1]!;
  return (by === 1 && soft === 1) || !m.effect.some((op) => op.op === "attack") ? m : { ...m, effect: m.effect.map(hit(soft)) as unknown as ActionDef["effect"], hardEffect: m.effect.map(hit(by)) };
}
/** The two kinds of foe there are, for those who stand in these acts. */
export function foesOf(...acts: readonly ActNo[]) {
  /** One that goes through its moves in order, then round again. */
  const foe = (id: string, name: string, role: Role, hp: number, traits: readonly TraitDef[], ...moves: readonly [ActionDef, ...ActionDef[]]): EnemyDef => {
    const { health } = hardOf(acts[0]!), [first, ...rest] = moves.map((m) => harder(m, acts[0]!, role)) as [ActionDef, ...ActionDef[]];
    return { id: enemyId(id), name, acts, role, hp, hardBaseHp: Math.round(hp * health), triggers: [], ...(traits.length === 0 ? {} : { traits }), pattern: { actions: [first, ...rest], opener: [], then: { kind: "cycle", order: [first.id, ...rest.map((m) => m.id)] }, swaps: [] } };
  };
  /** One that goes by your clock: its three moves are for the full, the middle and the dry turn, wherever those fall. */
  const byTheClock = (id: string, name: string, role: Role, hp: number, traits: readonly TraitDef[], full: ActionDef, middle: ActionDef, dry: ActionDef): EnemyDef => ({ ...foe(id, name, role, hp, traits, full, middle, dry), mech: { limit: { clock: true } } });
  return { foe, byTheClock };
}

/** The same foe with a move that is not in its order: its own rule puts it in (its way's `move`). */
export const aside = (def: EnemyDef, ...more: readonly ActionDef[]): EnemyDef => ({ ...def, pattern: { ...def.pattern, actions: [...def.pattern.actions, ...more.map((m) => harder(m, def.acts[0]!, def.role as Role))] as never } });

/** The same foe with these moves of its own first, each once, before its order begins. */
export const first = (def: EnemyDef, ...moves: readonly string[]): EnemyDef => ({ ...def, pattern: { ...def.pattern, opener: moves.map(actionId) } });

/** A fight of an act: who stands in it, from left to right; `["cron", 80]`: with that much health in this room. In the first act that is so on Hard too. */
export const inAct = (act: ActNo) => (id: string, name: string, tier: CaseDef["tier"], ...foes: readonly (string | readonly [string, number])[]): CaseDef => ({
  id: caseId(id), name, act, tier, street: false,
  place: { plate: `bg/case/${id}`, mirror: false, ways: [] },
  enemies: foes.map((f) => ({ enemy: enemyId(typeof f === "string" ? f : f[0]), cast: null, ownStep: null, ...(typeof f === "string" ? {} : { hp: f[1], ...(act === 1 ? {} : { hardHp: Math.round(f[1] * hardOf(act).health) }) }) })),
  // The rest of a case is the first game's; a plain fight has none of it.
  opening: null, people: [], waves: [], scene: { name, pattern: null }, beats: [], optional: null, rival: null, onClose: [], followUps: [],
});

// ---- its way -------------------------------------------------------------------------------------------------------------

export const BY: EffectSource = { src: "module", id: "limit" };
export const YOU = { unit: "player" } as const;

export type Click = { readonly menu: (es: EncSim) => readonly string[]; readonly problem: (es: EncSim, payload: string) => string | null; readonly name: (es: EncSim, payload: string) => string; readonly apply: (es: EncSim, payload: string) => void };
export type Way = {
  /** A turn of his begins; `fresh`: the clock has just reset. */
  readonly turn?: (es: EncSim, fresh: boolean) => void;
  /** The turn's hand has been dealt; and the turn is over, with what is left of the hand still there. */
  readonly dealt?: (es: EncSim) => void;
  readonly ends?: (es: EncSim) => void;
  /** A card of his has done what it does. */
  readonly played?: (es: EncSim) => void;
  /** A hit of yours has landed on it, for so much of its health; what it keeps of this turn counts it already. */
  readonly hit?: (es: EncSim, foe: EnemyState, kept: Kept, lost: number) => void;
  readonly takes?: (es: EncSim, foe: EnemyState, amount: number, source: EffectSource | null) => number;
  /** What Faults take from it now. */
  readonly bleeds?: (es: EncSim, foe: EnemyState, n: number) => number;
  /** Its health is gone, whatever took it: it has it again, and this is what that was worth. It never falls. */
  readonly emptied?: (es: EncSim, foe: EnemyState) => void;
  /** Whether your hand gets at this one, whoever's rule it is. */
  readonly reach?: (es: EncSim, foe: EnemyState) => boolean;
  readonly move?: (es: EncSim, foe: EnemyState, its: string) => string;
  /** It has just been killed, and is off the board: `at` is the place it stood. `fell`: and so is everybody who died with it. */
  readonly beaten?: (es: EncSim, foe: EnemyState, at: number) => void;
  /** What `beaten` does is against you: it comes back, or takes something with it. Then Force Quit stops it. */
  readonly leaves?: true;
  readonly fell?: (es: EncSim, foe: EnemyState) => void;
  /** Everybody has had their turn, before any of them shows the next: each time, and when the reset comes with it. */
  readonly after?: (es: EncSim) => void;
  readonly reset?: (es: EncSim) => void;
  readonly traits?: (es: EncSim, foe: EnemyState) => readonly FoeTrait[];
  /** It does not stay by itself: with none of the others left it goes. */
  readonly follows?: true;
  /** What a click on it does, by the word its payload starts with. */
  readonly click?: Readonly<Record<string, Click>>;
};
/** What a word of a move says when nothing comes of it now; the page leaves it out. */
export const NOTHING = "nothing else";
/** Words of a foe's move that one act's foes alone have: what each does, what it says, and the number the fight decides. */
export type Word = { readonly does: (es: EncSim, n: number, by: EnemyUid) => void; readonly says: (n: number) => string; readonly now?: (es: EncSim, n: number, by: EnemyUid) => number };

export const here = (es: EncSim, ...ids: readonly string[]): readonly EnemyState[] => es.enc.enemies.filter((e) => ids.includes(e.enemy));
/** Cards he has played this turn. */
export const cardsPlayed = (es: EncSim): number => now(es).deeds.kinds.length;
export const keptOf = (es: EncSim, uid: EnemyUid): Kept => now(es).kept[uid] ?? {};
export const keep = (es: EncSim, uid: EnemyUid, k: Partial<Kept>): void => set(es, { kept: { ...now(es).kept, [uid]: { ...keptOf(es, uid), ...k } } });
/** Its own rule holds its move back, or lets it go again. One that hesitates for another reason goes on doing so. */
export function holdBack(es: EncSim, uid: EnemyUid, on: boolean): void {
  if (on && hesitate(es, uid)) keep(es, uid, { held: true });
  if (!on && keptOf(es, uid).held === true) { resume(es, uid); const { held: _, ...k } = keptOf(es, uid); set(es, { kept: { ...now(es).kept, [uid]: k } }); }
}
/** Those whose own rule holds them back, in a turn more that he takes before they act: his next card can still let them go. Regression (a player, 2026-12-27): with Double Shift the Printer that waited on a dear card did nothing at all. */
export const stillHeld = (es: EncSim): Fight["kept"] => Object.fromEntries(es.enc.enemies.flatMap((e) => (keptOf(es, e.uid).held === true ? [[e.uid, { held: true as const }]] : [])));
/** Its move for this of the three turns. */
export const byClock = (es: EncSim, e: Pick<EnemyState, "enemy">, turn: Turn): ActionId => { const { order } = enemyDef(es.game.content, e.enemy).pattern.then as { readonly order: readonly ActionId[] }; return order[TURNS.indexOf(turn)]!; };
export const goesByClock = (es: EncSim, e: Pick<EnemyState, "enemy">): boolean => (enemyDef(es.game.content, e.enemy).mech?.["limit"] as { readonly clock?: boolean } | undefined)?.clock === true;
/**
 * One comes in, at this place of the row; one that goes by the clock with its order begun where the clock stands. `acts`: it was there all along,
 * so it makes its move in this turn already. `hp`: all it has, where that is not its kind's.
 */
export function comesIn(es: EncSim, id: string, at: number, how: { readonly hp?: number; readonly acts?: true } = {}): void {
  const enemy = enemyId(id), his = es.enc.phase === "player" && how.acts === true, opensOn = goesByClock(es, { enemy }) ? byClock(es, { enemy }, his ? turnNow(now(es)) : turnNext(now(es))) : undefined;
  const uid = addEnemy(es, enemy, { origin: arrivalOrigin(es, enemy), cast: null, ownStep: null, from: null, at, ...how, ...(opensOn === undefined ? {} : { opensOn }) });
  if (his && opensOn !== undefined) showMove(es, uid, opensOn);
}
/** The room's rule picks its move each turn, and its page says no order. */
export const ruled = (def: EnemyDef): EnemyDef => ({ ...def, pattern: { ...def.pattern, ruled: true } });
