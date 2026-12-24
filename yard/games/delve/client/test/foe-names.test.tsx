// One foe, one name (ADDENDUM-16 item 2, 2026-12-20). The Mac's browser check of the hosted f3793bc54: "Starving Wolf
// takes 5. Starving Wolf 2 snaps back at you." of one wolf. The course named a foe with its number always; the log
// numbered it only while a twin stood on the step's pages, so a wolf lost its number once its twin fell; the plates and
// the figures' hovers numbered none, so two wolves standing were both "Starving Wolf". Each now reads the fight's own
// names (mechanics/course/names.ts).
//
// As asked, 2026-12-23: "A foe has a number only while two of his kind stand, counted from the left." So a page's names go
// by who stands on it (names.ts `namesNow`), and the lines of a step by the page before it (`namesInStep`): a wolf whose
// twin falls in a Work is one wolf by one name through that Work, and has no number on the page after it.
//
// Held here, on real fights: dev-seed runs through their fights, and every fight of the King's Stair and the Old Country
// from its start (their foes call others in). In each step every line that names a foe names it one way, the log's
// arrivals and falls too; no two foes share a name in it; each page's plates and hovers name its foes by that page's own
// names; and the engine's lines about a foe keep the one name the page's are read from. The sweep must meet twins,
// a foe that arrives mid-fight and a twin that falls. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/foe-names.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, EventBlock, GameEvent, LogEntry } from "../../../../packages/core/src/index.ts";
import { cloneState, step } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState, makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { ACT_TWO } from "../../content/act2/index.ts";
import { ACT_THREE } from "../../content/act3/act.ts";
import { game } from "../../content/index.ts";
import { signText } from "../../mechanics/course/foes/words.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { FoeSign } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { pastFirstChoice } from "./first-fight.tsx";

const BOX = (() => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return b.box;
})();

/** The page a state opens on. */
function render(state: DelveState): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: BOX })));
}

const unescape = (s: string): string => s.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A foe as a line names it: a kind's name, the longest first, and its number where it has one. */
const KIND = `(?:${Object.values(game.content.enemies)
  .map((d) => d.name)
  .sort((a, b) => b.length - a.length)
  .map(escape)
  .join("|")})(?: \\d+)?\\b`;
/** Every foe a line names, less a kind said with "a" (a foe still to come, as the noise tells it). */
const MENTION = new RegExp(`(?<!\\b(?:[Aa]n?) )\\b${KIND}`, "g");
/** The lines about a foe that say what comes of a thing of hers: the first name none, the others name it after the thing. */
const OF_HERS = [/^The stone on .+ breaks\.$/, /^.+ is spent on the stone and does not activate\.$/, /^.+ is yours again, lit\.$/];
const HERS_FIRST = [
  new RegExp(`^.+ takes \\d+ from (${KIND}) and no more\\. The coil ends there\\.$`),
  new RegExp(`^.+ sticks in (${KIND})\\.$`),
  new RegExp(`^.+ holds (?:\\d+ of )?(${KIND})'s blow(?: of \\d+)? off you\\.$`),
  new RegExp(`^.+ on .+ holds (${KIND})'s foot\\.$`),
  new RegExp(`^What .+ can't hold of (${KIND})'s blow comes up at you for \\d+, past your Guard\\.$`),
  new RegExp(`^.+ shakes a light out of (${KIND})'s sack\\.$`),
  new RegExp(`^The \\d+ ore (${KIND}) carried (?:is|are) yours\\.$`),
  new RegExp(`^The block (${KIND}) carried is yours again next turn\\.$`),
  new RegExp(`^.+ on block \\d+ hits (${KIND})\\.$`),
  new RegExp(`^.+ sets off (${KIND})'s gas: \\d+ at you and \\d+ at it\\.$`),
  new RegExp(`^.+ burns (${KIND})'s gas off .+\\.$`),
  new RegExp(`^.+ takes \\d+ off (${KIND})'s number: \\d+ now\\.$`),
];
const LEADS = new RegExp(`^(${KIND})`);
/** The foe a line about one names, null for a line that names none and may; any other line that does not name it fails. */
function foeOf(line: string, where: string): string | null {
  if (OF_HERS.some((r) => r.test(line))) return null;
  const named = [...HERS_FIRST, LEADS].flatMap((r) => r.exec(line)?.[1] ?? [])[0];
  expect(named, `${where}: "${line}" names its foe first, or says what comes of a thing of hers`).toBeDefined();
  return named!;
}
const ARRIVES = new RegExp(`(${KIND}) arrives \\(`);
const DEFEATED = new RegExp(`(${KIND}) is defeated\\.`);

