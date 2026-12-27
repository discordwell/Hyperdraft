// The moments of a run, each by a name a person would say: "act 3 the board", "act 2 fight boss The Hangman turn 2". A run
// is played there by the rules, by a test player (heads.ts `quick`), so what a page is opened on is a state a person can
// come to, with the deck and the health such a run has: act 3 is seen in a game's first hour, and not after two of play.
//
//   node loops/moments.ts <game> <file> <words> [<words>]...    the first of these a run comes to, written to a file that
//   `pnpm yard look "run <file>"` opens: the walk goes on while a page is still being built. Exits 1 where none comes to any

import { readFileSync, writeFileSync } from "node:fs";
import type { Manifest } from "../packages/core/node/manifest.ts";
import { packUrl, readManifest } from "../packages/core/node/manifest.ts";
import type { CaseId, Game, GameState, RunState } from "../packages/core/src/index.ts";
import { caseDef } from "../packages/core/src/index.ts";
import { drawnBossesOf } from "../packages/core/src/run/deal.ts";
import { loadShellClient } from "../packages/shell/node/load.ts";
import type { ActionKey } from "../packages/shell/src/engine.ts";
import { rand } from "../packages/sim/src/index.ts";
import type { Heads } from "./heads.ts";
import { coreIn, headsOf } from "./heads.ts";
import type { E, Pick, S } from "./own-player.ts";
import { anyPick, endOf, legalOf } from "./own-player.ts";

export type Moment = { readonly n: number; readonly name: string; readonly state: S; /** Actions taken before it. */ readonly after: number };
export type Walked = { readonly seed: number; readonly moments: readonly Moment[]; readonly end: "won" | "lost" | "cut"; /** Whether the hero was healed on the way, as no run is. */ readonly healed: boolean };

const CAP = 6_000;

/** What a state of a game with rules of its own says of where it stands (`place`, `asks`: packages/run/src/types.ts). */
type Own = { readonly act?: number; readonly place?: { readonly at?: string; readonly rank?: string; readonly group?: string; readonly kind?: string; readonly fight?: { readonly turn?: number } }; readonly asks?: readonly { readonly ask?: string }[] };

/** A state's name; two states in a row with one name are one moment. */
export function nameOf(e: E, s: S, content: unknown): string {
  const at = coreIn(e, s);
  if (at !== null) {
    const { run, screen } = at as GameState;
    if (screen.screen !== "encounter") return [`act ${run.act}`, screen.screen === "board" ? "map" : screen.screen === "fence" ? "shop" : screen.screen === "study" ? "rest" : screen.screen, screen.screen === "reward" ? (screen.queue[0]?.choice ?? "") : ""].filter(Boolean).join(" ");
    const c = caseDef(content as Parameters<typeof caseDef>[0], screen.enc.caseId);
    return `act ${run.act} fight ${c.tier} ${c.name} turn ${screen.enc.turn}`;
  }
  // Ponderous keeps its place as a word and counts its acts from nought.
  const word = s as { readonly act?: number; readonly place?: unknown; readonly fight?: { readonly turn?: number } | null };
  if (typeof word.place === "string") return [`act ${(word.act ?? 0) + 1}`, word.place, word.place === "fight" && word.fight?.turn !== undefined ? `turn ${word.fight.turn}` : ""].filter((x) => x !== "").join(" ");
  const o = s as Own;
  const place = o.place ?? {};
  const asks = o.asks?.[0]?.ask;
  return [`act ${o.act ?? 1}`, place.at ?? "a page", place.rank, place.group, asks === undefined && place.fight?.turn !== undefined ? `turn ${place.fight.turn}` : "", asks === undefined ? "" : `asks ${asks}`].filter((x) => x !== undefined && x !== "").join(" ");
}

/** What a person asks for: `act 3 boss`, `last fight`, `shop`, `12`. Each word stands in the name; `act` and `turn` go with their number. */
function momentNamed(all: readonly Moment[], words: string): Moment | null {
  if (/^\d+$/.test(words.trim())) return all.find((m) => m.n === Number(words)) ?? null;
  const want = words.toLowerCase().match(/(?:act|turn)\s+\d+|[^\s]+/g) ?? [];
  const last = want[0] === "last";
  const asked = (last ? want.slice(1) : want).map((w) => w.replace(/\s+/g, " "));
  const has = all.filter((m) => asked.every((w) => ` ${m.name.toLowerCase()} `.includes(/\d$/.test(w) ? ` ${w} ` : w)));
  return (last ? has.at(-1) : has[0]) ?? null;
}

