// One foe, one name (ADDENDUM-16 item 2, 2026-12-20). The Mac's browser check of the hosted f3793bc54: "Starving Wolf
// takes 5. Starving Wolf 2 snaps back at you." of one wolf. The course named a foe with its number always; the log
// numbered it only while a twin stood on the step's pages, so a wolf lost its number once its twin fell; the plates and
// the figures' hovers numbered none, so two wolves standing were both "Starving Wolf". Each now reads the fight's own
// names (mechanics/course/names.ts).
//
// Held here, on real fights: dev-seed runs through their fights, and every fight of the King's Stair and the Old Country
// from its start (their foes call others in). In each fight, from its first line to its last, every reader that names a
// foe names it one way: the course's lines about it, the log's arrivals and falls, its plate and its figure's hover; no
// two foes share a name; and each foe a line of the log names is one of the fight's names. The sweep must meet twins,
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
import { kindId } from "../../mechanics/course/kinds.ts";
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

/** One fight's names as its readers have given them, the first reading of each foe its name for the fight. */
class Fight {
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

  /** No two foes under one name, and each foe a line names is one of the fight's. */
  holds(lines: readonly string[]): void {
    const all = [...this.names.values()];
    expect(new Set(all).size, `${this.where}: two foes share a name (${all.join(", ")})`).toBe(all.length);
    for (const l of lines) for (const m of l.matchAll(MENTION)) expect(all, `${this.where}: "${l}" names "${m[0]}"`).toContain(m[0]);
  }
}