const events = (log: readonly LogEntry[]): GameEvent[] => log.flatMap((x) => ("block" in x ? events(x.children) : [x]));

/** Each figure's name as an attribute of its tags says it: a plate's tooltip title, a figure's hover title. */
function namedOn(page: string, attr: "data-plate-of" | "data-figure-tip"): [number, string][] {
  return [...page.matchAll(/<[a-z][^>]*>/g)].flatMap((m) => {
    const uid = new RegExp(`${attr}="e(\\d+)"`).exec(m[0])?.[1];
    const tip = /data-tip="([^"]*)"/.exec(m[0])?.[1];
    return uid === undefined || tip === undefined ? [] : [[Number(uid), unescape(tip)] as [number, string]];
  });
}

/** What the sweep met. */
type Seen = { fights: number; lines: number; told: number; plates: number; twins: number; cameMid: number; twinFell: number };

/** Names as their readers have given them, the first reading of each foe its name. */
class Names {
  readonly names = new Map<number, string>();
  readonly where: string;
  constructor(where: string) {
    this.where = where;
  }

  read(uid: number, name: string, how: string): void {
    const was = this.names.get(uid);
    if (was === undefined) this.names.set(uid, name);
    else expect(name, `${this.where}: foe ${uid} ${how}`).toBe(was);
  }

  /** No two foes under one name, and each foe a line names is one of these. */
  holds(lines: readonly string[]): void {
    const all = [...this.names.values()];
    expect(new Set(all).size, `${this.where}: two foes share a name (${all.join(", ")})`).toBe(all.length);
    for (const l of lines) for (const m of l.matchAll(MENTION)) expect(all, `${this.where}: "${l}" names "${m[0]}"`).toContain(m[0]);
  }
}

/** The foes that stand on a page, from the left, by the names it gives them: a number only where two of a kind stand, 1 for the first from the left. */
function standingOn(o: DelveObs, where: string): readonly (readonly [number, string])[] {
  if (o.inner.screen.view !== "encounter") return [];
  const stand = o.inner.screen.enemies.map((e) => ({ uid: e.uid as unknown as number, name: o.foes!.find((f) => f.uid === (e.uid as unknown as number))!.name }));
  const kind = (name: string): string => name.replace(/ \d+$/, "");
  for (const x of stand) {
    const twins = stand.filter((y) => kind(y.name) === kind(x.name));
    expect(x.name, `${where}: ${stand.map((y) => y.name).join(", ")}`).toBe(twins.length > 1 ? `${kind(x.name)} ${twins.indexOf(x) + 1}` : kind(x.name));
  }
  return stand.map((x) => [x.uid, x.name] as const);
}

/** A step of a fight: what its lines, its course lines and its next page name each foe. */
function stepIn(f: Names, before: DelveObs, after: DelveObs, log: readonly EventBlock[], lines: readonly string[], page: string | null, seen: Seen): void {
  const evs = events(log);
  for (const o of [before, after]) for (const x of o.foes ?? []) f.read(x.uid, x.line, "in the engine's names (DelveObs.foes)");
  const said = new Names(`${f.where}, a step`);
  for (const [uid, name] of standingOn(before, f.where)) said.read(uid, name, "on the page before");
  for (const e of evs) {
    if (e.e !== "mech" || e.about?.foe === undefined || e.told === undefined) continue;
    const named = foeOf(e.told, f.where);
    if (named === null) continue;
    f.read(e.about.foe as number, named, `in "${e.told}"`);
    seen.told++;
  }
  const arrived = evs.flatMap((e) => (e.e === "arrived" ? [e.enemy as number] : []));
  const arrives = lines.flatMap((l) => ARRIVES.exec(l)?.[1] ?? []);
  expect(arrives.length, `${f.where}: a line for each arrival (${lines.join(" | ")})`).toBe(arrived.length);
  arrived.forEach((uid, k) => said.read(uid, arrives[k]!, `in "${arrives[k]} arrives"`));
  const fell = evs.flatMap((e) => (e.e === "defeated" && e.how === "killed" ? [e.enemy as number] : []));
  const falls = lines.flatMap((l) => DEFEATED.exec(l)?.[1] ?? []);
  expect(falls.length, `${f.where}: a line for each fall (${lines.join(" | ")})`).toBe(fell.length);
  fell.forEach((uid, k) => said.read(uid, falls[k]!, `in "${falls[k]} is defeated"`));
  if (page !== null) {
    const drawn = new Names(`${f.where}, a page`);
    for (const [uid, name] of standingOn(after, f.where)) drawn.read(uid, name, "in the page's names");
    for (const [uid, name] of namedOn(page, "data-plate-of")) drawn.read(uid, name, "on its plate");
    for (const [uid, name] of namedOn(page, "data-figure-tip")) drawn.read(uid, name, "on its figure's hover");
    seen.plates++;
  }
  said.holds(lines);
  seen.lines += lines.length;
  // What the sweep meets: two of a kind standing, a foe come in mid-fight, a foe fallen with a twin in its fight.
  const standing = after.inner.screen.view === "encounter" ? after.inner.screen.enemies : [];
  if (standing.some((e) => standing.some((x) => x.uid !== e.uid && x.enemy === e.enemy))) seen.twins++;
  if (before.inner.screen.view === "encounter") seen.cameMid += arrived.length;
  const kinds = new Map([...(before.foes ?? []), ...(after.foes ?? [])].map((x) => [x.uid, x.enemy]));
  seen.twinFell += fell.filter((uid) => [...kinds].some(([u, k]) => u !== uid && k === kinds.get(uid))).length;
}

