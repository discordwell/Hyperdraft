// Who wins Only Skating on Hard, on one page: three players over the same seeds, and each kind of deck forced.
//
// - **blind** takes a card at random at every reward and goes on along any path that pays for what it is by its own lights;
// - **habits** is the careful player with a strong person's habits whole (packages/sim/src/habits.ts `full`): nearly every hard
//   fight and gift, cards made better at most rests, card rewards passed, and a new foe met without knowing its rule;
//   **giftless** is that same player who walks past every gift of the dark gods, **chosen** the one who takes those that
//   suit her deck (the debt's own weighing, mechanics/debt/weigh.ts);
//   **bold** has three of them only (every gift, every hard fight, better cards at a rest above a third of her health);
// - **careful** is the best player there is (`playerFlags("reference")`), her cards priced in the deck they join;
// - **a kind** (`spin`, `grind`, `hands`, `flip`, `ride`, `groove`; content/deck-kinds.ts) is the careful player held to that
//   kind: she takes every card of her own until she has `KIND_FIRST`, and in a deck of one kind of trick she passes a card
//   of another. A plan (the long ride, the slam, the purse) bars none: it is made of tricks of every kind.
//
// What one part does to a run is any of these rows with the part named after it, over the same seeds: `careful+wood_chipper`
// finds it in the first parts she is offered, in place of one of them, and takes it (one that only a shop sells, in the
// first shop where she can pay for it); `careful-wood_chipper` never has it.
//
// A row on one of Wheels's boards (deals/) has its id after an @: `careful@hold-it`.
//
//   node games/only-skating/players/rows.ts --rows blind,habits,careful --runs 60 [--from 0] [--workers 4] --out rows.jsonl
//   node games/only-skating/players/rows.ts --read rows.jsonl [more.jsonl]
//
// A run is a line of the file as soon as it ends, and a run the file already holds is not played again, so a stopped job
// goes on where it was. The page says of each row: runs won, the act each lost run ended in, the fights that ended most of
// them with the health she brought, and what the won decks were.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Action, Game, GameState, LegalAction, LogEntry, Observation, RelicId } from "../../../packages/core/src/index.ts";
import { actionKey, compareRiskWrites, dealsOf, gameForRun, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import type { Bot, BotSpec, Decision, PublicModel } from "../../../packages/sim/src/index.ts";
import { makeBot, parseFlags, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { game } from "../content/index.ts";
import { BOSSES, FIGHTS, PART_KEYS, STARTER, part } from "../content/keys.ts";
import type { PartKey } from "../content/keys.ts";
import { PARTS } from "../content/parts.ts";
import { debtRunOf, lineRunOf } from "../mechanics/state.ts";
import { KINDS } from "../mechanics/types.ts";
import { playerFlags } from "./forks.ts";

/** The turn search as narrow as it can be and play as well: over the same fights of random decks it lost as much health as the reference's own width (0.6 less, give or take 0.4, in 49), in two fifths of the time. The steps are a bound for a turn of forty tricks, which no other turn comes near. */
const NARROW = ["--beam", "6", "--distinct", "1", "--samples", "1", "--max-steps", "4000"] as const;
/** A fight lost is worse than any that goes on. The search counts what is still to beat against a turn she lives through, and in a fight of three rooms that is more than the 1000 it takes for a loss (packages/sim `EVAL_WEIGHTS`): she then rode an empty line to her death with a full hand. */
const LIVES = ["--eval", "loss=-100000"] as const;
export const QUICK = [...NARROW, ...LIVES] as const;
/** The cards of her kind a forced player takes before she may pass one. */
export const KIND_FIRST = 6;

export const ROWS = ["blind", "habits", "giftless", "chosen", "bold", "careful", ...DECK_KINDS.map((k) => k.id)] as const;

/** One run: how it ended, and every fight of it with the health going in and coming out. */
export type Run = {
  readonly row: string;
  readonly seed: number;
  readonly won: boolean;
  readonly act: number;
  /** Each fight, the health she went in and came out with, her turns, and the gods' debts she owed as it began. */
  readonly fights: readonly (readonly [fight: string, hpIn: number, hpOut: number, turns: number, owed?: number])[];
  readonly deck: readonly string[];
  readonly parts: readonly string[];
  /** The deck and the parts each act after the first began with. */
  readonly began: readonly (readonly [act: number, deck: readonly string[], parts: readonly string[]])[];
  readonly gold: number;
  readonly secs: number;
  readonly maxHp?: number;
  /** The dark gods' offers she met, and each gift she took: the act she took it in, and the act its debt was paid in. */
  readonly offers?: number;
  readonly gifts?: readonly (readonly [id: string, took: number, paid: number | null])[];
  /** How many times over each fight's last landing could have won all of it, and the coin in her purse after it; the cards she fed the Wood Chipper. */
  readonly overs?: readonly (readonly [fight: string, over: number, coin: number])[];
  readonly fed?: readonly string[];
  /** Every card, part and gift as she came by it: how many fights she had been through and the act she was in (`pairs.ts` reads from it what a run held together, and when). */
  readonly got?: readonly (readonly [what: string, after: number, act: number])[];
};

/** A row's player, the board it is on (null for her own), and the part it is given (`gives`) or never has. */
type Arm = { readonly player: string; readonly board: string | null; readonly part: RelicId | null; readonly gives: boolean };
export function armOf(row: string): Arm {
  const m = /^([a-z]+)(?:@([a-z-]+))?(?:([+-])([a-z_]+))?$/.exec(row);
  if (m === null || !(ROWS as readonly string[]).includes(m[1]!) || (m[2] !== undefined && !BOARDS.includes(m[2])) || (m[4] !== undefined && !(PART_KEYS as readonly string[]).includes(m[4]))) throw new Error(`no row ${row}: ${ROWS.join(", ")}, or one of them with a part, as careful+wood_chipper or careful-wood_chipper, or on a board, as careful@${BOARDS[0]}`);
  return { player: m[1]!, board: m[2] ?? null, part: m[4] === undefined ? null : part(m[4] as PartKey), gives: m[3] === "+" };
}
const BOARDS = dealsOf(game).map((d) => d.id);
/** The game a row plays: on its board, or her own. */
const gameOf = (row: string): Game => {
  const { board } = armOf(row);
  return board === null ? game : gameForRun(game, { tuning: `deal-${board}` });
};

const kindCards = new Map(DECK_KINDS.map((k) => [k.id, new Set<string>(k.cards)]));
const anyKind = new Set<string>(DECK_KINDS.flatMap((k) => k.cards as readonly string[]));
/** The kinds of deck that are a kind of trick. */
const OF_TRICK: ReadonlySet<string> = new Set(KINDS);

/** The careful player held to one kind of deck: what she may take and buy is narrowed, and she chooses among it as ever. */
class KindBot implements Bot {
  readonly name: string;
  private readonly inner: Bot;
  private readonly own: ReadonlySet<string>;
  private readonly bars: boolean;
  constructor(inner: Bot, kind: string) {
    this.inner = inner;
    this.own = kindCards.get(kind)!;
    this.bars = OF_TRICK.has(kind);
    this.name = `${inner.name}, ${kind}`;
  }
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const card = ({ action: a }: LegalAction): string | null => (a.t === "takeCard" || a.t === "buyCard" ? (a.card as string) : null);
    const legal = obs.legal.filter((l) => {
      const c = card(l);
      return c === null || !this.bars || this.own.has(c) || !anyKind.has(c);
    });
    const hers = legal.filter((l) => l.action.t === "takeCard" && this.own.has(card(l)!));
    const early = obs.run.deck.filter((c) => this.own.has(c.card)).length < KIND_FIRST && hers.length > 0;
    return this.inner.decide({ ...obs, legal: early ? legal.filter((l) => l.action.t !== "skipCard" && (l.action.t !== "takeCard" || hers.includes(l))) : legal }, model);
  }
}

function specOf(row: string, search: readonly string[]): BotSpec {
  const extra = row === "blind" ? ["--draft", "random:1"] : row === "bold" ? ["--habits", "bold"] : row === "habits" ? ["--habits", "full"] : row === "giftless" ? ["--habits", "giftless"] : row === "chosen" ? ["--habits", "full-gift"] : [];
  return parseFlags(["--game", "only-skating", ...playerFlags("reference"), ...QUICK, ...search, ...extra]).spec;
}

/** A player who is never offered one part. */
class WithoutBot implements Bot {
  readonly name: string;
  private readonly inner: Bot;
  private readonly part: RelicId;
  constructor(inner: Bot, without: RelicId) {
    this.inner = inner;
    this.part = without;
    this.name = `${inner.name}, no ${without}`;
  }
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    return this.inner.decide({ ...obs, legal: obs.legal.filter(({ action: a }) => (a.t !== "takeRelic" && a.t !== "buyRelic") || a.relic !== this.part) }, model);
  }
}

