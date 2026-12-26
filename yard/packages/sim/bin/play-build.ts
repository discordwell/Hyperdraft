// Plays whole runs on a hosted build, on any commit, or on this tree, with the build's own strongest player or that
// player with a person's habits on top, and writes one row a run (src/kit-row.ts).
//
//   node packages/sim/bin/play-build.ts --game ID [--commit SHA | --tree] --player P (--seeds dev|confirm --from K --runs N | --starts DIR) --out FILE.jsonl
//   node packages/sim/bin/play-build.ts --check [--game ID] [--commit SHA | --tree]
//
//   --game ID          the game, by its manifest's id
//   --commit SHA       the build; --tree: this checkout as it stands. With neither, the build origin/main hosts
//   --player P         strongest: the player the build measures itself by. expert: the sim's --skill expert. habits:
//                      strongest with the kit's whole set of habits. blind: a first run, that plays the hand as it lies
//                      (src/blind.ts) and has the habits between fights. genre: a first run by somebody who knows such games
//                      and not this one (src/genre.ts), who builds a deck by the cards' own words. Or flags of the build's sim ("--bot t2 --beam 12").
//                      A name takes more flags after it: "strongest --omit jab". What strongest was measured to win more runs
//                      of the game by (players/strongest.json) is laid on it, and rows name it: flags, on every build whose
//                      sim takes them, unless the player names a --bot of its own; a route, on Hard, for just the player and
//                      the build it was measured on; a draft by trials, on Hard, for just the player it was measured on. A
//                      line says so. "strongest --bot p4" --route own has none.
//                      own:NAME: a player the game wrote for itself (PILOTS of the build's games/<id>/players/run.ts)
//   --habits NAME      lay these habits on the player (src/habits.ts)
//   --cards FILE       tell the player what each card is worth (src/known-cards.ts); rows name FILE by a hash of what it holds
//   --route NAME --route-numbers FILE   lay a route by the price of its fights on the player: priced, rests or priced-rests
//                      (src/route-price.ts); bin/route-numbers.ts reads FILE from the player's own rows on the build. Rows
//                      name FILE by a hash of what it holds. --route own: strongest by its own way, whatever was measured
//   --route bold       the road of a bold player on a map: the hard fights and treasures while it is well, better cards at a
//                      rest unless it is badly hurt; bold:0.6,0.5 says how well and how hurt (src/road.ts). No numbers
//   --camp SHARE       where a rest and better cards are both open: a rest under this share of health, better cards otherwise,
//                      whatever the player, its road or its habits would do there (src/camp.ts); 0 never rests
//   --turned HOW       the player with a choice turned round, by the choice's name in a row of --acts (src/turned.ts):
//                      "never go to rest", "always skipCard", "last act:x event" or "any ..."; several with "; " between.
//                      "once take card:x" takes it wherever it is offered until the deck holds one ("twice": two), so a list
//                      of them, and "never take card:" after it, forces a deck; "never take card: with 14 cards" takes none
//                      once the deck holds so many
//   --draft HOW        who takes a card at a reward, in the player's place: random, random:P, none, first (the sim's own),
//                      or trials: the player itself, that takes the card which does best in trial fights of its deck with
//                      each card offered, or none (src/trial-draft.ts), or deck: by trials too, and a deck that is chosen
//                      from a collection made better by them between fights (src/deck-trials.ts), or weigh: by what each answer is
//                      worth over the fights still to come, in the deck the run is becoming, and so with every card to be made
//                      better, bought or put out (src/weigh-draft.ts), or raise: by trials, and the card to be made better
//                      is the one that reads best in the deck, or plans: by decks found beforehand (bin/find-plans.ts), the one
//                      worth most to the run at every offer (src/plan-draft.ts). --draft own: strongest by its own choice, whatever was measured
//   --plans FILE       the plans --draft plans goes by, in place of the game's own (players/plans/GAME.json); rows name them
//                      by a hash of what the file holds
//   --opens THING      takes that card or relic at the run's first choice wherever it is laid out there, whatever the player would
//                      (src/opening.ts), and plays on as it is: what an opening is worth to one that passes it over
//   --overlooks N      the player overlooks N things in every turn of a fight (0.5: one, every second turn): a card of its
//                      hand, a button of the game's own, or what a foe's shown move does beside its damage; it thinks the
//                      turn through without them, and sees them again on the next (src/overlooks.ts). 1 is the usual: 2 loses
//                      far more whole runs. It goes with --habits and with --positions too, where habits alone fight as the
//                      strongest does
//   --look all|hard    every turn of a fight, or only of hard fights and bosses, is played by the look a language model has (src/looks.ts)
//   --stay TURNS       the player may stay in a fight it could win, for up to so many turns, wherever that leaves the run more:
//                      what of a game grows by staying (src/stay.ts). A row says where it stayed and what for
//   --seeds POOL       dev or confirm; --from K starts K seeds in (default 0); --runs N (default 20)
//   --acts             each row says, turn by turn, what there was to do, what was done and what the foes did, and every
//                      choice between fights (src/acts.ts); it changes no choice. bin/acts.ts reads it
//   --tuning NAME      the build under one of its game's named tunings (core tunings.ts), those for measuring among them:
//                      a rule in several shapes, each played on the same seeds. Rows name it
//   --regular          Regular difficulty (default Hard)
//   --again FILE       the runs of rows made with --acts gone through again by their own actions: no player thinks, so
//                      it takes a second a run, and a newer --acts reads them anew
//   --again ROWS --given FILE   fights of those runs begun anew by the player, each as it came to be and with each thing of
//                      FILE given (src/given.ts): [{"id": "Mailbag", "relics": ["mailbag"], "acts": [2, 3]}], or "cards"; or
//                      {"id": "Rookery", "room": "moth_3_rookery", "acts": [3]}: that fight in its place. --tiers
//                      elite,boss says which kinds of fight (the default), --each N how many of every act and kind (8)
//   --positions FILE   in place of whole runs, fights set up by hand (src/position.ts), each with the shuffles of N seeds,
//                      by the player and by the line that goes with it: whether it finds what is there to be done
//   --to-act N         a run stops as a later act than N begins, "capped" in its row, and the row holds the state at the turn of
//                      each act, to go on from
//   --states FILE      in place of whole runs, the acts from such turns on (src/from-act.ts): FILE is rows made with --to-act, or a
//                      list of them with their decks changed by hand. Each on its run's own seed, --salts N times; with --runs N
//                      on that many seeds of the pool, the same for all, whose acts are then met in place of its own
//   --starts DIR       in place of seeds: the seed, difficulty and profile of every run log in DIR
//   --min-actions N    leave out a log of fewer actions
//   --salts N          play each start N times, salts 0 to N-1: 0 is the player as the sim plays it, each other salt the
//                      same player guessing otherwise at what it cannot see (default 1)
//   --fights N         end each run as its Nth fight ends: what a run's first fights are like, without playing the rest. Such a
//                      run is "capped" in its row unless it was lost by then, and rows name it
//   --workers W        processes at once (default: the machine's worker slots)
//   --limit MIN        give a run up after this many minutes by the clock (default 60)
//   --minutes M        end the whole command M minutes after it began: no run starts after that, and those under way are
//                      given up. The last line says how many of how many runs were played, why it stopped and which runs it
//                      gave up. The rows written are good, and the same command goes on from them, a run given up from its
//                      beginning: one that needs longer than M never ends so. The runs given up are more often long ones, and
//                      a run that wins is long: a share won from few rows cut off so reads too low
//   --out FILE         rows are appended, each as its run ends. A run whose row is there is skipped, so a stopped command
//                      goes on where it was. A run that failed is a line of FILE.bad, and is tried again next time
//   --check            lays the kit on the build of every hosted game (or the one named) and plays a short run of each
//                      player: says what plays and what each build lacks
//
// A build is copied out of git once into ~/.yard/builds (YARD_BUILDS names another folder) and kept.