const inFight = (o: DelveObs): boolean => o.inner.screen.view === "encounter";

/** Plays on from `s` with the sim's greedy player until `fights` fights have ended, the run is over or `cap` Works are done. */
function play(s0: DelveState, where: string, fights: number, cap: number, seen: Seen): void {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  let s = s0;
  let f: Names | null = null;
  // The names and the lines, and nothing of what each card could do from there: `counted` is enough (2026-12-23).
  let o = engine.counted!(s);
  if (inFight(o)) {
    f = new Names(`${where} fight 1`);
    seen.fights++;
  }
  let ended = 0;
  let works = 0;
  while (ended < fights && works < cap && s.inner.screen.screen !== "over") {
    for (const key of player.next(s)) {
      const before = o;
      const r = engine.step(s, key);
      if (!r.ok) throw new Error(`${where}: ${key} refused: ${r.reason}`);
      const after = engine.counted!(r.state);
      o = after;
      if (f === null && inFight(after)) {
        f = new Names(`${where} fight ${ended + 1}`);
        seen.fights++;
      }
      if (f !== null) {
        const log = r.log as unknown as readonly EventBlock[];
        const lay = r.action.t === "lay" || r.action.t === "lift";
        stepIn(f, before, after, log, engine.narrate(r.log, before, after), lay || !inFight(after) ? null : render(r.state), seen);
        if (!lay) works++;
      }
      if (f !== null && !inFight(after)) {
        f = null;
        ended++;
      }
      s = r.state;
    }
  }
}

