// Plays a game's runs and tells which of its written lines and pictures each one showed: whole runs by the players there
// are, on the game's own engine, every page between the fights drawn in Node (packages/shell/node/drawn.tsx). Several
// threads share the runs, and none begins one past the time there is, so an answer always comes.

import { join } from "node:path";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { packUrl } from "../../packages/core/node/manifest.ts";
import type { Drawer, DrawnRun, Run } from "../../packages/shell/node/drawn-types.ts";
import { BETWEEN } from "../../packages/shell/node/drawn-types.ts";
import type { E, S } from "../../loops/own-player.ts";
import { anyPick } from "../../loops/own-player.ts";
import { headsOf } from "../../loops/heads.ts";
import type { Game, GameState } from "../../packages/core/src/index.ts";
import { caseDef, gameForRun, legalActions } from "../../packages/core/src/index.ts";
import { greedyPolicy, rand } from "../../packages/sim/src/index.ts";
import { pictureThing } from "./pictures.ts";
import { finder, picturesFrom, saidIn } from "./seen.ts";
import type { Written } from "./unused.ts";
import { thingsOf } from "./written.ts";

/**
 * Who plays. `whole`: a run that goes its whole way. `fights`: one whose fights are drawn turn by turn too. `plain`: a run
 * nobody helps, which is lost as runs are. `any`: whatever is offered.
 */
export type Who = "whole" | "fights" | "plain" | "any";
export type Job = { readonly who: Who; readonly seed: number; readonly difficulty: "regular" | "hard"; readonly fresh: boolean };
/** What one run showed: each line by its place in the list, and how many times it came, 0 where only a fight drawn aside said it; the pictures its pages held, and those the rules only named to a page. */
export type Shown = Job & Omit<DrawnRun, "end"> & { readonly end: DrawnRun["end"] | "stopped"; readonly why: string | null; readonly lines: readonly (readonly [line: number, times: number])[]; readonly pictures: readonly string[]; readonly named: readonly string[] };

export type Played = {
  readonly runs: readonly Shown[];
  /** What stands there whoever plays: on the title, in the introduction, in the drawers. */
  readonly standing: ReadonlySet<number>;
  readonly standingPictures: ReadonlySet<string>;
  /** The lines too short to look for. */
  readonly tooShort: ReadonlySet<number>;
  /** The functions of the game that ran here (marked.ts `siteOf`). */
  readonly ran: ReadonlySet<string>;
  /** The things a run came to, by their ids, whatever was said of them: a foe, a card, a person the rules told a page of. */
  readonly came: ReadonlySet<string>;
  /** The kinds of page that do not draw in Node, and why. */
  readonly undrawn: ReadonlyMap<string, string>;
  /** Who played, in words, and how long it took. */
  readonly by: string;
  readonly seconds: number;
};

type Given = { readonly met: true; readonly manifest: Manifest; readonly texts: readonly string[]; readonly pictures: readonly string[]; readonly things: readonly string[]; readonly runs: number; readonly shared: SharedArrayBuffer; readonly until: number };
type Told = { readonly run: Shown } | { readonly done: { readonly standing: readonly number[]; readonly pictures: readonly string[]; readonly tooShort: readonly number[]; readonly ran: readonly string[]; readonly came: readonly string[]; readonly undrawn: readonly (readonly [string, string])[]; readonly by: string } };

/** One run in so many is somebody's first: a game may open otherwise for a newcomer, and offer more to who has won. */
const NEWCOMER = 10;
/** A run longer than this is going round in circles. */
const CAP = 6_000;
/** Room for a mark of each fight that has been looked through, behind the count of the runs begun. */
const FIGHTS = 8192;
/** The turns after which a whole run on core keeps one foe only: a game whose foes do not die at no health would go on for long. */
const LONG = 4;
const DRAWN = join(import.meta.dirname, "../../packages/shell/node/drawn.tsx");

type Player = Players & { readonly said: string };
type Players = { readonly jobs: readonly Who[]; readonly play: (who: Who, seed: number) => Pick<Run, "next" | "alone"> };

/**
 * A game on core has no player that wins as a person does, and its fights are dear to play. So most of its runs go their
 * whole way on foes at their last health and a hero who is guarded and healed at each action: they tell of all that stands
 * between the fights, and of each fight as it begins and ends. The `first` of them to come to a fight is drawn through
 * its first turns too, for what is said there. Every tenth goes through whole fights, healed, and every tenth is played
 * with no help and is lost where it is lost.
 */