import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { git, gitTry } from "../../../harness/run/lanes.ts";
import { keptBuild, treeBuild } from "../../../harness/run/build-cache.ts";
import { wilson } from "../../../harness/jobs/common.ts";
import { capacity } from "../../lock/src/index.ts";
import { HELD, holdFile } from "../src/hold-file.ts";
import { fromActs } from "../src/from-act.ts";
import type { Ask, Laid, Start } from "../src/kit-play.ts";
import type { Position } from "../src/position.ts";
import { asked } from "../src/position.ts";
import type { Given } from "../src/given.ts";
import { askedOf, fightsFor, thingsOf } from "../src/given.ts";
import type { KitRow } from "../src/kit-row.ts";
import { readRows, runKey } from "../src/kit-row.ts";
import { CannotPlay, WorkersDied, nameOf, playAll } from "../src/kit-runner.ts";
import { KIT, kitHash, layKit } from "../src/kit.ts";
import { mendBuild } from "../src/kit-mend.ts";
import { PLANS_DIR, readPlans } from "../src/plans.ts";
import { boldOf } from "../src/road.ts";
import { ROUTES, isRoute, readRouteNumbers } from "../src/route-price.ts";
import { SEED_POOLS, seedsOf } from "../src/seeds.ts";
import { draftTakenUp, flagsTakenUp, routeTakenUp, wholeOf } from "../src/strongest.ts";

const YARD = resolve(import.meta.dirname, "../../..");
const REPO = dirname(YARD);
const HOSTED = "origin/main";

class Say extends Error {}

type Args = Readonly<Record<string, string | true>>;
const TAKES = ["game", "commit", "player", "cards", "habits", "route", "route-numbers", "camp", "turned", "draft", "plans", "opens", "overlooks", "stay", "look", "seeds", "from", "runs", "starts", "positions", "again", "given", "tiers", "each", "min-actions", "tuning", "salts", "states", "to-act", "fights", "workers", "limit", "minutes", "out"];
const SWITCHES = ["tree", "acts", "regular", "check", "help"];