describe("one foe, one name through its fight (ADDENDUM-16 item 2)", () => {
  // A test a run and a test a fight, each with its own time: one test over them all ran out of its five minutes on a
  // loaded machine (2026-12-22). What they met is counted together, after them.
  const seen: Seen = { fights: 0, lines: 0, told: 0, plates: 0, twins: 0, cameMid: 0, twinFell: 0 };
  const RUNS = [0, 1, 2];
  const LATER = [...ACT_TWO.cases, ...ACT_THREE.cases].map((c: CaseDef, i) => ({ id: c.id as string, seed: 900 + i }));
  let played = 0;

  it.each(RUNS)("the log, the course's lines, each plate and each hover name every foe one way: dev seed %i's first four fights", (seed) => {
    play(pastFirstChoice(engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh)), `seed ${seed}`, 4, 300, seen);
    played++;
  });

  it.each(LATER)("the log, the course's lines, each plate and each hover name every foe one way: $id", ({ id, seed }) => {
    const deck = (game.content as unknown as { readonly starterDeck: readonly string[] }).starterDeck.map((c) => ({ card: c as never, upgraded: false, tier: 1 }));
    const inner = encounterState(game, { caseId: id as CaseId, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 300 }, seed);
    play({ inner, row: [] }, id, 1, 6, seen);
    played++;
  });

  it("and those fights meet twins, a foe that comes in mid-fight and a twin that falls", () => {
    expect(played, "every run and fight above ran (run the file whole)").toBe(RUNS.length + LATER.length);
    expect(seen.twins, "fights with twins standing").toBeGreaterThan(0);
    expect(seen.cameMid, "foes come in mid-fight").toBeGreaterThan(0);
    expect(seen.twinFell, "twins fallen").toBeGreaterThan(0);
    expect(seen.told, "course lines about a foe").toBeGreaterThan(0);
    console.log(`one name: ${seen.fights} fights, ${seen.lines} lines, ${seen.told} course lines about a foe, ${seen.plates} pages; ${seen.twins} steps with twins standing, ${seen.cameMid} foes come in mid-fight, ${seen.twinFell} twins fallen`);
  });

  // Every sign of a foe, on each thing it can be on: what the sweep's fights do not come to is held to the same words.
  it("each line of what a foe does names it first, or says what comes of a thing of hers", () => {
    const KINDS: Readonly<Record<FoeSign["kind"], true>> = { knocks: true, empties: true, fills: true, chips: true, piece: true, patched: true, gilds: true, closes: true, falls: true, sheds: true, jumps: true, stomps: true, trips: true, kicks: true, stands: true, frost: true, loosens: true, stone: true, breaks: true, lamp: true, spear: true, bite: true, snaps: true, pick: true, stops: true, ring: true, nears: true, cap: true, sticks: true, splits: true, rolls: true, digs: true, throws: true, gnaws: true, cracks: true, bursts: true, erupts: true, pushes: true, takes: true, eats: true, stretch: true, calls: true, raises: true, comes: true, shakes: true, turns: true, rounds: true, hands: true, gives: true, topples: true, lowers: true, past: true, opens: true, crumbles: true, steps: true, heaves: true, holds: true, sets: true, treads: true, beds: true, up: true, wakes: true, stirs: true, tunnels: true, spreads: true, burns: true, sparks: true, looms: true, blows: true };
    const ONS: readonly FoeSign["on"][] = [{ block: 0 }, { block: 0, to: 2 }, { card: 5 }, { light: 6 }, { foe: 1 }, { foe: 2 }];
    for (const kind of Object.keys(KINDS) as FoeSign["kind"][])
      for (const on of ONS)
        for (const n of [undefined, 0, 1, 8]) {
          const line = signText({ foe: 1, kind, on, ...(n === undefined ? {} : { n }) }, "Digger 1", () => "Drive Home", (uid) => `Digger ${uid}`);
          const named = foeOf(line, kind);
          if (named !== null) expect(named, line).toBe("Digger 1");
        }
  });

  // The step that wins a fight ends on the reward's page, which shows no foe, so a foe that comes in during it and falls
  // to the rest of the Work is on neither page: the log names it as the fight would. The iron vein's fight (a Lake Eel
  // and a Crawler, a second Lake Eel into the room they leave), against two hails: the first fells both, the second the
  // eel that came in between them. Read from the steps' pages alone it had no number, no twin standing as it came. Every
  // foe has 1 health, so no change of a foe's numbers moves the test (2026-12-22).
  it("a foe that comes in and falls in the step that wins the fight is named as its fight names it", () => {
    const frail: typeof game = { ...game, content: { ...game.content, enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([id, e]) => [id, { ...e, hp: 1 }])) } };
    const deck = (["hail", "hail"] as const).map((k) => ({ card: kindId(k) as never, upgraded: true, tier: 3 }));
    const opened = encounterState(frail, { caseId: "delve_a2_iron" as CaseId, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 200 }, 3);
    const before = engine.observe({ inner: opened, row: [] });
    expect(before.foes?.map((f) => f.name), "the fight's names before the Work").toEqual(["Lake Eel", "Crawler"]);
    const r = step(frail, cloneState(opened), { t: "endTurn", payload: "1@0,2@1" }, { events: true });
    if (!r.ok) throw new Error("the Work is refused");
    const after = engine.observe({ inner: r.state, row: [] });
    expect(after.inner.screen.view, "the Work wins the fight").toBe("reward");
    const evs = events(r.events);
    expect(evs.filter((e) => e.e === "arrived").map((e) => e.enemy as number), "the second Lake Eel comes in").toEqual([3]);
    expect(evs.some((e) => e.e === "defeated" && (e.enemy as number) === 3), "and falls in the same Work").toBe(true);
    const lines = engine.narrate(r.events as never, before, after);
    expect(lines).toContain("Lake Eel is defeated.");
    expect(lines.some((l) => l.startsWith("Lake Eel 2 arrives (")), lines.join("\n")).toBe(true);
    expect(lines).toContain("Lake Eel 2 is defeated.");
  });
});