/** The player who walks past the gods' gifts and no other: the harness's own walks past a boss's part too, now that one may be left. */
const partsTaken = (inner: Bot): Bot => ({
  name: inner.name,
  reset: () => inner.reset(),
  decide: (obs, model) => inner.decide({ ...obs, legal: obs.legal.filter((l) => l.action.t !== "leaveRelic") }, model),
});

/** `search`: her turn search narrowed further, for a job that asks more fights of her than it asks of each. */
export const playerOf = (row: string, search: readonly string[] = []): Bot => {
  const { player, part: named, gives } = armOf(row);
  const inner = makeBot(gameOf(row), specOf(player, search));
  const bot = kindCards.has(player) ? new KindBot(inner, player) : player === "giftless" ? partsTaken(inner) : inner;
  return named === null || gives ? bot : new WithoutBot(bot, named);
};

/** This state with a part in the place of the first of those before her, and the act that takes it: at the first parts she is offered, or, for one only a shop sells, in a shop where she can pay for it. Null anywhere else. */
function given(state: GameState, relic: RelicId): { readonly state: GameState; readonly takes: Action } | null {
  const s = structuredClone(state);
  if (PARTS[relic as string as PartKey].from === "shop") {
    const at = s.screen.screen === "fence" ? s.screen.stock.relics : [];
    const i = at.findIndex((x) => !x.sold && x.price <= s.run.gold);
    if (i < 0) return null;
    at[i] = { ...at[i]!, relic };
    return { state: s, takes: { t: "buyRelic", relic } };
  }
  const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
  if ((head?.choice !== "prizeRelic" && head?.choice !== "eliteRelic" && head?.choice !== "bossRelic") || head.options.length === 0) return null;
  (head.options as RelicId[]).splice(0, 1, relic);
  return { state: s, takes: { t: "takeRelic", relic } };
}