function argsOf(argv: readonly string[]): Args {
  const out: Record<string, string | true> = {};
  for (let i = 0; i < argv.length; i++) {
    const [flag = "", inline] = argv[i]!.split(/=(.*)/s) as [string, string | undefined];
    const name = flag.replace(/^--/, "");
    if (!flag.startsWith("--") || !(TAKES.includes(name) || SWITCHES.includes(name))) throw new Say(`unknown flag ${argv[i]}`);
    if (name in out) throw new Say(`--${name} is given twice`);
    if (SWITCHES.includes(name)) out[name] = true;
    else {
      const v = inline ?? argv[++i];
      if (v === undefined) throw new Say(`--${name} needs a value`);
      out[name] = v;
    }
  }
  return out;
}

const text = (a: Args, k: string): string | undefined => (typeof a[k] === "string" ? a[k] : undefined);
function count(a: Args, k: string, otherwise: number, least = 1): number {
  const v = text(a, k);
  if (v === undefined) return otherwise;
  if (!/^\d+$/.test(v) || Number(v) < least) throw new Say(`--${k} needs a whole number of ${least} or more, not ${v}`);
  return Number(v);
}

type Build = { readonly commit: string; readonly yard: string; readonly kit: string; readonly noClock?: true };

/** The build to play: a kept copy with the kit laid in it, or this tree, whose kit is its own folder. */
function buildOf(a: Args, game: string): Build {
  if (a["tree"] === true && a["commit"] !== undefined) throw new Say("--commit and --tree name two builds: give one");
  if (a["tree"] === true) return { commit: treeBuild(REPO), yard: YARD, kit: join(YARD, "packages/sim/src") };
  const commit = text(a, "commit") ?? hostedCommit(game);
  const kept = keptBuild({ repo: REPO, commit, yard: YARD });
  if ("why" in kept) throw new Say(kept.why);
  const { clock } = mendBuild(kept.yard);
  if (!clock) console.error(`${commit.slice(0, 9)}: its search does not take the clock of a long fight (src/clock.ts), so its player may stand still in one; its rows say so`);
  return { ...kept, kit: layKit(kept.yard), ...(clock ? {} : { noClock: true }) };
}

function hostedCommit(game: string): string {
  const r = gitTry(REPO, ["show", `${HOSTED}:yard/games/${game}/release.json`]);
  if (r.code !== 0) throw new Say(`${HOSTED} hosts no game '${game}' (it hosts ${hostedGames().join(", ")}); name a build with --commit or --tree`);
  return (JSON.parse(r.out) as { commit: string }).commit;
}

const hostedGames = (): string[] =>
  git(REPO, ["ls-tree", "-r", "--name-only", "--full-tree", HOSTED, "--", "yard/games"])
    .split("\n")
    .flatMap((f) => /^yard\/games\/([^/]+)\/release\.json$/.exec(f)?.[1] ?? []);

/** Where the build keeps the game: its manifest there, or this tree's for a build from before games had one. */
function packOf(yard: string, game: string): Ask["pack"] {
  const file = [yard, YARD].map((y) => join(y, "games", game, "game.json")).find(existsSync);
  if (file === undefined) throw new Say(`the build has no game '${game}'`);
  return (JSON.parse(readFileSync(file, "utf8")) as { pack: Ask["pack"] }).pack;
}

// ---- where runs start ---------------------------------------------------------------------------------------------

type Header = { readonly game: string; readonly runId: string; readonly start?: string; readonly setup: { readonly seed: number; readonly difficulty: string; readonly profile?: unknown; readonly tuning?: string; readonly coldOpen?: string; readonly deck?: unknown; readonly relics?: unknown }; readonly variant?: unknown };

