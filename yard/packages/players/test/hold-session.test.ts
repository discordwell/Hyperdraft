// A run of HOLD FAST as a language model plays it (bin/hold-session.ts, src/hold). The game's folder lies on its lead's branch: where
// it is not there, there is nothing to play.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { openDoor } from "../../sim/src/doors/hold.ts";
import { testDir } from "../../tmp/src/test.ts";
import { withDoes } from "../src/hold/does.ts";
import { inFight, openHold } from "../src/hold/game.ts";
import type { Fight, Hold, RunState } from "../src/hold/game.ts";
import type { HoldPage } from "../src/hold/page.ts";
import { play, splitCommands, summarize } from "../src/hold/play.ts";
import { holdPage } from "../src/hold/page-of.ts";
import type { Line } from "../src/hold/store.ts";
import { tell } from "../src/hold/tell.ts";
import { look } from "../src/hold/tools.ts";
import { idOf, offersOn, read } from "../src/hold/words.ts";
import { keepApart } from "./apart.ts";

const GAME = new URL("../../../games/viviston/", import.meta.url);
const root = testDir("yard-hold-");
keepApart();
/** The command with `args`: how it ended, and what it said; `out` without what went to stderr, where Node has warnings of its own. */
function hold(command: string, run: string, ...args: string[]): { readonly ok: boolean; readonly said: string; readonly out: string } {
  const r = spawnSync("node", [fileURLToPath(new URL("../bin/hold-session.ts", import.meta.url)), command, "--dir", join(root, run), ...args], { encoding: "utf8" });
  return { ok: r.status === 0, said: r.stdout + r.stderr, out: r.stdout };
}