const keyOf = new Map(Object.keys(FIGHTS).map((k) => [k.replace(/-/g, "_"), k]));

/** A fight of more turns than this ends for nobody (Crawlers who call more as fast as three cards fell them, and no hit past her Block): the run is over there, not won. */
const ENDLESS = 100;

/** One step of a run as it was taken, for whoever counts more than the row keeps (`acts.ts`). */
export type Watch = (before: GameState, action: Action, after: GameState, events: readonly LogEntry[], seen: Observation) => void;

/** `from`: the run taken up where it stands there, not from its start; the row then has the fights after it alone. */
export function playRow(row: string, runSeed: number, bot: Bot = playerOf(row), from?: GameState, watch?: Watch): Run {
  const t0 = Date.now();
  const played = gameOf(row);
  let state: GameState = from ?? newRun(played, { seed: seed(runSeed), difficulty: "hard" });
  bot.reset();
  const fights: [string, number, number, number, number][] = [];
  let open: [string, number, number, number, number] | null = null;
  let won = false;
  const deckOf = (): string[] => Object.values(state.run.deck).filter((c) => c.lifetime === "run").map((c) => `${c.card}${c.tier > 0 ? "+" : ""}`);
  const began: [number, string[], string[]][] = [];
  const paid = new Map<number, number>();
  const overs: [string, number, number][] = [];
  const fed: string[] = [];
  const arm = armOf(row);
  let owes = arm.gives ? arm.part : null;
  const got: [string, number, number][] = [];
  const holds = (): string[] => [...Object.values(state.run.deck).filter((c) => c.lifetime === "run").map((c) => c.card as string), ...state.run.relics, ...(debtRunOf(state.run)?.blessings ?? []).map((b) => b.id)];
  const known = new Set(holds());
  for (let i = 0; i < 20_000; i++) {
    const s = state.screen;
    if (s.screen === "encounter" && open === null) open = [keyOf.get(s.enc.caseId as string) ?? (s.enc.caseId as string), state.run.hp, 0, 0, debtRunOf(state.run)?.owed.length ?? 0];
    if (s.screen === "over") {
      won = (s as { readonly result?: string }).result === "won";
      break;
    }
    const gift = owes === null ? null : given(state, owes);
    if (gift !== null) {
      state = gift.state;
      owes = null;
    }
    const seen = observe(played, state);
    const legal = legalAction(played, state, gift !== null ? actionKey(gift.takes) : bot.decide(seen, publicModel(played, state)).key);
    if (legal === null) throw new Error("the player chose what is not legal");
    const eaten = /^mech:line:feed:(\d+)$/.exec(legal.key as string);
    if (eaten !== null) fed.push(Object.entries(state.run.deck).find(([uid]) => uid === eaten[1])![1].card as string);
    if (legal.action.t === "endTurn" && open !== null && ++open[3] > ENDLESS) {
      fights.push(open);
      break;
    }
    const r = step(played, state, legal.action, { events: watch !== undefined });
    if (!r.ok) throw new Error("a legal action was rejected");
    watch?.(state, legal.action, r.state, r.events, seen);
    if (r.state.run.act > state.run.act) {
      state = r.state;
      began.push([state.run.act, deckOf(), [...state.run.relics]]);
    }
    state = r.state;
    for (const id of debtRunOf(state.run)?.letGo ?? []) if (!paid.has(id)) paid.set(id, state.run.act);
    if (state.screen.screen !== "encounter")
      for (const what of holds())
        if (!known.has(what)) {
          known.add(what);
          got.push([what, fights.length + (open === null ? 0 : 1), state.run.act]);
        }
    if (open !== null && state.screen.screen !== "encounter") {
      open[2] = Math.max(0, state.run.hp);
      const over = lineRunOf(state.run)?.over;
      if (over !== undefined && over !== null && state.run.hp > 0) overs.push([open[0], over, state.run.gold]);
      fights.push(open);
      open = null;
    }
  }
  const gods = debtRunOf(state.run);
  const gifts = (gods?.blessings ?? []).map((b): [string, number, number | null] => [b.id, b.act, b.debt === 0 ? b.act : (paid.get(b.debt) ?? null)]);
  return { row, seed: runSeed, won, act: state.run.act, fights, deck: deckOf(), parts: [...state.run.relics], began, gold: state.run.gold, secs: (Date.now() - t0) / 1000, maxHp: state.run.maxHp, offers: (gods?.offers ?? []).filter((o) => o.shown > 0).length, gifts, overs, ...(fed.length === 0 ? {} : { fed }), got };
}