/** The start of every run log of the game in `dir`, each run once, and how many files were left out and why. */
function startsIn(dir: string, names: readonly string[], minActions: number): { readonly starts: Omit<Start, "salt">[]; readonly left: string[] } {
  const runs = new Map<string, { readonly head: Header; readonly actions: number }>();
  const left = { other: 0, short: 0, arm: 0, unread: 0 };
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".jsonl")).sort()) {
    const lines = readFileSync(join(dir, f), "utf8").split("\n");
    let head: Header & { readonly t?: string };
    try {
      head = JSON.parse(lines[0]!) as typeof head;
    } catch {
      head = {} as typeof head;
    }
    if (head.t !== "head" || typeof head.setup?.seed !== "number") left.unread++;
    else if (!names.includes(head.game)) left.other++;
    else if ((head.setup.deck ?? head.setup.relics ?? head.variant) !== undefined) left.arm++;
    else {
      const actions = lines.filter((l) => l.startsWith('{"t":"act"')).length;
      if (actions < minActions) left.short++;
      else if (actions >= (runs.get(head.runId)?.actions ?? 0)) runs.set(head.runId, { head, actions });
    }
  }
  const starts = [...runs.values()].map(({ head: { runId, start, setup } }) => ({
    seed: setup.seed,
    difficulty: setup.difficulty,
    log: { id: runId, ...(start === undefined ? {} : { hash: start }), ...(setup.profile === undefined ? {} : { profile: setup.profile }), ...(setup.tuning === undefined ? {} : { tuning: setup.tuning }), ...(setup.coldOpen === undefined ? {} : { coldOpen: setup.coldOpen }) },
  }));
  const say = [[left.other, "of another game"], [left.short, `under ${minActions} actions`], [left.arm, "a tool's, on a deck, relics or content of its own"], [left.unread, "not a run log"]] as const;
  return { starts, left: say.flatMap(([n, why]) => (n === 0 ? [] : [`${n} ${why}`])) };
}

/** The kinds of fight, as a row has them. */
const TIERS: readonly string[] = ["normal", "elite", "boss"];

function thingsIn(file: string): Given[] {
  if (statSync(file, { throwIfNoEntry: false })?.isFile() !== true) throw new Say(`there is no file ${file}`);
  try {
    return thingsOf(readFileSync(file, "utf8"));
  } catch (e) {
    throw new Say(`--given ${file}: ${e instanceof Error ? e.message : String(e)}`);
  }
}

type Its = { readonly content?: { readonly name?: string }; readonly tunings?: { readonly list: readonly { readonly name: string }[] } };

/** The game as the build has it. */
const gameOf = async (build: Build, pack: Ask["pack"]): Promise<Its | undefined> => ((await import(pathToFileURL(join(build.yard, "..", pack.module)).href)) as Record<string, Its>)[pack.export];

/** The seeds the command names. */
function seedsFrom(a: Args): readonly number[] {
  const pool = text(a, "seeds") ?? "dev";
  if (pool !== "dev" && pool !== "confirm") throw new Say("--seeds takes dev or confirm");
  const [runs, from] = [count(a, "runs", 20), count(a, "from", 0, 0)];
  const most = SEED_POOLS[pool].length;
  if (from + runs > most) throw new Say(`the ${pool} seeds are ${most}: --from ${from} --runs ${runs} goes past them`);
  return seedsOf(pool, runs, from);
}