export function corePlayer(e: E, pack: Game, first: (fight: string) => boolean): Player {
  const bridge = e.pack;
  const inner = (s: S): GameState => (bridge === undefined ? s : bridge.state(s)) as GameState;
  const outer = (s: GameState): S => (bridge?.enter === undefined ? s : bridge.enter(s));
  const boss = (s: GameState): boolean => s.screen.screen === "encounter" && caseDef(gameForRun(pack, s.run).content, s.screen.enc.caseId).tier === "boss";
  const armed = (s: GameState, who: Who, looks: boolean): GameState => {
    if (who === "plain") return s;
    const run = { ...s.run, hp: s.run.maxHp };
    if (who === "fights" || s.screen.screen !== "encounter") return { ...s, run };
    const { enc } = s.screen;
    // A boss has something to say as it comes down, and any foe may have a line a turn: such turns are fought at its own health.
    if (enc.turn <= (looks ? LONG : boss(s) ? 1 : 0)) return { ...s, run, screen: { ...s.screen, enc: { ...enc, player: { ...enc.player, block: 999 } } } };
    return { ...s, run, screen: { ...s.screen, enc: { ...enc, player: { ...enc.player, block: 999 }, enemies: (enc.turn > LONG ? enc.enemies.slice(0, 1) : enc.enemies).map((f) => ({ ...f, hp: Math.min(f.hp, 1) })) } } };
  };
  return {
    said: "eight in ten past foes at one health, one in ten through whole fights with the hero healed at each action, one in ten with no help; any choice is taken between fights",
    jobs: ["whole", "whole", "whole", "fights", "whole", "whole", "whole", "whole", "plain", "whole"],
    play(who, seed) {
      /** The fight this run stands in, and whether it looks through it turn by turn, for no run has yet. */
      let at: { readonly fight: string; readonly looks: boolean } | null = null;
      const looks = (s: GameState): boolean => {
        if (s.screen.screen !== "encounter") return false;
        const fight = s.screen.enc.caseId as string;
        if (at?.fight !== fight) at = { fight, looks: first(fight) };
        return at.looks;
      };
      const r = rand(seed);
      const any = anyPick(e, seed);
      const fights = (s: S): boolean => inner(s).screen.screen === "encounter";
      return {
        next(s) {
          if (!fights(s)) {
            at = null;
            return any(s);
          }
          const p = inner(s);
          const g = gameForRun(pack, p.run);
          const { key } = greedyPolicy(r, legalActions(g, p), p, g);
          return bridge === undefined ? [key] : bridge.route(s, [key]);
        },
        alone: {
          fight: fights,
          shown: (s) => who !== "plain" && boss(inner(s)),
          arm: (s) => outer(armed(inner(s), who, who === "whole" && looks(inner(s)))),
          turns: (s) => who !== "whole" || looks(inner(s)),
          aside: who === "whole",
        },
      };
    },
  };
}

/** The players of a game with rules of its own: the one that knows it (loops/heads.ts), and one that takes whatever is offered. */
async function ownPlayer(m: Manifest, e: E): Promise<Player> {
  const { knows } = await headsOf(m, e);
  return { said: `two in three by ${knows.said}, one in three by a player that takes whatever is offered`, jobs: ["whole", "whole", "any"], play: (who, seed) => ({ next: who === "any" ? anyPick(e, seed) : knows.make(seed) }) };
}

