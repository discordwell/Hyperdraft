// The pieces of work a thread can be given.

import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import type { Action, EncSim, Game } from "@yard/core";
import { compareRiskWrites, isOffered } from "@yard/core";
import { SKILLS, gameRefOf, loadGame, makeBot, manifestOf, mix, parseFlags, splitFlags } from "@yard/sim";
import { packUrl, pathIn } from "../../core/node/manifest.ts";
import { pilotsOf } from "@yard/run";
import type { Board, CoreBoard, Ran } from "./boards.ts";
import { LENT, into, run } from "./boards.ts";
import type { Bout } from "./bout.ts";
import { coreBout } from "./bout.ts";
import type { Behind, Walked } from "./door.ts";
import { doorBout, enter, packOf, walk } from "./door.ts";
import type { Care } from "./fighter.ts";
import type { Plan } from "./planner.ts";
import { Planner } from "./planner.ts";
import type { Taste } from "./tastes.ts";
import { Taster } from "./tastes.ts";
import { Fighter } from "./fighter.ts";
import type { Trial } from "./tried.ts";
import type { Lesson, Worth } from "./worth.ts";
import type { PostsJob, TrailsJob } from "./trick-work.ts";
import { doPosts, doTrails } from "./trick-work.ts";
import type { Trail, Tried } from "./turns.ts";
import type { Seen } from "./pools.ts";
import type { How, Walk } from "./walks.ts";
import { walkOf } from "./walks.ts";

/** Every card a run can be offered, once: what a game has laid aside (`Content.notOffered`) is not among them. */
export const offered = (game: Game): string[] => Object.values(game.content.cards).filter((c) => ["common", "uncommon", "rare"].includes(c.rarity) && isOffered(game, c.id)).map((c) => c.id);

/** The foes changed for a count: how hard they hit and how much they bear, against what is written, and whether they let the first turn pass. */
export type Bend = { readonly hits?: number; readonly health?: number; readonly late?: true };

/** A deck changed before the fight: cards put in and taken out, by id (with + for one made better). */
export type Change = { readonly add?: readonly string[]; readonly drop?: readonly string[]; readonly things?: readonly string[] };
/** `lost`: the health it took; `cost`: the same, and for a fight that was lost at least what a lost one is counted as. */
export type Fought = { readonly won: boolean; readonly health: number; readonly lost: number; readonly cost: number; readonly turns: number; readonly worth: number };

export type Work = {
  /** One board, `fights` times, each time with some cards more, some starters fewer and perhaps a thing more, by a roll (tried.ts); with `only`, none to two of those cards and nothing else. */
  tries: [{ readonly game: string; readonly worth: Worth; readonly care: Care; readonly board: Board; readonly at: number; readonly from: number; readonly fights: number; readonly only?: readonly string[] | undefined; /** Cards every deck is given first: the kind of deck a card is asked about. */ readonly beside?: readonly string[] | undefined }, { readonly trials: readonly Trial[]; readonly lessons: readonly Lesson[] }];
  runs: [{ readonly game: string; readonly worth: Worth; readonly care: Care; readonly seeds: readonly number[]; /** Go on whatever a fight costs (boards.ts). */ readonly on?: boolean; /** Who chooses between fights; absent, the sim's quick player. */ readonly by?: Plan | Taste }, readonly Ran[]];
  fights: [{ readonly game: string; readonly worth: Worth; readonly care: Care; readonly boards: readonly Board[]; readonly shuffles: readonly number[]; readonly learns: boolean; /** So many cards of the pool put into the deck, others each time: a player learns nothing of a card it never holds. */ readonly tries: number; readonly lent?: number; readonly bend?: Bend | undefined }, { readonly fought: readonly (Fought | null)[]; readonly lessons: readonly Lesson[]; readonly acts: number; readonly ms: number }];
  /** Decks before foes that hardly fall, and whole runs told turn by turn (tricks.ts). */
  posts: [PostsJob, readonly (Tried | null)[]];
  trails: [TrailsJob, readonly Trail[]];
  /** Whole runs, for what they show (pools.ts). */
  seen: [{ readonly game: string; readonly seeds: readonly number[]; readonly how: How }, readonly Seen[]];
};
export type WorkOf = { [K in keyof Work]: { readonly kind: K; readonly input: Work[K][0] } }[keyof Work];