async function startsOf(a: Args, game: string, build: Build, pack: Ask["pack"]): Promise<Start[]> {
  const dir = text(a, "starts");
  const tuning = text(a, "tuning");
  if (tuning !== undefined) {
    const clash = ["starts", "again"].find((k) => a[k] !== undefined);
    if (clash !== undefined) throw new Say(`--${clash} takes each run's tuning from where it takes the run: --tuning has no place beside it`);
    const has = ((await gameOf(build, pack))?.tunings?.list ?? []).map((t) => t.name);
    if (!has.includes(tuning)) throw new Say(`this build of ${game} has no tuning "${tuning}": ${has.length === 0 ? "it has none" : `it has ${has.join(", ")}`}`);
  }
  if (a["given"] !== undefined && a["again"] === undefined) throw new Say("--given needs --again ROWS: the runs whose fights they are");
  const toAct = a["to-act"] === undefined ? {} : { toAct: count(a, "to-act", 1) };
  let base: Omit<Start, "salt">[];
  if (text(a, "states") !== undefined) {
    const clash = ["starts", "again", "positions", "regular", "tuning"].find((k) => a[k] !== undefined);
    if (clash !== undefined) throw new Say(`--states takes each run from the turn of an act: --${clash} has no place beside it`);
    const from = fromActs(readFileSync(text(a, "states")!, "utf8"));
    if (from.length === 0) throw new Say(`${text(a, "states")} holds no turn of an act: rows made with --to-act have them`);
    const others = a["runs"] === undefined ? null : seedsFrom(a);
    base = others === null ? from.map((f) => ({ seed: f.seed, difficulty: f.difficulty, from: f })) : others.flatMap((seed) => from.map((f) => ({ seed, difficulty: f.difficulty, from: f })));
  } else if (dir !== undefined) {
    const clash = ["seeds", "from", "runs", "regular"].find((k) => a[k] !== undefined);
    if (statSync(dir, { throwIfNoEntry: false })?.isDirectory() !== true) throw new Say(`there is no folder ${dir}`);
    if (clash !== undefined) throw new Say(`--starts takes each run's seed and difficulty from its log: --${clash} has no place beside it`);
    // A log names its game by the content's own name, which need not be the manifest's id.
    const { starts, left } = startsIn(resolve(dir), [game, (await gameOf(build, pack))?.content?.name ?? game], count(a, "min-actions", 0, 0));
    if (left.length > 0) console.error(`${dir}: ${starts.length} starts; left out: ${left.join(", ")}`);
    if (starts.length === 0) throw new Say(`${dir} holds no run log of ${game}`);
    base = starts;
  } else if (text(a, "again") !== undefined) {
    const clash = ["seeds", "from", "runs", "regular", "positions"].find((k) => a[k] !== undefined);
    if (clash !== undefined) throw new Say(`--again takes each run's start from its row: --${clash} has no place beside it`);
    const rows = readRows(readFileSync(text(a, "again")!, "utf8"));
    const again = rows.flatMap((r) => ((r as { acts?: { keys?: readonly string[] } }).acts?.keys === undefined ? [] : [{ seed: r.seed, difficulty: r.difficulty, salt: r.salt, ...(r.tuning === undefined ? {} : { tuning: r.tuning }), again: (r as unknown as { acts: { keys: readonly string[] } }).acts.keys }]));
    if (again.length === 0) throw new Say(`${text(a, "again")} holds no run with its actions: rows made with --acts have them`);
    if (again.length < rows.length) console.error(`${rows.length - again.length} rows of ${rows.length} have no actions and are left out`);
    const given = text(a, "given");
    if (given === undefined) return again;
    const things = thingsIn(given);
    const its = new Map(again.map((s) => [`${s.seed} ${s.salt}`, s]));
    if (its.size < again.length) throw new Say(`${text(a, "again")} holds more than one run of a seed: a fight is called by its run's seed, so give the rows of one player`);
    const played = rows.filter((r) => its.has(`${r.seed} ${r.salt}`));
    const tiers = (text(a, "tiers") ?? "elite,boss").split(",");
    const strange = tiers.filter((t) => !TIERS.includes(t));
    if (strange.length > 0) throw new Say(`--tiers takes ${TIERS.join(", ")}, with commas between, not ${strange.join(", ")}`);
    const fights = fightsFor(played, tiers, count(a, "each", 8));
    if (fights.length === 0) throw new Say(`the runs of ${text(a, "again")} have no ${tiers.join(" or ")} fight`);
    return fights.flatMap((f) => askedOf(f, things).map((at) => ({ ...its.get(`${f.row.seed} ${f.row.salt}`)!, at })));
  } else {
    const seeds = seedsFrom(a).map((seed) => ({ seed, difficulty: a["regular"] === true ? "regular" : "hard", ...(tuning === undefined ? {} : { tuning }) }));
    const positions = text(a, "positions");
    base = positions === undefined ? seeds : seeds.flatMap((s) => asked(JSON.parse(readFileSync(positions, "utf8")) as Position[]).map((position) => ({ ...s, position })));
  }
  // Every start once before any twice, so a command stopped early leaves whole passes.
  return Array.from({ length: count(a, "salts", 1) }, (_, salt) => base.map((s) => ({ ...s, salt, ...toAct }))).flat();
}

// ---- playing ------------------------------------------------------------------------------------------------------

/** The player's own way, where the strongest player would go by a route or draft by trials. */
const OWN_WAY = "own";

type Asked = { readonly game: string; readonly build: Build; readonly pack: Ask["pack"]; readonly player: string; readonly starts: readonly Pick<Start, "difficulty">[] };