/** A state whose run is another, in core's state inside the client's own; a game with rules of its own keeps it. */
function withRun(e: E, s: S, other: (run: RunState) => RunState): S {
  const at = coreIn(e, s);
  if (at === null) return s;
  const now = { ...at, run: other(at.run) };
  if (at === (s as unknown)) return now as unknown as S;
  const key = Object.entries(s as object).find(([, v]) => v === at)?.[0];
  return key === undefined ? s : ({ ...(s as object), [key]: now } as S);
}
/** The hero's health put back. */
const healed = (e: E, s: S): S => withRun(e, s, (run) => ({ ...run, hp: run.maxHp }));

/** A state of a run as it is played, with its name; the last one of a run that ended says how. */
export type Step = { readonly name: string; readonly state: S; /** Actions taken before it. */ readonly after: number; /** Their keys: the run's own list, which grows as it goes on. */ readonly did: readonly ActionKey[]; readonly end: "won" | "lost" | null };
/** `chance`: it takes whatever is offered between fights, and one act in three of a fight, by chance: so it comes to cards and things that the quick player never takes. */
type WalkOf = { readonly heal?: boolean; readonly chance?: boolean; readonly variant?: string };

/** One run, every state of it in turn. It stops short where its player has nothing to do, or goes on for ever. */
export function* walkSteps(e: E, heads: Heads, content: unknown, seed: number, o: WalkOf = {}): Generator<Step, void> {
  const quick = heads.quick(seed), any = anyPick(e, seed), chance = rand(seed);
  const pick = (s: S): readonly ActionKey[] => {
    if (o.chance !== true) return quick(s);
    const fights = coreIn(e, s)?.screen.screen === "encounter";
    if (!fights || chance.below(3) === 0) return any(s);
    const keys = quick(s);
    // Chance can open a step of the page's own, which the quick player does not know: nothing else is taken until it is through.
    // Regression (Pelagic's cards to spend, 2026-12-26).
    return keys[0] !== undefined && !e.step(s, keys[0]).ok ? any(s) : keys;
  };
  const fit = (s: S): S => (o.heal === true ? healed(e, s) : s);
  yield* playOn(e, content, e.newRun({ seed, difficulty: "regular", variant: o.variant ?? null }, e.profiles.fresh), pick, fit);
}

/** Every state from `s` on as `pick` plays it, in turn; `fit`: what is done to one before it is gone on from. */
function* playOn(e: E, content: unknown, from: S, pick: Pick, fit = (s: S): S => s): Generator<Step, void> {
  const did: ActionKey[] = [];
  let s = fit(from);
  for (let n = 0; n < CAP; ) {
    const name = nameOf(e, s, content);
    yield { name, state: s, after: n, did, end: null };
    const keys = pick(s);
    if (keys.length === 0) return;
    for (const key of keys) {
      const r = e.step(s, key);
      if (!r.ok) throw new Error(`${name}: ${key} is refused: ${r.reason}`);
      n++;
      did.push(key);
      const end = e.ended(r.log);
      if (end !== null) return void (yield { name: `act ${/^act (\d+)/.exec(name)?.[1] ?? "?"} the end, ${end}`, state: r.state, after: n, did, end });
      s = r.state;
    }
    s = fit(s);
  }
}

function within(ms: number, steps: Iterable<Step>): readonly Step[] {
  const until = performance.now() + ms, all: Step[] = [];
  for (const x of steps) if (all.push(x), performance.now() > until) break;
  return all;
}

/** One run, every moment of it. */
export function walkMoments(e: E, heads: Heads, content: unknown, seed: number, o: WalkOf & { readonly until?: number } = {}): Walked {
  const moments: Moment[] = [];
  let was = "";
  let end: Walked["end"] = "cut";
  for (const x of walkSteps(e, heads, content, seed, o)) {
    if (x.name === was) continue;
    moments.push({ n: moments.length + 1, name: x.name, state: x.state, after: x.after });
    was = x.name;
    if (x.end !== null) end = x.end;
    else if (o.until !== undefined && performance.now() > o.until) break;
  }
  return { seed, moments, end, healed: o.heal === true };
}

/** The most a person waits for a moment to be found by honest play, and then by a hero healed on the way. */
const HONEST_MS = 20_000;
const HEALED_MS = 60_000;

export class Runs {
  readonly walked: Walked[] = [];
  private readonly e: E;
  private readonly heads: Heads;
  private readonly content: unknown;
  constructor(e: E, heads: Heads, content: unknown) {
    this.e = e;
    this.heads = heads;
    this.content = content;
  }
  /** The run of `seed`, played once. */
  run(seed: number): Walked {
    const had = this.walked.find((w) => w.seed === seed && !w.healed);
    if (had !== undefined) return had;
    const w = walkMoments(this.e, this.heads, this.content, seed);
    this.walked.push(w);
    return w;
  }