/** A game as the counts see it, whichever rules it stands on. */
export type World<F = unknown, A = unknown> = {
  readonly bout: Bout<F, A>;
  /** Every card a run can be offered. */
  readonly pool: readonly string[];
  /** What a lost fight is counted as, in health. */
  readonly dear: number;
  /** Every artifact a run can be given. */
  readonly things: readonly string[];
  /** The fight a board begins, on another shuffle, its deck changed or not. Null where the way leads into no fight. */
  open(b: Board, shuffle: number, change?: Change, lent?: number, bend?: Bend): F | null;
  run(k: number, player: Fighter<F, A>, by: Plan | Taste | undefined, on: boolean): Ran;
};
const bent = new Map<string, Game>();
/** The game with every foe's hits so much harder: the number of each attack is changed where the foe's moves are written. */
function harder(game: Game, by: number): Game {
  let to = bent.get(`${game.content.name}/${by}`);
  if (to === undefined) {
    const turn = (v: unknown): unknown => {
      if (Array.isArray(v)) return v.map(turn);
      if (typeof v !== "object" || v === null) return v;
      const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, turn(x)])) as Record<string, unknown>;
      if (o["op"] !== "attack") return o;
      const { amount } = o;
      const more = (n: number): number => Math.max(1, Math.round(n * by));
      return { ...o, amount: typeof amount === "number" ? more(amount) : { ...(amount as object), base: more((amount as { readonly base: number }).base), per: (amount as { readonly per: number }).per * by } };
    };
    to = { ...game, content: { ...game.content, enemies: turn(game.content.enemies) as Game["content"]["enemies"] } };
    bent.set(`${game.content.name}/${by}`, to);
  }
  return to;
}

async function world(id: string): Promise<World> {
  const m = manifestOf(id);
  if (m.rules === "own") {
    const walked = packOf(((await import(packUrl(m))) as Readonly<Record<string, unknown>>)[m.pack.export]);
    if (walked === null) throw new Error(`${id}: its pack is not { content: a Book, rules: runOf(book) }`);
    const { content: book, rules: run } = walked;
    const file = pathIn(m, `yard/games/${id}/players/run.ts`);
    const own = existsSync(file) ? ((await import(pathToFileURL(file).href)) as { readonly pilots?: Walked["pilots"] }).pilots : undefined;
    const pilots = { ...pilotsOf(book, run), ...own } as unknown as Walked["pilots"];
    const bout = doorBout(book.door as never);
    const own_: World<Behind, string> = {
      bout,
      pool: Object.entries(book.cards).flatMap(([c, x]) => (["common", "uncommon", "rare"].includes(x.rarity) ? [c] : [])),
      dear: 1.5 * book.numbers.health,
      things: [],
      open: (b, shuffle, change) => enter({ run }, b, shuffle, change),
      run: (k, player, by) => walk({ book, run, pilots }, k, player, pilots["knows"]!(k), by),
    };
    return own_ as unknown as World;
  }
  compareRiskWrites(false);
  const game = await loadGame(gameRefOf(m));
  const road = makeBot(game, parseFlags(splitFlags(SKILLS.greedy.flags)).spec);
  const core: World<EncSim, Action> = {
    bout: coreBout,
    pool: offered(game),
    dear: LENT,
    things: Object.values(game.content.relics).filter((r) => ["common", "uncommon", "rare"].includes(r.rarity) && isOffered(game, r.id)).map((r) => r.id),
    open(b, shuffle, change, lent = 0, bend) {
      const f = into(bend?.hits === undefined ? game : harder(game, bend.hits), b as CoreBoard, shuffle, change);
      if (f === null) return f;
      f.run.hp += lent;
      f.run.maxHp += lent;
      for (const e of f.enc.enemies) {
        if (bend?.health !== undefined) e.hp = e.maxHp = Math.max(1, Math.round(e.maxHp * bend.health));
        if (bend?.late === true && e.intent !== null) e.intent = { ...e.intent, hesitate: true };
      }
      return f;
    },
    run: (k, player, by, on) => run(game, k, player, by === undefined ? road : typeof by === "string" ? new Taster(by, road) : new Planner(game, by, road), { on }),
  };
  return core as unknown as World;
}
const walks = new Map<string, Promise<Walk>>();
const loaded = new Map<string, Promise<World>>();
export function load(id: string): Promise<World> {
  let at = loaded.get(id);
  if (at === undefined) loaded.set(id, (at = world(id)));
  return at;
}
/** One board, one shuffle, one player: the whole of what a count is made of. Null where the way leads into no fight. */
export function fight(at: World, b: Board, shuffle: number, worth: Worth, care: Care, { lessons, strays = false, change, lent = 0, bend }: { readonly lessons?: Lesson[] | undefined; readonly strays?: boolean; readonly change?: Change | undefined; readonly lent?: number; readonly bend?: Bend | undefined } = {}): { readonly fought: Fought; readonly acts: number } | null {
  const f = at.open(b, shuffle, change, lent, bend);
  if (f === null) return null;
  const player = new Fighter(at.bout, worth, care);
  const from = at.bout.health(f);
  const r = player.play(f, b.act, shuffle, lessons, strays);
  const won = r.over === "won";
  const lost = from - (won ? r.health : 0);
  return { fought: { won, health: won ? r.health : 0, lost, cost: won ? lost : Math.max(lost, at.dear), turns: r.turns, worth: r.worth }, acts: player.acts };
}