async function askOf(a: Args, { game, build, pack, player, starts }: Asked): Promise<Ask> {
  const asked = text(a, "route");
  if (asked !== undefined && asked !== OWN_WAY && !isRoute(asked) && boldOf(asked) === null) throw new Say(`--route takes ${["bold", "bold:ENTER,REST", ...Object.keys(ROUTES), OWN_WAY].join(", ")}; a route of the sim's own goes with the player: --player "strongest --route ${asked}"`);
  const words = player.trim().split(/\s+/);
  const numbers = text(a, "route-numbers");
  const cards = text(a, "cards");
  const draft = text(a, "draft");
  if (a["plans"] !== undefined && draft !== "plans") throw new Say("--plans goes with --draft plans: no other player reads them");
  if (numbers !== undefined && (asked === undefined || asked === OWN_WAY || boldOf(asked) !== null)) throw new Say("--route-numbers goes with --route priced, rests or priced-rests: without one the player does not read them");
  if (numbers !== undefined && statSync(numbers, { throwIfNoEntry: false })?.isFile() !== true) throw new Say(`there is no file ${numbers}`);
  if (cards !== undefined && statSync(cards, { throwIfNoEntry: false })?.isFile() !== true) throw new Say(`there is no file ${cards}`);
  const laid: Laid = {
    ...(cards === undefined ? {} : { cards: resolve(cards) }),
    ...(a["habits"] === undefined ? {} : { habits: text(a, "habits")! }),
    ...(asked === undefined || asked === OWN_WAY ? {} : { route: asked }),
    ...(numbers === undefined ? {} : { routeNumbers: resolve(numbers) }),
    ...(a["camp"] === undefined ? {} : { camp: text(a, "camp")! }),
    ...(a["turned"] === undefined ? {} : { turned: text(a, "turned")! }),
    ...(draft === undefined || draft === OWN_WAY ? {} : { draft }),
    ...(draft === "plans" ? { plans: plansOf(game, text(a, "plans")) } : {}),
    ...(a["opens"] === undefined ? {} : { opens: text(a, "opens")! }),
    ...(a["overlooks"] === undefined ? {} : { overlooks: text(a, "overlooks")! }),
    ...(a["stay"] === undefined ? {} : { stay: text(a, "stay")! }),
    ...(a["look"] === undefined ? {} : { look: text(a, "look")! }),
  };
  // Every trial was on Hard, and a fight there costs what it costs there.
  const hard = starts.every((s) => s.difficulty === "hard");
  const whole = player.trim() === "strongest" && hard && asked === undefined && draft === undefined && Object.keys(laid).length === 0 ? wholeOf(YARD, game) : null;
  if (whole !== null) {
    console.error(`${game} ${build.commit.slice(0, 9)}: strongest is ${nameOf(whole)}, which won most of this game`);
    return { game, pack, player: whole.player, laid: { ...whole.laid, ...(whole.laid.draft === "plans" ? { plans: plansOf(game) } : {}) } };
  }
  // What was measured is the strongest player's; one with a person's habits chooses by those.
  if (words[0] !== "strongest" || a["habits"] !== undefined) return { game, pack, player, laid };
  const more = words.includes("--bot") ? [] : await flagsHere(game, build);
  const who = more.length === 0 ? player : [words[0], ...more, ...words.slice(1)].join(" ");
  // One that overlooks things goes the way it would without, so that the two differ in the fights alone.
  const { overlooks: _, ...way } = laid;
  const name = nameOf({ player: who, laid: way });
  const route = asked === undefined && hard ? routeTakenUp(YARD, game, { player: name, build: build.commit }) : null;
  if (route === null) {
    // Laid on nobody who goes by a route, asked for or taken up: the two were never played together.
    const by = draft === undefined && hard ? draftTakenUp(YARD, game, name) : null;
    if (by === null) return { game, pack, player: who, laid };
    console.error(`${game} ${build.commit.slice(0, 9)}: ${who} drafts by ${by}, by which it was measured to win more of this game${by === "plans" ? "" : ", for about four times the seconds"} (--draft own: its own choice)`);
    return { game, pack, player: who, laid: { ...laid, draft: by, ...(by === "plans" ? { plans: plansOf(game) } : {}) } };
  }
  console.error(`${game} ${build.commit.slice(0, 9)}: ${who} goes by the route ${route.name}, by which it was measured to win more ${route.numbers === undefined ? "of this game" : "on this build"} (--route own: its own way)`);
  return { game, pack, player: who, laid: { ...laid, route: route.name, ...(route.numbers === undefined ? {} : { routeNumbers: route.numbers }) } };
}

/** The file of plans, the game's own where none is named, once it is known to hold plans of this game. */
function plansOf(game: string, named?: string): string {
  const file = named === undefined ? join(YARD, PLANS_DIR, `${game}.json`) : resolve(named);
  if (statSync(file, { throwIfNoEntry: false })?.isFile() !== true) throw new Say(`there is no file ${file}: bin/find-plans.ts finds a game's plans`);
  try {
    readPlans(readFileSync(file, "utf8"), game);
  } catch (e) {
    throw new Say(`${file}: ${e instanceof Error ? e.message : String(e)}`);
  }
  return file;
}

/** The flags the game's strongest player takes up; none on a build whose sim does not take them. */
async function flagsHere(game: string, build: Build): Promise<readonly string[]> {
  const flags = flagsTakenUp(YARD, game);
  if (flags.length === 0) return flags;
  // The build's own sim is asked. One that does not load here is left to its workers, which say why.
  const its = (await import(pathToFileURL(join(build.kit, "kit-play.ts")).href).catch(() => null)) as { knows(game: string, flags: readonly string[]): boolean } | null;
  if (its === null || its.knows(game, flags)) return flags;
  console.error(`${game} ${build.commit.slice(0, 9)}: its sim does not take ${flags.join(" ")}, by which the strongest player was measured to win more: it plays without`);
  return [];
}

/** The numbers a route plays by are the player's own on this build: another game's are refused, another build's or difficulty's said. */
function checkNumbers(file: string, game: string, commit: string, starts: readonly Pick<Start, "difficulty">[]): void {
  const n = readRouteNumbers(readFileSync(file, "utf8"));
  if (n.game !== game) throw new Say(`the route's numbers are ${n.game}'s, and the game is ${game}`);
  if (n.commit !== commit) console.error(`the route's numbers were read on build ${n.commit.slice(0, 9)}, and this is ${commit.slice(0, 9)}`);
  const other = starts.find((s) => s.difficulty !== n.difficulty);
  if (other !== undefined) console.error(`the route's numbers were read on ${n.difficulty}, and there are runs on ${other.difficulty} here`);
}