async function work(g: Given): Promise<void> {
  const say = (t: Told): void => parentPort!.postMessage(t);
  const m = g.manifest;
  const [{ loadClientWith }, { marks, portals, presses, readsStores }, { parser }] = await Promise.all([import("../../packages/shell/node/load.ts"), import("../../packages/shell/node/marked.ts"), import("../../packages/shell/node/ast.ts")]);
  readsStores();
  presses();
  const home = `${join(m.root, "yard/games", m.id)}/`;
  const { plugin, ran } = marks(await parser(), (p) => p.startsWith(home));
  type Mod = { readonly Drawing: new (game: unknown) => Drawer };
  const { client, other } = await loadClientWith<Mod>(m, DRAWN, undefined, [portals(), plugin]);
  const e = client.engine as unknown as E;
  const shared = new Int32Array(g.shared);
  // Two fights that fall on one place are looked through once between them, which costs a line or two and no more.
  const first = (fight: string): boolean => Atomics.exchange(shared, 1 + ([...fight].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % FIGHTS), 1) === 0;
  const player = m.rules === "own" ? await ownPlayer(m, e) : corePlayer(e, ((await import(packUrl(m))) as Readonly<Record<string, Game>>)[m.pack.export]!, first);
  const drawing = new other.Drawing(client);
  const { find, none } = finder(g.texts);
  const shown = picturesFrom(g.pictures);
  const things = new Set(g.things);
  const came = new Set<string>();

  const standing = new Set<number>();
  const pictures = new Set<string>();
  drawing.standing((text) => {
    for (const l of find(saidIn(text))) standing.add(l);
    for (const p of [...shown.held(text), ...shown.named(text)]) pictures.add(p);
  });
  for (;;) {
    const i = Atomics.add(shared, 0, 1);
    if (i >= g.runs || Date.now() > g.until) break;
    const job: Job = { who: player.jobs[i % player.jobs.length]!, seed: i + 1, difficulty: i % 2 === 0 ? "regular" : "hard", fresh: i % NEWCOMER === 0 };
    const times = new Map<number, number>();
    const seen = new Set<string>();
    const named = new Set<string>();
    // A line that stands on from page to page came once: it comes again when a page between did not have it.
    let page = 0;
    const lastAt = new Map<number, number>();
    const play = player.play(job.who, job.seed);
    let end: DrawnRun | null = null;
    let why: string | null = null;
    try {
      end = drawing.run({ ...play, ...job, until: performance.now() + Math.max(0, g.until - Date.now()), cap: CAP }, (text, where) => {
        if (where === "the state" || where === "fight, told" || where === "the log" || where === "aside") {
          for (const p of shown.named(text)) named.add(p);
          // An id stands alone there: the same word in a sentence names nothing.
          for (const x of text.split(BETWEEN)) if (things.has(x)) came.add(x);
        }
        if (where === "the state") return;
        if (where === "aside") {
          for (const l of find(saidIn(text))) if (!times.has(l)) times.set(l, 0);
          for (const p of shown.held(text)) seen.add(p);
          return;
        }
        if (where !== "the log" && where !== "fight, told") page++;
        for (const l of find(saidIn(text))) {
          const at = lastAt.get(l);
          if (at === undefined || at < page - 1) times.set(l, (times.get(l) ?? 0) + 1);
          lastAt.set(l, page);
        }
        for (const p of shown.held(text)) seen.add(p);
      });
    } catch (x) {
      why = x instanceof Error ? x.message.split("\n")[0]! : String(x);
    }
    say({ run: { ...job, actions: end?.actions ?? 0, pages: end?.pages ?? page, fights: end?.fights ?? 0, end: end?.end ?? "stopped", why, lines: [...times], pictures: [...seen], named: [...named].filter((p) => !seen.has(p)) } });
  }
  say({ done: { standing: [...standing], pictures: [...pictures], tooShort: [...none], ran: ran(), came: [...came], undrawn: [...drawing.failed], by: `${player.said}; one run in ${NEWCOMER} is a newcomer's first` } });
}

if (!isMainThread && (workerData as Given | null)?.met === true) await work(workerData as Given);

export async function playRuns(o: { readonly manifest: Manifest; readonly written: Pick<Written, "lines" | "pictures">; readonly runs: number; readonly workers: number; readonly seconds: number }): Promise<Played> {
  const texts = o.written.lines.map((l) => l.text);
  const pictures = o.written.pictures.all.map((x) => x.name);
  const thing = thingsOf(o.written.lines);
  const things = [...new Set([...o.written.lines.flatMap((l) => thing(l).id ?? []), ...pictures.map(pictureThing)])].filter((x) => x !== "");
  const shared = new SharedArrayBuffer(4 * (1 + FIGHTS));
  const began = Date.now();
  const until = began + o.seconds * 1000;
  const runs: Shown[] = [];
  const [standing, standingPictures, tooShort, ran, came, undrawn] = [new Set<number>(), new Set<string>(), new Set<number>(), new Set<string>(), new Set<string>(), new Map<string, string>()];
  let by = "";
  await Promise.all(
    Array.from({ length: Math.min(o.workers, o.runs) }, () => new Promise<void>((good, bad) => {
      const given: Given = { met: true, manifest: o.manifest, texts, pictures, things, runs: o.runs, shared, until };
      const w = new Worker(new URL(import.meta.url), { workerData: given, env: { ...process.env, NODE_ENV: "production" } });
      w.on("message", (t: Told) => {
        if ("run" in t) {
          runs.push(t.run);
          return;
        }
        for (const x of t.done.standing) standing.add(x);
        for (const x of t.done.pictures) standingPictures.add(x);
        for (const x of t.done.tooShort) tooShort.add(x);
        for (const x of t.done.ran) ran.add(x);
        for (const x of t.done.came) came.add(x);
        for (const [k, v] of t.done.undrawn) undrawn.set(k, v);
        by = t.done.by;
        good();
        // Its game may hold a timer that never ends.
        void w.terminate();
      });
      w.once("error", bad);
    })),
  );
  return { runs: runs.sort((a, b) => a.seed - b.seed), standing, standingPictures, tooShort, ran, came, undrawn, by, seconds: Math.round((Date.now() - began) / 1000) };
}