/** `n` cards of the pool by a roll of their own, a third of them made better. */
const some = (pool: readonly string[], n: number, roll: number): string[] => Array.from({ length: n }, (_, i) => `${pool[mix(roll, i) % pool.length]}${mix(roll, i, 7) % 3 === 0 ? "+" : ""}`);

export async function doWork(w: WorkOf): Promise<Work[keyof Work][1]> {
  if (w.kind === "posts") return doPosts(w.input);
  if (w.kind === "trails") return doTrails(w.input);
  if (w.kind === "seen") {
    const { game, seeds, how } = w.input, key = `${game}/${how.difficulty}/${how.fought}`;
    let walk = walks.get(key);
    if (walk === undefined) walks.set(key, (walk = walkOf(game, how)));
    const { run } = await walk;
    return seeds.map(run);
  }
  const at = await load(w.input.game);
  switch (w.kind) {
    case "runs":
      return w.input.seeds.map((k) => at.run(k, new Fighter(at.bout, w.input.worth, w.input.care), w.input.by, w.input.on ?? false));
    case "tries": {
      const { board, worth, care, from, fights, only, beside = [] } = w.input;
      const lessons: Lesson[] = [];
      const trials = Array.from({ length: fights }, (_, i): Trial => {
        const roll = (k: number): number => mix(from + i, board.run, board.day, board.act, k);
        const pool = only ?? at.pool;
        const add = Array.from({ length: roll(1) % (only === undefined ? 5 : 3) }, (_, k) => `${pool[roll(10 + k) % pool.length]}${only === undefined && roll(20 + k) % 3 === 0 ? "+" : ""}`);
        const starters = board.deck.filter((c) => !at.pool.includes(c.replace(/[+]$/, "")));
        const drop = only !== undefined || starters.length < 3 ? [] : Array.from({ length: roll(2) % 3 }, (_, k) => k).flatMap((k) => { const left = starters.length - k; return [starters.splice(roll(30 + k) % left, 1)[0]!]; });
        const things = only === undefined && at.things.length > 0 && roll(3) % 2 === 0 ? [at.things[roll(4) % at.things.length]!].filter((x) => !board.things?.includes(x)) : [];
        const r = fight(at, board, from + i, worth, care, { change: { add: [...beside, ...add], drop, things }, lent: LENT, lessons, strays: only === undefined })?.fought;
        const n = new Map<string, number>();
        for (const c of add) n.set(c, (n.get(c) ?? 0) + 1);
        for (const c of drop) n.set(c, (n.get(c) ?? 0) - 1);
        for (const c of things) n.set(`*${c}`, 1);
        return { board: w.input.at, changed: [...n], cost: r?.cost ?? 0 };
      });
      return { trials, lessons };
    }
    case "fights": {
      const { boards, shuffles, worth, care, learns, tries, lent = 0, bend } = w.input;
      const t = performance.now();
      const lessons: Lesson[] = [];
      let acts = 0;
      const fought = boards.flatMap((b) => shuffles.map((k) => {
        const r = fight(at, b, k, worth, care, { lessons: learns ? lessons : undefined, change: { add: some(at.pool, tries, mix(k, b.run, b.day)) }, lent, bend });
        acts += r?.acts ?? 0;
        return r?.fought ?? null;
      }));
      return { fought, lessons, acts, ms: performance.now() - t };
    }
  }
}