/** A step of a fight: what its lines, its course lines and its next page name each foe. */
function stepIn(f: Fight, before: DelveObs, after: DelveObs, log: readonly EventBlock[], lines: readonly string[], page: string | null, seen: Seen): void {
  const evs = events(log);
  for (const o of [before, after]) for (const x of o.foes ?? []) f.read(x.uid, x.name, "in the fight's names (DelveObs.foes)");
  for (const e of evs) {
    if (e.e !== "mech" || e.about?.foe === undefined || e.told === undefined) continue;
    // The first foe it names is the one it is about; a line on her own things ("The stone on block 1 breaks.") names none.
    const named = e.told.match(MENTION)?.[0];
    if (named === undefined) continue;
    f.read(e.about.foe as number, named, `in "${e.told}"`);
    seen.told++;
  }
  const arrived = evs.flatMap((e) => (e.e === "arrived" ? [e.enemy as number] : []));
  const arrives = lines.flatMap((l) => ARRIVES.exec(l)?.[1] ?? []);
  expect(arrives.length, `${f.where}: a line for each arrival (${lines.join(" | ")})`).toBe(arrived.length);
  arrived.forEach((uid, k) => f.read(uid, arrives[k]!, `in "${arrives[k]} arrives"`));
  const fell = evs.flatMap((e) => (e.e === "defeated" && e.how === "killed" ? [e.enemy as number] : []));
  const falls = lines.flatMap((l) => DEFEATED.exec(l)?.[1] ?? []);
  expect(falls.length, `${f.where}: a line for each fall (${lines.join(" | ")})`).toBe(fell.length);
  fell.forEach((uid, k) => f.read(uid, falls[k]!, `in "${falls[k]} is defeated"`));
  if (page !== null) {
    for (const [uid, name] of namedOn(page, "data-plate-of")) f.read(uid, name, "on its plate");
    for (const [uid, name] of namedOn(page, "data-figure-tip")) f.read(uid, name, "on its figure's hover");
    seen.plates++;
  }
  f.holds(lines);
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
  let f: Fight | null = null;
  let o = engine.observe(s);
  if (inFight(o)) {
    f = new Fight(`${where} fight 1`);
    seen.fights++;
  }
  let ended = 0;
  let works = 0;
  while (ended < fights && works < cap && s.inner.screen.screen !== "over") {
    for (const key of player.next(s)) {
      const before = o;
      const r = engine.step(s, key);
      if (!r.ok) throw new Error(`${where}: ${key} refused: ${r.reason}`);
      const after = engine.observe(r.state);
      o = after;
      if (f === null && inFight(after)) {
        f = new Fight(`${where} fight ${ended + 1}`);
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
  it("the log, the course's lines, each plate and each hover name every foe one way, on dev-seed runs and the later acts' fights", () => {
    const seen: Seen = { fights: 0, lines: 0, told: 0, plates: 0, twins: 0, cameMid: 0, twinFell: 0 };
    for (const seed of [0, 1, 2]) play(pastFirstChoice(engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh)), `seed ${seed}`, 4, 300, seen);
    const later: readonly CaseDef[] = [...ACT_TWO.cases, ...ACT_THREE.cases];
    const deck = (game.content as unknown as { readonly starterDeck: readonly string[] }).starterDeck.map((c) => ({ card: c as never, upgraded: false, tier: 1 }));
    later.forEach((c, i) => {
      const inner = encounterState(game, { caseId: c.id as CaseId, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 300 }, 900 + i);
      play({ inner, row: [] }, c.id, 1, 6, seen);
    });
    expect(seen.twins, "fights with twins standing").toBeGreaterThan(0);
    expect(seen.cameMid, "foes come in mid-fight").toBeGreaterThan(0);
    expect(seen.twinFell, "twins fallen").toBeGreaterThan(0);
    expect(seen.told, "course lines about a foe").toBeGreaterThan(0);
    console.log(`one name: ${seen.fights} fights, ${seen.lines} lines, ${seen.told} course lines about a foe, ${seen.plates} pages; ${seen.twins} steps with twins standing, ${seen.cameMid} foes come in mid-fight, ${seen.twinFell} twins fallen`);
  });

  // The step that wins a fight ends on the reward's page, which shows no foe, so a foe that comes in during it and falls
  // to the rest of the Work is on neither page: the log names it as the fight would. The King's Stair's midpoint (a Stair
  // Watch and a Crawler, a second Crawler when the room is cleared), against raised hails and sledges: a first Work of
  // one card, then one that fells both, and the second Crawler comes in and falls in it. Read from the steps' pages
  // alone it was "Crawler", no twin standing as it came, where the fight's first Crawler was "Crawler 2".
  it("a foe that comes in and falls in the step that wins the fight is named as its fight names it", () => {
    const deck = (["sledge", "hail", "hail", "sledge", "pick", "mattock", "chisel", "chisel"] as const).map((k) => ({ card: kindId(k) as never, upgraded: true, tier: 3 }));
    const opened = encounterState(game, { caseId: "delve_a2_lamp" as CaseId, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 200 }, 337);
    const first = step(game, cloneState(opened), { t: "endTurn", payload: "7@1" }, { events: true });
    if (!first.ok) throw new Error("the first Work is refused");
    const s: DelveState = { inner: first.state, row: [] };
    const before = engine.observe(s);
    expect(before.foes?.map((f) => f.name), "the fight's names before the Work").toEqual(["Stair Watch", "Crawler 2"]);
    const r = step(game, cloneState(s.inner), { t: "endTurn", payload: "7@0,2@1,5@2,3@3,8@4" }, { events: true });
    if (!r.ok) throw new Error("the second Work is refused");
    const after = engine.observe({ inner: r.state, row: [] });
    expect(after.inner.screen.view, "the Work wins the fight").toBe("reward");
    const evs = events(r.events);
    expect(evs.filter((e) => e.e === "arrived").map((e) => e.enemy as number), "the second Crawler comes in").toEqual([3]);
    expect(evs.some((e) => e.e === "defeated" && (e.enemy as number) === 3), "and falls in the same Work").toBe(true);
    const lines = engine.narrate(r.events as never, before, after);
    expect(lines.filter((l) => /\bCrawler\b/.test(l) && !/\bCrawler [23]\b/.test(l)), lines.join("\n")).toEqual([]);
    expect(lines.some((l) => l.startsWith("Crawler 3 arrives (")), lines.join("\n")).toBe(true);
    expect(lines).toContain("Crawler 3 is defeated.");
  });
});
