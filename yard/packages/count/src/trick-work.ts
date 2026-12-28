// The pieces of work of the search for tricks (tricks.ts), as a thread does them.

import { fileURLToPath, pathToFileURL } from "node:url";
import type { Game } from "@yard/core";
import { compareRiskWrites, legalAction, observe } from "@yard/core";
import type { Bot } from "@yard/sim";
import { gameRefOf, loadGame, makeBot, manifestOf, parseFlags, publicModel, splitFlags } from "@yard/sim";
import type { Trick } from "./goes.ts";
import { Goes } from "./goes.ts";
import type { Bag, Fights, Look, Post, Road, Trail, Tried } from "./turns.ts";
import { OwnPilotBot, ownPilot } from "../../sim/src/own-pilot.ts";
import { strongestOf } from "../../sim/src/strongest.ts";
import { fightsBy, loose, post, trail } from "./turns.ts";

const YARD = fileURLToPath(new URL("../../..", import.meta.url));

export type PostsJob = { readonly game: string; readonly free: boolean; readonly look: Look; readonly turns: number; readonly thick: number; readonly lent?: number; readonly told?: boolean; readonly of: readonly { readonly deck: Bag; readonly at: Post; /** So many of its cards are drawn first. */ readonly front?: number }[] };
/** `trick`: whoever goes for that one; without, the player who takes what looks best as it comes. */
export type TrailsJob = { readonly game: string; readonly free: boolean; readonly look: Look; /** One player in the fights and between them: `strongest`, whoever won most of all we tried (`-trials`, `-near`: `strongestMaker`), or one the game wrote for itself (PILOTS of its players/run.ts). */ readonly own?: string; readonly on: boolean; readonly seeds: readonly number[]; readonly trick?: Trick; readonly others?: "own" | "pass"; readonly regular?: boolean; readonly gift?: number; /** Cards and things in hand from the run's start. */ readonly extra?: Bag; /** Given as this act begins. */ readonly extraAt?: number; /** `far`: between fights too it is the player the game is measured by. */ readonly way?: "far"; /** Cards and things it never takes, a thing with a star. */ readonly never?: Bag; /** Of the strongest: choices made another way than it was measured to make them (packages/sim/src/turned.ts), "always act:limit desk:keep from act 3". */ readonly turned?: string };

const games = new Map<string, Promise<Game>>();
export function gameOf(id: string, free: boolean): Promise<Game> {
  compareRiskWrites(false);
  const key = `${id}${free ? " free" : ""}`;
  let at = games.get(key);
  if (at === undefined) games.set(key, (at = loadGame(gameRefOf(manifestOf(id))).then((g) => {
    const game = free ? loose(g) : g;
    const best = strongestOf(YARD, id);
    // Its flags where some were measured; else those of the player that won most, as far as the sim knows them.
    const flags = best?.flags ?? (/--bot.*$/.exec(best?.player ?? "")?.[0] ?? "");
    fightsBy(game, `${flags.includes("--bot") ? "" : "--bot t2 "}${flags.replace("--bot p4", "--bot t2")}${flags.includes("--max-steps") ? "" : " --max-steps 5000"}`.trim());
    return game;
  })));
  return at;
}
/** What a player never takes, as the sim is told it. */
const leaving = (never: Bag = []): string[] => never.flatMap((x) => ["--omit", x.replace(/^\*/, "")]);
const roads = new WeakMap<Game, Map<string, Bot>>();
function roadOf(game: Game, never: Bag = []): Bot {
  const by = roads.get(game) ?? new Map<string, Bot>();
  roads.set(game, by);
  let r = by.get(never.join());
  if (r === undefined) by.set(never.join(), (r = makeBot(game, parseFlags([...splitFlags("--bot t2 --beam 3 --max-nodes 14 --samples 0 --max-steps 220"), ...leaving(never)]).spec)));
  return r;
}

/**
 * The way a game's content is measured by (harness/jobs/ladder.ts `measuringRung`): it tries what a room of the game's own
 * offers by playing on from it. Harrow stands and falls with it (2026-12-27: none of 40 runs won without).
 */
const farRoads = new WeakMap<Game, Bot>();
async function farRoadOf(game: Game, id: string): Promise<Bot> {
  let r = farRoads.get(game);
  if (r === undefined) {
    const { measuringRung } = (await import(pathToFileURL(`${YARD}/harness/jobs/ladder.ts`).href)) as { measuringRung(m: unknown, rungs: undefined, measured: false): { readonly flags: readonly string[] } | null };
    const flags = measuringRung(manifestOf(id), undefined, false)?.flags ?? ["--bot", "p4"];
    farRoads.set(game, (r = makeBot(game, parseFlags([...flags, "--max-steps", "5000"]).spec)));
  }
  return r;
}

export async function doPosts({ game: id, free, look, turns, thick, lent, told, of }: PostsJob): Promise<readonly (Tried | null)[]> {
  const game = await gameOf(id, free);
  return of.map(({ deck, at, front }) => {
    try {
      return post(game, deck, at, { turns, thick, look, told: told === true, front: front ?? 0, ...(lent === undefined ? {} : { lent }) });
    } catch {
      // A deck no run could hold may break a rule of the game's own: it says nothing.
      return null;
    }
  });
}