const percent = (x: number): string => `${Math.round(x)}%`;

/** What a set of rows came to, for the person at the terminal. */
function told(rows: readonly KitRow[], logs: boolean): string {
  const won = rows.filter((r) => r.result === "won").length;
  const capped = rows.filter((r) => r.result === "capped").length;
  const [lo, hi] = wilson(won, rows.length);
  const lostIn = [...new Set(rows.map((r) => r.act))].sort().flatMap((act) => {
    const n = rows.filter((r) => r.result === "lost" && r.act === act).length;
    return n === 0 ? [] : [`${n} in act ${act}`];
  });
  const s = rows.map((r) => r.seconds).sort((x, y) => x - y);
  const mean = s.reduce((x, y) => x + y, 0) / s.length;
  const logged = rows.filter((r) => r.start !== undefined && logs);
  const unsaid = logged.filter((r) => r.sameStart === undefined).length;
  const began = logged.length === 0 ? "" : `. ${logged.filter((r) => r.sameStart).length} of ${logged.length} began in the state their log did${unsaid === 0 ? "" : `; of ${unsaid} this build cannot say`}`;
  return `won ${won} of ${rows.length} (${percent((100 * won) / rows.length)}, 95% interval ${percent(lo)} to ${percent(hi)}); lost ${lostIn.join(", ") || "none"}${capped === 0 ? "" : `; ${capped} cut off with no end`}. Seconds a run: ${mean.toFixed(1)} on average, ${s.at(-1)!.toFixed(1)} at most${began}`;
}

const startName = (s: Start): string => `seed ${s.seed}, salt ${s.salt}`;

async function play(a: Args): Promise<void> {
  const game = text(a, "game");
  const player = text(a, "player");
  const file = text(a, "out");
  if (game === undefined || player === undefined || file === undefined) throw new Say("--game, --player and --out are needed (or --check); the flags are listed at the top of packages/sim/bin/play-build.ts");
  if (player.trim() === "") throw new Say("--player names nobody: strongest, expert, habits, blind, or flags of the build's sim");
  const minutes = text(a, "minutes");
  if (minutes !== undefined && !(/^\d+(\.\d+)?$/.test(minutes) && Number(minutes) > 0)) throw new Say(`--minutes needs a number above 0, not ${minutes}`);
  const out = resolve(file);
  const build = buildOf(a, game);
  const pack = packOf(build.yard, game);
  const starts = await startsOf(a, game, build, pack);
  const ask: Ask = { ...(await askOf(a, { game, build, pack, player, starts })), ...(a["acts"] === true ? { acts: true } : {}) };
  const fights = a["fights"] === undefined ? undefined : count(a, "fights", 0);
  const name = `${nameOf(ask)}${fights === undefined ? "" : ` --fights ${fights}`}${a["to-act"] === undefined ? "" : ` --to-act ${text(a, "to-act")}`}`;
  if (ask.laid.routeNumbers !== undefined) checkNumbers(ask.laid.routeNumbers, game, build.commit, starts);
  const kit = kitHash();
  mkdirSync(dirname(out), { recursive: true });
  const held = holdFile(out);
  if (held !== null) throw new Say(`${out} ${HELD} (process ${held.heldBy})`);

  const keyOf = (s: Start): string => runKey({ game, commit: build.commit, player: name, seed: s.seed, difficulty: s.difficulty, salt: s.salt, start: s.log?.id ?? s.position?.id ?? s.at?.id ?? s.from?.id, tuning: s.tuning });
  const before = existsSync(out) ? readFileSync(out, "utf8") : "";
  // A line cut short by a killed command would take the next row with it.
  if (before !== "" && !before.endsWith("\n")) appendFileSync(out, "\n");
  const rows = new Map(readRows(before).map((r) => [runKey(r), r]));
  const mine = starts.flatMap((s) => rows.get(keyOf(s)) ?? []);
  const todo = starts.filter((s) => !rows.has(keyOf(s)));
  const older = mine.filter((r) => r.kit !== kit).length;
  if (mine.length > 0) console.error(`${mine.length} of ${starts.length} runs are in ${file} already${older === 0 ? "" : `, ${older} of them played by an older kit: for runs of this kit alone, write to a new file`}`);

  let bad = 0;
  const every = Math.max(1, Math.round(todo.length / 10));
  let ended = 0;
  const tick = (): void => {
    if (++ended % every === 0 || ended === todo.length) console.error(`${ended} of ${todo.length}`);
  };
  const timeUp = await playAll({
    yard: build.yard,
    kit: build.kit,
    ask,
    starts: todo,
    // The command's own minutes: what it took to copy the build and to wait for a worker's slot is in them.
    ...(minutes === undefined ? {} : { forMs: Number(minutes) * 60_000 - performance.now() }),
    workers: count(a, "workers", capacity()),
    limitMs: count(a, "limit", 60) * 60_000,
    ...(fights === undefined ? {} : { cut: { fights } }),
    onRow: (r, start) => {
      const row: KitRow = { v: 1, game, commit: build.commit, player: name, ...r, kit, ...(build.noClock === undefined ? {} : { noClock: true }) };
      const other = mine.find((m) => m.plays !== row.plays);
      if (other !== undefined) throw new Say(`${file} holds runs of "${name}" that was another player then (${other.plays}; now ${row.plays}): write to a new file`);
      appendFileSync(out, `${JSON.stringify(row)}\n`);
      mine.push(row);
      if (row.sameStart === false) console.error(`${start.log!.id}: this build begins that run in another state than its log did`);
      tick();
    },
    onBad: (s, why) => {
      bad++;
      appendFileSync(`${out}.bad`, `${JSON.stringify({ game, commit: build.commit, player: name, seed: s.seed, difficulty: s.difficulty, salt: s.salt, ...(s.tuning === undefined ? {} : { tuning: s.tuning }), ...(s.log === undefined ? {} : { start: s.log.id }), why, kit })}\n`);
      console.error(`${startName(s)}: ${why.split("\n")[0]}`);
      tick();
    },
  });
  console.log(`${game} ${build.commit.slice(0, 9)}${a["tuning"] === undefined ? "" : ` under ${text(a, "tuning")}`}, ${name}: ${mine.length === 0 ? "no run ended" : told(mine, a["starts"] !== undefined)}`);
  if (bad > 0) {
    console.log(`${bad} runs failed: ${file}.bad says why. Run the command again to try them again.`);
    process.exitCode = 1;
  }
  if (timeUp !== null) console.log(`stopped by --minutes ${minutes}: ${mine.length} of ${starts.length} runs played${bad === 0 ? "" : `, ${bad} failed`}, ${timeUp.givenUp.length} given up under way${timeUp.givenUp.length === 0 ? "" : ` (${timeUp.givenUp.map(startName).join("; ")})`}. The same command goes on from here.`);
}