// ---- the page ----------------------------------------------------------------------------------------------------------

const STARTS = new Set<string>(STARTER);
/** The kind most of the cards she took are of, and their share of all she took. */
export function kindOfDeck(deck: readonly string[]): readonly [name: string, share: number] {
  const took = deck.map((c) => c.replace("+", "")).filter((c) => !STARTS.has(c) && game.content.cards[c as keyof typeof game.content.cards]?.type !== "junk");
  const by = DECK_KINDS.filter((k) => k.id !== "groove").map((k) => [k.name, took.filter((c) => kindCards.get(k.id)!.has(c)).length / Math.max(1, took.length)] as const).sort((x, y) => y[1] - x[1]);
  return by[0]!;
}

const top = (xs: readonly string[], n: number): string => {
  const by = new Map<string, number>();
  for (const x of xs) by.set(x, (by.get(x) ?? 0) + 1);
  return [...by].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, c]) => `${k} ${c}`).join(", ");
};
const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);

/** Of the runs that came to each boss, how many went on from him: a run meets one of an act's. */
const bossesMet = (rs: readonly Run[]): string =>
  Object.keys(BOSSES).flatMap((k) => {
    const met = rs.filter((r) => r.fights.some((f) => f[0] === k));
    return met.length === 0 ? [] : [`${k} ${met.filter((r) => r.won || r.fights.at(-1)![0] !== k).length} of ${met.length}`];
  }).join(", ");

export function pageOf(runs: readonly Run[]): string {
  const lines: string[] = [];
  for (const row of [...new Set(runs.map((r) => r.row))]) {
    const rs = runs.filter((r) => r.row === row);
    const lost = rs.filter((r) => !r.won);
    const in_ = (a: number): number => lost.filter((r) => r.act === a).length;
    const last = lost.flatMap((r) => (r.fights.length === 0 ? [] : [r.fights.at(-1)!]));
    const at = new Map<string, number[]>();
    for (const f of last) at.set(f[0], [...(at.get(f[0]) ?? []), f[1]]);
    const tier = (t: string): number => last.filter((f) => FIGHTS[f[0]]?.tier === t).length;
    const ends = [...at].sort((a, b) => b[1].length - a[1].length).slice(0, 5).map(([k, hp]) => `${k} ${hp.length} (at ${mean(hp).toFixed(0)})`);
    lines.push(
      `${row.padEnd(8)} won ${rs.length - lost.length} of ${rs.length} (${Math.round((100 * (rs.length - lost.length)) / rs.length)}%)  lost in act 1: ${in_(1)}, 2: ${in_(2)}, 3: ${in_(3)}, 4: ${in_(4)}  at a boss ${tier("boss")}, hard ${tier("elite")}, plain ${tier("normal")}`,
      `         ends: ${ends.join(", ")}`,
      `         bosses beaten: ${bossesMet(rs)}`,
      `         won decks: ${top(rs.filter((r) => r.won).map((r) => kindOfDeck(r.deck)[0]), 5) || "none"}; all decks: ${top(rs.map((r) => kindOfDeck(r.deck)[0]), 5)}, ${Math.round(100 * mean(rs.map((r) => kindOfDeck(r.deck)[1])))}% of what she took; ${mean(rs.map((r) => r.deck.length)).toFixed(1)} cards, ${mean(rs.map((r) => r.parts.length)).toFixed(1)} parts, ${mean(rs.map((r) => r.gold)).toFixed(0)} coin left, ${mean(rs.map((r) => r.secs)).toFixed(0)} s a run`,
    );
    const met = rs.filter((r) => r.gifts !== undefined);
    if (met.some((r) => r.gifts!.length > 0)) {
      const all = met.flatMap((r) => r.gifts!);
      lines.push(`         gifts: ${mean(met.map((r) => r.gifts!.length)).toFixed(1)} a run at ${mean(met.map((r) => r.offers!)).toFixed(1)} offers, ${all.filter((g) => g[2] !== null).length} of ${all.length} paid; most health at the end ${mean(met.map((r) => r.maxHp!)).toFixed(0)}`);
    }
  }
  return lines.join("\n");
}