/** One bot for both: it is shown the state before it is asked. */
async function ownOf(game: Game, id: string, name: string): Promise<{ readonly road: Road; readonly fights: Fights }> {
  const make = await ownPilot(YARD, id, name);
  if (typeof make === "string") throw new Error(make);
  const bot = new OwnPilotBot(game, name, make);
  return {
    road: bot,
    fights: {
      meets: () => {},
      act(state) {
        bot.sees(state);
        return legalAction(game, state, bot.decide(observe(game, state)).key)!.action;
      },
    },
  };
}

/**
 * The player that won most of all we tried in this game (packages/sim/players/strongest.json): its flags, its road over the
 * map, its habits, the buttons it leaves alone. `-trials`: it picks cards by trial fights, which is dearer; `-near`: it looks no
 * turn ahead, which is far cheaper. Made anew for each run, for some of what is laid on it remembers.
 */
const STRONGEST = ["strongest", "strongest-trials", "strongest-near"] as const;
async function strongestMaker(game: Game, id: string, how: (typeof STRONGEST)[number], never?: Bag, turned?: string): Promise<{ readonly game: Game; make(): Bot }> {
  const best = strongestOf(YARD, id);
  const { measuringRung } = (await import(pathToFileURL(`${YARD}/harness/jobs/ladder.ts`).href)) as { measuringRung(m: unknown, rungs: undefined, measured: false): { readonly flags: readonly string[] } | null };
  const rung = best?.player.startsWith("expert") ? ["--skill", "expert"] : (measuringRung(manifestOf(id), undefined, false)?.flags ?? ["--bot", "p4"]);
  const all = [...rung, ...splitFlags(/--.*$/.exec(best?.player ?? "")?.[0] ?? ""), ...splitFlags(best?.flags ?? "")];
  // Playing each good line a turn further is by far the dearest part of it: a run of Pelagic's takes ten minutes with it.
  const flags = how === "strongest-near" ? all.filter((f, i) => f !== "--ahead" && all[i - 1] !== "--ahead") : all;
  // With so much thought as it was measured with: Harrow's falls from 17 of 40 won to 1 of 24 with a tenth of it.
  const { spec } = parseFlags([...flags.map((f) => (f.startsWith("games/") ? `${YARD}/${f}` : f)), ...leaving(never)]);
  const laid = { ...best?.laid, ...(turned === undefined ? {} : { turned }) };
  const [{ closing, turnsOf, Turned }, { BoldRoad, boldOf }, { HabitBot, isHabits }, { TrialDraftBot }, { botOptions }] = await Promise.all([import("../../sim/src/turned.ts"), import("../../sim/src/road.ts"), import("../../sim/src/habits.ts"), import("../../sim/src/trial-draft.ts"), import("../../sim/src/task.ts")]);
  const turns = laid.turned === undefined ? null : turnsOf(laid.turned);
  if (typeof turns === "string") throw new Error(turns);
  const to = turns === null ? game : closing(game, turns);
  const bold = laid.route === undefined ? null : boldOf(laid.route);
  return {
    game: to,
    make() {
      let bot: Bot = makeBot(to, spec);
      if (how === "strongest-trials") bot = new TrialDraftBot(to, bot, botOptions(spec, to));
      if (bold !== null) bot = new BoldRoad(to, bot, bold);
      if (laid.habits !== undefined && isHabits(laid.habits)) bot = new HabitBot(to, bot, laid.habits, { salt: 17, make: (g) => makeBot(g, spec) });
      return turns === null ? bot : new Turned(to, bot, turns);
    },
  };
}

export async function doTrails({ game: id, free, look, own, on, seeds, trick, others, regular, gift, extra, extraAt, way, never, turned }: TrailsJob): Promise<readonly Trail[]> {
  const game = await gameOf(id, free);
  const more = { on, look, difficulty: regular === true ? ("regular" as const) : ("hard" as const), ...(gift === undefined ? {} : { gift }), ...(extra === undefined ? {} : { extra }), ...(extraAt === undefined ? {} : { extraAt }) };
  const chooses = (its: Game, bot: Road): Road => (trick === undefined ? bot : new Goes(its, trick, bot, others));
  const strongest = STRONGEST.find((x) => x === own);
  if (strongest !== undefined) {
    const by = await strongestMaker(game, id, strongest, never, turned);
    return seeds.map((k) => {
      const bot = by.make();
      const fights: Fights = { meets: () => {}, act: (state) => legalAction(by.game, state, bot.decide(observe(by.game, state), publicModel(by.game, state)).key)!.action };
      return trail(by.game, k, chooses(by.game, bot), { ...more, fights });
    });
  }
  const its = own === undefined ? null : await ownOf(game, id, own);
  const road = its?.road ?? (way === "far" ? await farRoadOf(game, id) : roadOf(game, never));
  const who = chooses(game, road);
  return seeds.map((k) => trail(game, k, who, { ...more, ...(its === null ? {} : { fights: its.fights }) }));
}