// ---- the check ----------------------------------------------------------------------------------------------------

/** The players a check plays on each build. */
const CHECKED: readonly string[] = ["strongest", "expert", "habits", "blind"];
/** How long a check's run may go on. */
const SHORT_MS = 10_000;

async function check(a: Args): Promise<void> {
  const games = a["game"] === undefined ? hostedGames() : [text(a, "game")!];
  console.log(`kit ${kitHash()}: ${KIT.join(", ")}`);
  let lacks = 0;
  for (const game of games) {
    let build: Build;
    let pack: Ask["pack"];
    try {
      build = buildOf(a, game);
      pack = packOf(build.yard, game);
    } catch (e) {
      if (!(e instanceof Say)) throw e;
      lacks++;
      console.log(`${game}: ${e.message}`);
      continue;
    }
    console.log(`${game} ${build.commit.slice(0, 9)}`);
    await Promise.all(
      CHECKED.map(async (player) => {
        const lines: string[] = [];
        const lacking = (why: string): void => {
          lacks++;
          lines.push(`LACKS IT: ${why.split("\n")[0]!.trim()}`);
        };
        const starts: Start[] = [{ seed: seedsOf("dev", 1)[0]!, difficulty: "hard", salt: 0 }];
        try {
          await playAll({
            yard: build.yard,
            kit: build.kit,
            ask: await askOf({}, { game, build, pack, player, starts }),
            starts,
            workers: 1,
            limitMs: 10 * 60_000,
            cut: { ms: SHORT_MS },
            onRow: (r) => lines.push(`plays (${r.fights.length} fights, ${r.result === "capped" ? `stopped in act ${r.act}` : `${r.result} in act ${r.act}`}, ${r.seconds} s): ${r.plays}`),
            onBad: (_, why) => lacking(why),
          });
        } catch (e) {
          if (!(e instanceof CannotPlay || e instanceof WorkersDied)) throw e;
          lacking(e.message);
        }
        for (const l of lines) console.log(`  ${player.padEnd(10)} ${l}`);
      }),
    );
  }
  console.log(lacks === 0 ? "every build plays every player" : `${lacks} lacking`);
  if (lacks > 0) process.exitCode = 1;
}

try {
  const a = argsOf(process.argv.slice(2));
  if (a["help"] === true) console.log(readFileSync(import.meta.filename, "utf8").split("\n\nimport ")[0]!.replace(/^\/\/ ?/gm, ""));
  else if (a["check"] === true) await check(a);
  else await play(a);
} catch (e) {
  if (!(e instanceof Say || e instanceof CannotPlay || e instanceof WorkersDied)) throw e;
  console.error(e instanceof CannotPlay ? `this build cannot play it: ${e.message}` : e instanceof WorkersDied ? `${e.message}. The machine may be short of memory: run the command again, with fewer --workers.` : e.message);
  process.exitCode = 1;
}