const pilotOf = async (seed: number): Promise<(s: RunState) => string> => ((await import(new URL("players/run.ts", GAME).href)) as { pilot(p: undefined, id: string, seed: number): (s: RunState) => string }).pilot(undefined, "QUICK", seed);
const pageOf = (h: Hold, s: RunState): HoldPage => holdPage(h, s, { all: true });
/** The states of a run, each with what is done there. `noise`: of a hundred acts so many are any that can be done, which leads to boards that good play does not come to. */
async function* walk(h: Hold, seed: number, noise = 0, from = h.run.newRun({ seed, difficulty: "hard" })): AsyncGenerator<{ readonly s: RunState; readonly key: string }> {
  const choose = await pilotOf(seed);
  let s = from;
  for (let i = 0; h.run.ended(s) === null; i++) {
    const any = h.run.legal(s).filter((a) => a.key !== "f:end"), key = (i * 7919) % 100 < noise && any.length > 0 ? any[(i * 104729) % any.length]!.key : choose(s), r = h.run.step(s, key);
    yield { s, key };
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
}
/** The battle over the city as it begins against Talok, for one who is as the run began: few runs come to it, and none of them soon. */
function battle(h: Hold): RunState {
  const s: RunState = { ...h.run.newRun({ seed: 13, difficulty: "hard" }), act: 3, lights: 25, asks: [] }, rank = "boss", group = "talok";
  const fight = h.book.door.start({ ...h.meetingOf(h.book, s, rank, group, { blood: s.blood, lights: s.lights, day: s.day }), seed: 13 });
  return { ...s, place: { at: "fight", rank, group, fight } };
}
/** Every third state of a run. */
async function* someOf(h: Hold, seed: number): AsyncGenerator<RunState> {
  let i = 0;
  for await (const { s } of walk(h, seed)) if (i++ % 3 === 0) yield s;
}
/** The state after an act. */
function after(h: Hold, s: RunState, key: string): Extract<ReturnType<Hold["run"]["step"]>, { ok: true }> {
  const r = h.run.step(s, key);
  if (!r.ok) throw new Error(r.why);
  return r;
}

describe.skipIf(!existsSync(new URL("fight/engine.ts", GAME)))("a model's run of HOLD FAST", () => {
  // Promise: whatever can be done has words of its own on the screen, and a run played in nothing but them comes to its end (2026-12-25).
  it("can be played to its end in the screen's words", async () => {
    const h = await openHold(), seed = 13, meta = { game: "viviston", seed, difficulty: "hard", knows: "page" } as const, choose = await pilotOf(seed), lines: Line[] = [], lost: string[] = [];
    let s = h.run.newRun(meta), fights = 0;
    while (h.run.ended(s) === null) {
      const offers = offersOn(h, s), key = choose(s), words = offers.find((o) => o.key === key)!.words;
      for (const o of offers) { const r = read(offers, o.words, false); if (!r.ok || r.offer.key !== o.key) lost.push(`${o.key}: ${o.words}`); }
      // A look can be had at every step: at those of the first fight, and at each that has only the end of a won fight before it.
      const f = inFight(s);
      if (f !== null && (fights === 0 || h.book.door.won(f))) expect((await look(h, s, [words])).join("\n")).toContain(words);
      const done = play(h, { meta, lines, state: s }, splitCommands(words));
      expect(done.lines.map((l) => l.key)).toEqual([key]);
      // The last ship but one leaves its place to the last one in the same step.
      if (f !== null && (inFight(done.state) === null || done.state.place.group !== s.place.group)) fights++;
      lines.push(...done.lines);
      s = done.state;
      expect([...done.lines.flatMap((l) => l.happened), tell(holdPage(h, s))].join("\n")).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(lost).toEqual([]);
    expect(summarize(h, meta, lines, 0)).toMatchObject({ result: h.run.ended(s), fights: { length: fights } });
  }, 120_000);

  // The battle over the city has acts of its own, and Swarmers are sent. Regression (2026-12-28): there neither look nor --does said
  // anything but a stack trace, for what Talok notes of his aim was dealt anew as if he kept it back.
  it("has words, does and look for the battle over the city", async () => {
    const h = await openHold(), s = battle(h), offers = offersOn(h, s), sent = offers.filter((o) => o.words.startsWith("Swarmers: to "));
    expect(sent.map((o) => read(offers, o.words, false))).toEqual(sent.map((offer) => ({ ok: true, offer })));
    expect(sent.length).toBeGreaterThan(0);
    const { acts } = await withDoes(h, s, holdPage(h, s)), [{ words }] = sent as [(typeof sent)[number]];
    expect(acts.filter((a) => a.does === undefined)).toEqual([]);
    expect((await look(h, s, [words])).join("\n")).toContain(words);
  }, 60_000);

  // Promise: the data gives away nothing that the page hides: with the seed, the deck's order, the dice and what ships keep back made
  // otherwise it is the same to the letter, with --does too; and a blow's number is the one that its ship's sentence says (2026-12-25).
  // So it is with other ships at the stops ahead, wherever the game's own chart looks the same with them, and no stop has the name of one
  // that waits there or is locked up there (the map tells no more than how many wait and whose they are, since 2026-12-27).
  it("has nothing in its data that is hidden, and the same numbers as the screen", async () => {
    const h = await openHold(), { door } = await openDoor(), wrong: string[] = [];
    const groups = Object.entries(h.book.groups), foesOf = (id: string, s: RunState): readonly string[] => h.groupOn(h.book.groups[id]!, s.difficulty).foes, chartOf = (s: RunState): string => JSON.stringify(h.run.observe(s).chart);
    /** The run with another group at each stop ahead whose ships are not told, and another ship at the end of the acts to come. */
    const others = (s: RunState): RunState => {
      let to: RunState = { ...s, bosses: s.bosses.map((id, i) => (i < s.act ? id : groups.find(([other, g]) => g.act === i + 1 && g.rank === "boss" && other !== id)![0])) };
      for (const stop of s.chart.stops) {
        if (stop.group === null || stop.kind === "boss" || s.been.includes(stop.id) || s.at === stop.id) continue;
        const { act, rank } = h.book.groups[stop.group]!;
        for (const [group] of groups.filter(([id, g]) => g.act === act && g.rank === rank && id !== stop.group)) {
          const as: RunState = { ...to, chart: { ...to.chart, stops: to.chart.stops.map((x) => (x.id === stop.id ? { ...x, group } : x)) } };
          if (chartOf(as) !== chartOf(s)) continue;
          to = as;
          swapped++;
          break;
        }
      }
      return to;
    };
    let swapped = 0;
    const deal = (f: Fight, n: number): Fight => door.might(f as unknown as Parameters<typeof door.might>[0], n) as unknown as Fight;
    let n = 0;
    for await (const s of someOf(h, 13)) {
      const { fight, since } = s.place, page = pageOf(h, s);
      const other: RunState = { ...others(s), dice: { ...s.dice, seed: 99 }, place: { ...s.place, ...(fight === undefined ? {} : { fight: deal(fight, 7) }), ...(since === undefined ? {} : { since: { ...since, from: deal(since.from, 7) } }) } };
      if (JSON.stringify(pageOf(h, other)) !== JSON.stringify(page)) wrong.push(`the data of ${page.at.place} hangs on what is hidden`);
      for (const stop of page.map?.stops ?? []) {
        const { group = null, kind } = s.chart.stops.find((x) => x.id === stop.id)!, says = JSON.stringify({ ...stop, returns: undefined });
        if (group === null || kind === "boss") continue;
        const strangers = Object.keys(h.book.people).filter((id) => !s.people.some((p) => p.id === id));
        for (const id of [group, ...foesOf(group, s), ...strangers]) if (says.includes(h.tongue.name(id))) wrong.push(`${stop.id} tells of ${h.tongue.name(id)}`);
      }
      if (page.at.place !== "fight") continue;
      if (n++ % 10 === 0 && JSON.stringify(await withDoes(h, other, page)) !== JSON.stringify(await withDoes(h, s, page))) wrong.push("--does hangs on what is hidden");
      for (const { name, move, next } of page.at.foes) for (const m of [move, next]) {
        if (m?.is !== "meant") continue;
        const said = [...m.says.matchAll(/\d+(?:\.\d+)?/g)].map(Number);
        for (const { damage } of [...(m.hits ?? []), ...(m.coming ?? [])]) if (!said.includes(damage)) wrong.push(`${name}: a blow of ${damage}, and "${m.says}"`);
      }
    }
    expect([...new Set(wrong)]).toEqual([]);
    expect(Math.min(n, swapped)).toBeGreaterThan(20);
  }, 120_000);

  // Promise: what the page says of the end of a turn is what comes: the blood, each ship's hull, how many new hands, whether that wins and
  // what is yours then; and a trade takes what it says (found 2026-12-26: the wreck of a ship that breaks then was not among it, spent
  // hands were counted twice, what a ship had put off was left out, and in a fight the lights were those of the morning).
  // And a caught ship that comes loose by itself is told a turn ahead, with the grip that is wanted then (found 2026-12-26 beside the page).
  // In the battle over the city the lights are told too, and what the Swarmers hold is told apart from hands and lines.
  it("tells the end of a turn as it comes", async () => {
    const h = await openHold(), wrong: string[] = [], met = { won: 0, trades: 0, loose: 0, battle: 0 };
    for (const [seed, noise, from] of [[1, 5], [6, 5], [19, 5], [13, 0, battle(h)]] as const) for await (const { s, key } of walk(h, seed, noise, from)) {
      const { at, run } = pageOf(h, s), is = (what: string, told: unknown, came: unknown): void => { if (JSON.stringify(told) !== JSON.stringify(came)) wrong.push(`${seed}, turn ${at.place === "fight" ? at.turn : "none"}: ${what}: told ${JSON.stringify(told)}, came ${JSON.stringify(came)}`); };
      if (run.largerAt !== undefined && run.largerAt.lights >= run.lights) wrong.push(`${seed}: blows get larger with ${run.largerAt.lights} lights left, and there are ${run.lights}`);
      for (const { act, price } of at.place === "map" ? at.offers ?? [] : []) {
        met.trades++;
        is("a trade", price, run.money! - pageOf(h, after(h, s, act!.replace(/:$/, "")).state).run.money!);
      }
      for (const { id, name, held } of at.place === "fight" ? at.foes : []) is(`the line on ${name}`, held?.line ?? 0, inFight(s)!.foes.find((x) => x.id === id)!.memo["lines"] ?? 0);
      if (at.place !== "fight" || key !== "f:end") continue;
      const { state, events } = after(h, s, key), then = pageOf(h, state), { endNow: end, wins } = at, inside = events.flatMap((e) => (e.e === "fight" ? [e["event"] as { readonly t: string }] : [])), won = inside.some((e) => e.t === "won");
      is("the fight is won", wins !== undefined, won);
      is("death", end.dies === true, inside.some((e) => e.t === "lost"));
      if (won) met.won++;
      if (won && then.at.place !== "fight" && then.at.place !== "over") is("what is yours", [...wins!.keeps].sort(), [...Array.from({ length: then.run.money! }, () => "Container"), ...("wrecks" in then.at ? then.at.wrecks ?? [] : []).map((w) => `Wreck of ${w.name}`)].sort());
      if (won || end.dies === true || then.at.place !== "fight") continue;
      const draws = inside.filter((e) => e.t === "draw").length, there = then.at.foes;
      if (draws < end.draws!.least || draws > end.draws!.most) is("new hands", end.draws, draws);
      is("blood", end.health, then.run.health);
      if (at.battle !== undefined) {
        met.battle++;
        is("the lights", at.battle.lightsThen, then.run.lights);
      }
      for (const x of at.foes) {
        const now = there.find((y) => y.id === x.id), [, pull, grip] = /grip (\d+) holds it then, and your hands will have (\d+)/.exec(x.loosens ?? "") ?? [];
        if (x.loosens !== undefined) is(`${x.name} comes loose`, true, now !== undefined && now.caught === undefined);
        if (pull === undefined) continue;
        met.loose++;
        is(`the grip on ${x.name}`, [Number(pull), Number(grip)], [now?.pull, now?.held?.grip ?? 0]);
      }
      is("hulls", (end.foes ?? []).map((x) => [x.id, x.hull]), (end.foes ?? []).map((x) => [x.id, there.find((y) => y.id === x.id)?.health.now]));
    }
    expect(wrong).toEqual([]);
    expect(Math.min(met.won, met.trades, met.loose, met.battle)).toBeGreaterThan(0);
  }, 120_000);

  // Found 2026-12-26 beside the page: what a ship took in this run, how many quiet turns are left and how a bet stands were on the board alone.
  it("says what a ship owes, and how it stands with those aboard", async () => {
    const h = await openHold(), of = (s: RunState): string => tell(pageOf(h, s));
    for await (const { s } of walk(h, 13)) {
      if (inFight(s) === null) continue;
      const to = structuredClone(s), { fight } = to.place as unknown as { fight: { turn: number; people: { id: string }[]; notes: Record<string, unknown>; foes: { memo: Record<string, unknown> }[] } };
      Object.assign(fight, { people: [{ id: "ifeoma" }, { id: "sunny" }] });
      fight.foes[0]!.memo["blood"] = 6;
      const line = structuredClone(to), at = line.place as unknown as { fight: { people: { id: string }[]; foes: { memo: Record<string, unknown> }[] } };
      at.fight.people.push({ id: "ulla" });
      at.fight.foes[0]!.memo["lines"] = 2;
      expect(of(line)).toMatch(/no hand on it, grip on it 2: a line \(2\)/);
      expect(of(to)).toMatch(/It took 6 blood from you in this run\. You get \d+ back when it breaks\./);
      expect(of(to)).toMatch(/Ifeoma: \d quiet turns left\. Sunny's bet: win by turn \d+\./);
      Object.assign(fight, { turn: 30, notes: { ...fight.notes, "ifeoma.had": 9 } });
      expect(of(to)).toMatch(/Ifeoma: no quiet turns left\. Bet lost\./);
      expect(of(s)).not.toMatch(/You get \d+ back|quiet turns left|Sunny's bet/);
      return;
    }
    throw new Error("no fight");
  });

  // Promise: --does says of an act that shows something hidden that it can't be taken back, of a ship what it does then and no bay that it
  // keeps back, and of none that it does nothing more when it catches a ship, lets one loose or changes what stands before a bay. Whoever
  // passes over the acts that are `alike` loses no choice (found 2026-12-26: taking hold of the Ambush could not be taken back and nothing
  // said so; containers of a bay that no listed act names were passed over).
  it("says what an act changes, and which acts come to the same", async () => {
    const h = await openHold(), wrong: string[] = [], met = { shows: 0, alike: 0 };
    let n = 0;
    /** The page after an act, without the numbers by which like things are told apart. */
    const face = ({ at }: HoldPage): string => {
      const bare = (x: unknown): string => JSON.stringify(x).replace(/\b[ck]\d+\b/g, "#");
      return at.place !== "fight" ? bare(at) : bare([at.foes, at.hand, at.space?.map(bare).sort(), at.bays.map(({ free, inside, ...rest }) => [rest, free?.length, inside?.map((x) => x.n).sort()])]);
    };
    const stands = (s: RunState): string => ((f) => (f === null ? "" : ((ask) => JSON.stringify([f.foes.map((x) => [x.id, ask.caught(x.id)]), f.wounds.map((_, r) => ask.front(r))]))(h.book.door.ask(f))))(inFight(s));
    for (const seed of [14, 15, 17]) for await (const { s } of walk(h, seed, 15)) {
      if (inFight(s) === null || s.asks.length > 0 || n++ % 4 !== 0) continue;
      const { acts } = await withDoes(h, s, holdPage(h, s)), faces = new Map<string, string>();
      const faceOf = (id: string): string => { if (!faces.has(id)) faces.set(id, face(holdPage(h, after(h, s, id).state))); return faces.get(id)!; };
      for (const { id, says, does = [], ends, alike } of acts) {
        const [, verb, who] = id.split(":"), { state, reveals } = after(h, s, id);
        if (reveals && ends === undefined && inFight(state) !== null && state.place.group === s.place.group) {
          met.shows++;
          if (!does.some((x) => x.includes("taken back"))) wrong.push(`${says}, which can't be taken back: ${does.join(" ")}`);
        }
        const told = does.flatMap((x) => / (?:means to do something else now|comes loose\. This turn): (.*)$/.exec(x)?.[1] ?? []), { at } = holdPage(h, state);
        if (!reveals && at.place === "fight") for (const x of told) if (!at.foes.some((f) => f.move.says === x)) wrong.push(`${says}: no ship does this then: ${x}`);
        // Putting something before a bay and taking back what a hand did are those very changes.
        if (ends === undefined && verb !== "put" && verb !== "back" && does.includes("Nothing more than it says.") && stands(state) !== stands(s)) wrong.push(`${says}: ${does.join(" ")}`);
        if (alike !== true) continue;
        met.alike++;
        const listed = acts.filter((a) => a.alike !== true && a.id.startsWith(`f:${verb}:`)), near = (a: { readonly id: string }): boolean => a.id.startsWith(`f:${verb}:${who}:`);
        if (![...listed.filter(near), ...listed.filter((a) => !near(a))].some((a) => faceOf(a.id) === faceOf(id))) wrong.push(`${says}: nothing on the list comes to the same`);
      }
    }
    expect([...new Set(wrong)]).toEqual([]);
    expect(Math.min(met.shows, met.alike)).toBeGreaterThan(0);
  }, 120_000);

  // Promise: an id in the data is one command, and is done as that act or refused, whatever was done before it in the same call (2026-12-25).
  it("does an act that is sent by its id as that act or not at all", async () => {
    const h = await openHold(), wrong: string[] = [];
    let n = 0;
    for await (const s of someOf(h, 13)) {
      const ids = pageOf(h, s).acts.map((a) => a.id), by = (i: number): string => ids[(i * 7919) % ids.length]!, meta = { game: "viviston", seed: 13, difficulty: "hard", knows: "page" } as const;
      for (const [one, two] of Array.from({ length: 6 }, () => [by(n++), by(n++)] as const)) {
        const { lines, stop, left } = play(h, { meta, lines: [], state: s }, splitCommands(`${one}; ${two}`)), did = lines.map((l) => idOf(l.key));
        const rest = stop === null ? [] : stop.refused ? [stop.command, ...left] : left;
        if (did[0] !== one || [...did, ...rest].join(" ") !== `${one} ${two}`) wrong.push(`${one}; ${two}: did ${did.join(", ")}, not done ${rest.join(", ")}`);
      }
    }
    expect(wrong).toEqual([]);
    hold("new", "d", "--seed", "13", "--hard");
    const { did, stopped, page } = JSON.parse(hold("act", "d", "--json", "go:s99; down:1; nobody:").out);
    expect({ did, stopped }).toEqual({ did: [], stopped: { command: "go:s99", refused: true, why: expect.any(String), notDone: ["down:1", "nobody:"] } });
    expect(page).toMatchObject({ line: 0, at: { place: "map" } });
  }, 120_000);

  // Promise: whatever the page takes back, the session does, and an undone step is no part of the run (reported 2026-12-25: a wrong throw stood).
  it("takes back what was done last, as the page's Undo does, and not the end of a turn", () => {
    hold("new", "c", "--seed", "13", "--hard", "--knows", "page");
    const lines = (): Line[] => readFileSync(join(root, "c", "log.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Line);
    for (let i = 0; i < 9 && !hold("show", "c").said.includes("Your hands ("); i++) hold("act", "c", "1");
    const before = hold("show", "c").said, stood = lines().length;
    const grabbed = hold("act", "c", "1").said, words = lines().at(-1)!.words;
    expect(grabbed).toContain(`"undo" takes back "${words}"`);
    hold("act", "c", "undo");
    const rest = (screen: string): string => screen.replace(/^After line \d+ of the log\./, "");
    expect(rest(hold("show", "c").said)).toBe(rest(before));
    expect(lines()).toHaveLength(stood + 2);
    hold("act", "c", "End the turn");
    expect(hold("act", "c", "undo").said).toContain("Not done");
    expect(JSON.parse(hold("summary", "c").out)).toMatchObject({ fights: [{ turns: 2, result: "in progress" }] });
  }, 60_000);

  // As with the games on our core (cli.test.ts): with the seed anybody can begin the same run beside it and see what comes (2026-12-25).
  it("leaves nothing in the player's folder, and says nothing, that tells what comes", () => {
    const said = [["new", "--seed", "424242", "--hard", "--knows", "page"], ["show", "--all"], ["show", "--json"], ["act", "1; End the turn"], ["act", "--json", "--does", "undo"], ["act", "no such thing"], ["look"], ["summary"]].map(([verb, ...rest]) => hold(verb!, "a", ...rest));
    expect(said.map((x) => x.ok)).toEqual(said.map(() => true));
    const dir = join(root, "a"), files = readdirSync(dir);
    expect(files.sort()).toEqual(["log.jsonl", "rejects.jsonl", "session.json"]);
    for (const text of [...said.map((x) => x.said), ...files.map((f) => readFileSync(join(dir, f), "utf8"))]) expect(text).not.toMatch(/424242|"dice"/);
  }, 60_000);

  // Promise: half of the runs are played without the two tools, and there they answer nothing (2026-12-25).
  it("refuses look and weigh to a run that is played without them", () => {
    hold("new", "b", "--seed", "5", "--hard", "--knows", "none");
    for (const verb of ["look", "weigh"]) expect(hold(verb, "b")).toMatchObject({ ok: false, said: expect.stringContaining("without look and weigh") });
  }, 60_000);
});