  /** Every state of the run of `seed`, its hero healed on the way; cut short after `ms`. */
  healed(seed: number, ms: number): readonly Step[] {
    return within(ms, walkSteps(this.e, this.heads, this.content, seed, { heal: true }));
  }
  /**
   * The run of `seed` from this step of it on, against each who may end its act: played by the quick player, and by the strongest
   * for whom the quick one cannot beat. Core's deal alone says who may (run/deal.ts), so a game with rules of its own gives none.
   */
  against(from: Step, seed: number): readonly (readonly Iterable<Step>[])[] {
    const { e, content, heads } = this, run = coreIn(e, from.state)?.run;
    const act = (content as Game["content"]).acts?.find((a) => a.act === run?.act);
    if (run === undefined || act === undefined) return [];
    const dealt = (boss: CaseId): S => withRun(e, from.state, (r) => ({ ...r, deal: { last: [], ...r.deal, places: { ...r.deal?.places, [act.act]: { ...r.deal?.places[act.act], boss } } } }));
    return drawnBossesOf(act).map((b) => [heads.quick, heads.knows.make].map((make) => playOn(e, content, dealt(b.fallback), make(seed), (s) => healed(e, s))));
  }
  /** What comes of a fight whose hero only lets the turns go by. */
  idle(from: Step, ms: number): readonly Step[] {
    return within(ms, playOn(this.e, this.content, from.state, (s) => [endOf(this.e, s) ?? legalOf(this.e, s)[0]].filter((k) => k !== undefined)));
  }

  /** The first run that comes to such a moment, from seed 1 on; where none does in time, one whose hero is healed on the way. */
  find(words: string): { readonly walked: Walked; readonly moment: Moment } | { readonly none: string } {
    const looked = (w: Walked) => {
      const moment = momentNamed(w.moments, words);
      return moment === null ? null : { walked: w, moment };
    };
    for (const w of this.walked) {
      const got = looked(w);
      if (got !== null) return got;
    }
    for (const [heal, ms] of [[false, HONEST_MS], [true, HEALED_MS]] as const) {
      const until = performance.now() + ms;
      for (let seed = 1; performance.now() < until; seed++) {
        if (this.walked.some((w) => w.seed === seed && w.healed === heal)) continue;
        const w = walkMoments(this.e, this.heads, this.content, seed, { heal, until });
        if (w.end !== "cut") this.walked.push(w);
        const got = looked(w);
        if (got !== null) return got;
        // A run that was won has been through every act there is.
        const act = /(?:^|\s)act\s+\d+(?:\s|$)/i.exec(words)?.[0];
        if (w.end === "won" && act !== undefined && momentNamed(w.moments, act) === null) return { none: `the game has no${act.toLowerCase().trimEnd().replace(/^\s*/, " ")}: the run of seed ${seed} was won without one` };
      }
    }
    const far = this.walked.flatMap((w) => w.moments.slice(-1)).map((x) => x.name).sort().at(-1);
    return { none: `no run came to "${words}" in ${(HONEST_MS + HEALED_MS) / 1000} s of play; the furthest ended at: ${far ?? "nothing"}. Ask again and it plays on` };
  }
}

/** The runs of a game, played through its client's engine: a state of theirs is one its page takes. */
export async function runsOf(m: Manifest): Promise<Runs> {
  const e = (await loadShellClient(m)).engine as unknown as E;
  const pack = ((await import(packUrl(m))) as Readonly<Record<string, { readonly content?: unknown }>>)[m.pack.export];
  return new Runs(e, await headsOf(m, e), pack?.content);
}

/** A moment with the run it is of, as a file holds it. */
export type Found = { readonly walked: Walked; readonly moment: Moment };
export const readFound = (file: string): Found => JSON.parse(readFileSync(file, "utf8")) as Found;

if (import.meta.main) {
  const [game, file, ...asked] = process.argv.slice(2);
  if (game === undefined || file === undefined || asked.length === 0) throw new Error("usage: node loops/moments.ts <game> <file> <words> [<words>]...");
  const runs = await runsOf(readManifest(game));
  process.exitCode = 1;
  for (const words of asked) {
    const got = runs.find(words);
    if ("none" in got) {
      console.log(got.none);
      continue;
    }
    // The run's other moments stay behind: each holds a whole state.
    writeFileSync(file, JSON.stringify({ walked: { ...got.walked, moments: [got.moment] }, moment: got.moment } satisfies Found));
    console.log(got.moment.name);
    process.exitCode = 0;
    break;
  }
}