/** Every fight's mean toll over the runs that met it: health in, health taken, turns, and how often it ended the run. */
export function tollOf(runs: readonly Run[]): string {
  const by = new Map<string, [number, number, number, number, number]>();
  for (const r of runs)
    r.fights.forEach((f, i) => {
      const x = by.get(f[0]) ?? [0, 0, 0, 0, 0];
      const died = !r.won && i === r.fights.length - 1 ? 1 : 0;
      by.set(f[0], [x[0] + 1, x[1] + f[1], x[2] + f[1] - f[2], x[3] + f[3], x[4] + died]);
    });
  return Object.keys(FIGHTS)
    .filter((k) => by.has(k))
    .map((k) => {
      const [n, hp, took, turns, died] = by.get(k)!;
      return `  ${k.padEnd(20)} ${String(n).padStart(4)} met, in at ${(hp / n).toFixed(0).padStart(3)}, takes ${(took / n).toFixed(1).padStart(5)}, ${(turns / n).toFixed(1).padStart(4)} turns, ends ${died} (${Math.round((100 * died) / n)}%)`;
    })
    .join("\n");
}

export const readRuns = (files: readonly string[]): Run[] => files.flatMap((f) => (existsSync(f) ? readFileSync(f, "utf8").trim().split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as Run) : []));

if (!isMainThread && (workerData as { readonly rows?: true } | null)?.rows === true) {
  compareRiskWrites(false);
  const bots = new Map<string, Bot>();
  parentPort!.on("message", ({ row, runSeed }: { readonly row: string; readonly runSeed: number }) => {
    let bot = bots.get(row);
    if (bot === undefined) bots.set(row, (bot = playerOf(row)));
    parentPort!.postMessage(playRow(row, runSeed, bot));
  });
} else if (isMainThread && process.argv[1]?.endsWith("players/rows.ts") === true) {
  const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  if (process.argv.includes("--read")) {
    const runs = readRuns(process.argv.slice(process.argv.indexOf("--read") + 1).filter((a) => !a.startsWith("--")));
    console.log(pageOf(runs));
    if (process.argv.includes("--tolls")) console.log(tollOf(runs));
  } else {
    const out = arg("--out") ?? "rows.jsonl";
    const had = new Set(readRuns([out]).map((r) => `${r.row}:${r.seed}`));
    const rows = (arg("--rows") ?? "blind,habits,careful").split(",");
    for (const r of rows) armOf(r);
    const jobs = seedsOf("dev", Number(arg("--runs") ?? 60), Number(arg("--from") ?? 0)).flatMap((runSeed) => rows.map((row) => ({ row, runSeed }))).filter((j) => !had.has(`${j.row}:${j.runSeed}`));
    const threads = Math.min(Number(arg("--workers") ?? 4), jobs.length);
    await Promise.all(
      Array.from({ length: threads }, () => new Promise<void>((done, fail) => {
        const w = new Worker(new URL(import.meta.url), { workerData: { rows: true } });
        const next = (): void => {
          const j = jobs.shift();
          if (j === undefined) void w.terminate().then(() => done());
          else w.postMessage(j);
        };
        w.on("message", (r: Run) => {
          appendFileSync(out, `${JSON.stringify(r)}\n`);
          next();
        });
        w.on("error", fail);
        next();
      })),
    );
    console.log(pageOf(readRuns([out])));
  }
}
