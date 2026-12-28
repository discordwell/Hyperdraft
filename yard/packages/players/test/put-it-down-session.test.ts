// A run of PUT IT DOWN as a language model plays it (bin/put-it-down-session.ts, src/pid). The game's folder lies on its lead's branch: where
// it is not there, there is nothing to play.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { splitCommands } from "../src/hold/play.ts";
import { inFight, newRun, openPid } from "../src/pid/game.ts";
import type { Body, Fight, Pid, RunState } from "../src/pid/game.ts";
import { play, summarize } from "../src/pid/play.ts";
import { withDoes } from "../src/pid/does.ts";
import { begun, openKit } from "../src/pid/fights.ts";
import { pidPage } from "../src/pid/page-of.ts";
import { stateOf } from "../src/pid/store.ts";
import type { Way } from "../src/pid/store.ts";
import { tell } from "../src/pid/tell.ts";
import { look, weigh } from "../src/pid/tools.ts";
import { offersOn, readOf } from "../src/pid/words.ts";
import { keepApart } from "./apart.ts";

const GAME = new URL("../../../games/put-it-down/", import.meta.url);
const root = testDir("yard-pid-");
keepApart();
/** The command with `args`: how it ended, what it said, and what of that is its answer: Node may write a warning of its own beside it. */
function pid(command: string, run: string, ...args: string[]): { readonly ok: boolean; readonly said: string; readonly out: string } {
  const r = spawnSync("node", [fileURLToPath(new URL("../bin/put-it-down-session.ts", import.meta.url)), command, "--dir", join(root, run), ...args], { encoding: "utf8" });
  return { ok: r.status === 0, said: r.stdout + r.stderr, out: r.stdout };
}

const screenOf = (p: Pid, way: Way, all: boolean): string => tell(pidPage(p, way, { all }));
/** A run by the quick player: from the street, from the door of the lift, once for each of its two ways, or from the page after it. */
async function* walk(p: Pid, from: string, seed: number): AsyncGenerator<Way> {
  const { crew } = (await import(new URL("players/run.ts", GAME).href)) as { crew: { looks(seed: number): (s: RunState) => string } }, { engine } = (await import(new URL("client/engine.ts", GAME).href)) as { engine: { starts: Readonly<Record<string, (seed: number) => RunState>> } };
  const choose = crew.looks(seed);
  let way: Way = { difficulty: "hard", start: engine.starts[from]?.(seed) ?? newRun(p, { seed, difficulty: "hard" }), steps: [] };
  while (p.run.ended(stateOf(way)) === null) {
    yield way;
    const key = choose(stateOf(way));
    way = play(p, way, [offersOn(p, way).find((o) => o.key === key)!.id], 1).way;
  }
}
/** The same page over another truth: other luck, the other of the morning's two last fights, and in a fight another pile and other boys. */
function twin(s: RunState): RunState {
  const t = structuredClone(s) as any, { fight } = t.place;
  Object.assign(t, { dice: { ...t.dice, seed: t.dice.seed + 99 }, boss: t.boss === "lift" ? "step" : t.boss === "step" ? "lift" : t.boss });
  if (fight !== undefined) { fight.dice = { seed: 99, rolled: {} }; fight.draw.reverse(); for (const w of fight.who) if (w.plan?.do !== "run" && w.plan?.do !== "jump") w.n++; }
  return t;
}

describe.skipIf(!existsSync(new URL("fight/door.ts", GAME)))("a model's run of PUT IT DOWN", () => {
  // Promise: whatever can be done has words of its own on the screen, and a run played in nothing but them comes to its end (2026-12-25).
  // The quick player seldom comes as far as the lift, so he plays from its door too, once for each of its two ways, and from the page after it and the door of the corner.
  it.each(["the street", "lift", "step", "seam", "corner"])("can be played to its end in the screen's words, from %s", async (from) => {
    const p = await openPid(), seed = 8, { crew } = (await import(new URL("players/run.ts", GAME).href)) as { crew: { looks(seed: number): (s: RunState) => string } };
    const { engine } = (await import(new URL("client/engine.ts", GAME).href)) as { engine: { starts: Readonly<Record<string, (seed: number) => RunState>> } };
    const choose = crew.looks(seed), lost: string[] = [];
    let way: Way = { difficulty: "hard", start: engine.starts[from]?.(seed) ?? newRun(p, { seed, difficulty: "hard" }), steps: [] }, line = 0, fights = 0;
    while (p.run.ended(stateOf(way)) === null) {
      const s = stateOf(way), offers = offersOn(p, way), key = choose(s), words = offers.find((o) => o.key === key)!.words;
      for (const o of offers) for (const typed of [o.words, o.id]) { const r = readOf(offers, typed, false); if (!r.ok || r.offer.key !== o.key) lost.push(`${o.key}: ${typed}`); }
      const done = play(p, way, splitCommands(words), line + 1);
      expect(done.lines.map((l) => l.key)).toEqual([key]);
      if (inFight(p, s) !== null && inFight(p, stateOf(done.way)) === null) fights++;
      line += done.lines.length;
      way = done.way;
      expect([...done.lines.flatMap((l) => l.happened), screenOf(p, way, line % 20 === 0)].join("\n")).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(lost).toEqual([]);
    expect(summarize(p, way, line, 0)).toMatchObject({ result: p.run.ended(stateOf(way)), encounters: { length: fights } });
  }, 120_000);

  // Promise: the data gives away nothing that the page hides: with the luck, the pile's order and what those behind the doors want made otherwise
  // it is the same to the letter, with --does too; and a number that stands beside a sentence is the one in it (2026-12-26).
  it("has nothing in its data that is hidden, and the same numbers as the screen", async () => {
    const p = await openPid(), wrong: string[] = [];
    let fights = 0, n = 0;
    for (const from of ["the street", "lift", "step", "seam", "corner"]) for await (const way of walk(p, from, 8)) {
      if (n++ % 3 !== 0) continue;
      const s = twin(stateOf(way)), { fight } = s.place as unknown as { fight?: { stay: { third: number; half: number }; waits: { want: number }[] } }, other: Way = { difficulty: way.difficulty, start: s, steps: [] }, here: Way = { difficulty: way.difficulty, start: stateOf(way), steps: [] }, page = pidPage(p, here, { all: true }), { at, run } = page;
      // Where two come out in one turn the page draws where the second one gets on, so that is left as it is; and with If He Goes, I Go it tells what each wants.
      if (fight !== undefined && fight.stay.third + fight.stay.half === 0) for (const w of fight.waits.slice(1)) w.want += 50;
      if (JSON.stringify(pidPage(p, other, { all: true })) !== JSON.stringify(page)) wrong.push(`the data of ${at.place} hangs on what is hidden`);
      if (run.clock !== undefined && run.money !== 0 && !run.clock.startsWith(`${run.money} minute`)) wrong.push(`${run.money} minutes, and "${run.clock}"`);
      if (at.place !== "fight") continue;
      if (fights++ % 10 === 0 && JSON.stringify(await withDoes(p, other, page)) !== JSON.stringify(await withDoes(p, here, page))) wrong.push("--does hangs on what is hidden");
      const { lift, behind, corner } = at, beside = lift === undefined ? [] : lift.is === "cage" ? [`${lift.heavier.each} more at each end`, `${lift.heavier.now} more by now`, `${lift.squares - lift.lit} more squares`] : lift.is === "here" ? [`With just ${lift.squares} in it`] : [];
      for (const x of beside) if (!lift!.says.includes(x)) wrong.push(`the lift: "${x}", and "${lift!.says}"`);
      if (corner !== undefined && !(corner.says.includes(`After ${corner.bits - corner.round} more`) && corner.says.includes(`at rung ${corner.mark} or lower`))) wrong.push(`the corner: ${JSON.stringify(corner)}`);
      if (behind !== undefined && !behind.says.includes(`gets on at ${behind.end}`)) wrong.push(`${behind.end}, and "${behind.says}"`);
    }
    expect([...new Set(wrong)]).toEqual([]);
    expect(fights).toBeGreaterThan(20);
  }, 120_000);

  // Found 2026-12-26: two came out of the doors in one turn, or a lift full of people, and nothing said more than that somebody comes; and what an
  // aunt put on as she got on was simply there. The page draws all of them pale beforehand, each at his place.
  it("tells who is where once the turn has ended, whoever comes in it too, and names every one who came", async () => {
    const p = await openPid(), wrong: string[] = [];
    let came = 0, together = 0, guessed = 0;
    for (const from of ["the street", "lift", "step", "seam", "corner"]) for await (const way of walk(p, from, 8)) {
      const { at } = pidPage(p, way);
      if (at.place !== "fight" || at.endNow.over !== undefined) continue;
      const done = play(p, way, ["End the turn"], 1), then = pidPage(p, done.way).at, said = done.lines.flatMap((l) => l.happened).join("\n");
      if (then.place !== "fight") continue;
      const { who = [], comes = [] } = at.endNow, here = at.foes.filter((b) => !who.some((w) => w.id === b.id && "home" in w)).map((b) => { const w = who.find((x) => x.id === b.id); return { id: b.id, at: w !== undefined && "at" in w ? w.at : b.at }; });
      const placed = (all: readonly { readonly id: string; readonly at?: object | undefined }[]): string => all.map(({ id, at: is }) => `${id} ${JSON.stringify(is)}`).sort().join(", ");
      if (placed([...here, ...comes]) !== placed(then.foes)) wrong.push(`told ${placed([...here, ...comes])}, and it was ${placed(then.foes)}`);
      for (const x of comes) if (!said.toLowerCase().includes(x.name.toLowerCase())) wrong.push(`${x.name} came without a word: ${said}`);
      came += comes.length;
      if (comes.length > 1) together++;
      if (at.behind?.after === undefined || guessed > 20) continue;
      // Everybody is gone and two come out at once, to music. --does said what the second one wants then, by a reckoning, and was wrong: with a number of his own he is held against it.
      const start = structuredClone(stateOf(way)), { fight } = start.place as unknown as { fight: { stay: { tune: number }; who: unknown[]; waits: { want: number }[] } }, other: Way = { difficulty: way.difficulty, start, steps: [] };
      Object.assign(fight, { who: [] });
      fight.stay.tune = 3;
      fight.waits[1]!.want += 50;
      const page = pidPage(p, other), end = (await withDoes(p, other, page)).acts.find((a) => a.ends === true)!, does = end.does!, truly = play(p, other, [end.says], 1).lines.flatMap((l) => l.happened);
      for (const x of does) if (!x.startsWith("What else comes") && !truly.includes(x)) wrong.push(`--does said "${x}", and it was ${truly.join("; ")}`);
      const two = page.at.place === "fight" ? (page.at.endNow.comes ?? []) : [];
      for (const x of two) if (!x.name.startsWith("the crate") && !does.join("\n").toLowerCase().includes(`${x.name.toLowerCase()} gets on, at`)) wrong.push(`--does leaves out where ${x.name} gets on: ${does.join("; ")}`);
      if (two.length > 1) guessed++;
    }
    expect(wrong).toEqual([]);
    expect(Math.min(came, together)).toBeGreaterThan(5);
    expect(guessed).toBeGreaterThan(0);
  }, 120_000);

  // Found 2026-12-26: with one rung broken an offer said "Get 4 rungs back", and gave 1. The game says what it comes to now.
  it("says of every offer as many rungs as it mends now, at a rest and at an event", async () => {
    const p = await openPid(), fresh = newRun(p, { seed: 11, difficulty: "hard" }), path = [fresh.chart.stops.find((x) => x.row === 0)!.id];
    const wrong: string[] = [];
    const told = new Set<string>();
    for (const place of [{ at: "rest" }, ...Object.keys(p.events).map((id) => ({ at: "event", id }))]) for (const health of [2, 15, 16]) {
      const way: Way = { difficulty: "hard", start: { ...fresh, path, place, health } as unknown as RunState, steps: [] }, { at } = pidPage(p, way);
      if (at.place !== "stop") throw new Error(at.place);
      for (const o of at.offers) {
        const says = /(\d+) rungs? back/.exec(`${"thing" in o ? o.thing.says : ""} ${o.gains ?? ""}`)?.[1];
        if (says === undefined || o.act === undefined) continue;
        const now = pidPage(p, play(p, way, [o.act], 1).way).run.health.now - health;
        if (now !== Number(says)) wrong.push(`${o.act} at ${health}: ${says} told, ${now} mended`);
        told.add(`${place.at} ${says}`);
      }
    }
    expect(wrong).toEqual([]);
    expect([...told]).toEqual(expect.arrayContaining(["rest 1", "event 1"]));
    expect(told.size).toBeGreaterThan(3);
  });

  // Promise: an id in the data is one command, and is done as that act or refused, whatever was done before it in the same call (2026-12-26).
  it("does an act that is sent by its id as that act or not at all", async () => {
    const p = await openPid(), wrong: string[] = [];
    let n = 0;
    for (const from of ["the street", "step"]) for await (const way of walk(p, from, 8)) {
      const ids = pidPage(p, way).acts.map((a) => a.id), by = (i: number): string => ids[(i * 7919) % ids.length]!;
      if (new Set(ids).size !== ids.length) wrong.push(`twice: ${ids.join(", ")}`);
      for (const [one, two] of Array.from({ length: 4 }, () => [by(n++), by(n++)] as const)) {
        const { lines, stop, left } = play(p, way, splitCommands(`${one}; ${two}`), 1), rest = stop === null ? [] : stop.refused ? [stop.command, ...left] : left;
        let at = way;
        const did = lines.map((l) => { const { id } = offersOn(p, at).find((o) => o.key === l.key)!; at = play(p, at, [id], 1).way; return id; });
        if (did[0] !== one || [...did, ...rest].join(" ") !== `${one} ${two}`) wrong.push(`${one}; ${two}: did ${did.join(", ")}, not done ${rest.join(", ")}`);
      }
    }
    expect(wrong).toEqual([]);
    pid("new", "d", "--seed", "13", "--hard");
    const { did, stopped, page } = JSON.parse(pid("act", "d", "--json", "go:9z; out:c1; pass:").out);
    expect({ did, stopped }).toEqual({ did: [], stopped: { command: "go:9z", refused: true, why: expect.any(String), notDone: ["out:c1", "pass:"] } });
    expect(page).toMatchObject({ line: 0, at: { place: "map" } });
  }, 120_000);

  // Found 2026-12-26: the page asks twice before a turn's end that loses the run, and so did the session, but not for the short "end": the run was over.
  it("ends no turn that loses the run before that is said, in words or by an id", async () => {
    const p = await openPid(), { way } = play(p, { difficulty: "hard", start: newRun(p, { seed: 31, difficulty: "hard" }), steps: [] }, ["1"], 1), start = structuredClone(stateOf(way));
    Object.assign((start.place as unknown as { fight: object }).fight, { arms: [0, 0], reach: [1, 0] });
    const at: Way = { difficulty: "hard", start, steps: [] };
    for (const typed of ["end", "End the turn", "f:end"]) expect(play(p, at, [typed], 1)).toMatchObject({ lines: [], stop: { refused: true, why: expect.stringContaining("the run is lost") } });
    for (const typed of ["End the turn, it stays here", "f:end:stays"]) expect(p.run.ended(stateOf(play(p, at, [typed], 1).way))).toBe("lost");
  });

  // Promise: UNDO is the page's: on Hard it takes back whatever showed nothing hidden, and the run goes on from its log as if it had not been (2026-12-25).
  it("takes back a pull and no turn's end", () => {
    pid("new", "back", "--seed", "9", "--hard");
    pid("act", "back", "1");
    const screen = (said: string): string => said.slice(said.indexOf("A fight:")), before = screen(pid("show", "back").said);
    expect(screen(pid("act", "back", "her end to 3; undo").said)).toBe(before);
    expect(pid("act", "back", "end the turn; undo").said).toContain('Stopped after "end the turn"');
    expect(pid("act", "back", "undo").said).toContain('Not done, "undo"');
  }, 60_000);

  // Found 2026-12-26 beside the page: how much somebody wants it further up stood in the wiki alone, and that Keep Playing holds over each head alone.
  it("gives out the game's wiki by name, and says that Keep Playing holds and what it takes", async () => {
    for (const [run, knows] of [["asks", "all"], ["shut", "page"]] as const) pid("new", run, "--seed", "9", "--hard", "--knows", knows);
    expect(pid("wiki", "asks", "the boy").said).toMatch(/^The boy .*\n(.*\n)*.*on the first floor and \d+ on the eleventh/);
    expect(JSON.parse(pid("wiki", "asks", "--json", "the boy").out)).toMatchObject({ pages: [{ kind: "foe", name: "The boy" }] });
    expect(pid("wiki", "shut", "the boy")).toMatchObject({ ok: false, said: expect.stringContaining("only what its own pages have shown") });
    const p = await openPid(), start = structuredClone(stateOf(play(p, { difficulty: "hard", start: newRun(p, { seed: 9, difficulty: "hard" }), steps: [] }, ["1"], 1).way)), way: Way = { difficulty: "hard", start, steps: [] };
    expect(screenOf(p, way, false)).not.toContain("Keep Playing holds");
    (start.place as unknown as { fight: { stay: { tune: number } } }).fight.stay.tune = 14;
    expect(screenOf(p, way, false)).toMatch(/Keep Playing holds for this fight.*14 less/);
    expect(play(p, way, ["End the turn"], 1).lines.flatMap((l) => l.happened).join("\n")).toContain("14");
  }, 60_000);

  // The owner's rule of 2026-12-26: on Regular UNDO goes back to where the fight began, over ended turns, what the fight paid and a lost run, or to
  // where they came to the stop they are at, and further only over what showed nothing hidden, as on Hard. The session went back to the street.
  it("goes back on Regular to where the fight or the stop began", async () => {
    const p = await openPid(), { crew } = (await import(new URL("players/run.ts", GAME).href)) as { crew: { looks(seed: number): (s: RunState) => string } };
    const choose = crew.looks(8), back = (way: Way): Way => { for (let at = way; ; ) { const said = play(p, at, ["undo"], 1); if (said.stop?.refused === true) { expect(said.stop.why).toMatch(/^(this is where you came in|this is as far back as you can go|nothing to take back yet)$/i); return at; } at = said.way; } };
    let way: Way = { difficulty: "regular", start: newRun(p, { seed: 8, difficulty: "regular" }), steps: [] }, from = way, turns = 0, stops = 0, fights = 0;
    while (p.run.ended(stateOf(way)) !== "won" && stops < 12) {
      const s = stateOf(way), key = choose(s), next = play(p, way, [offersOn(p, way).find((o) => o.key === key)!.id], 1).way, begun = inFight(p, s) === null && inFight(p, stateOf(next)) !== null;
      const at = (w: Way): string | null => p.client.engine.observe(stateOf(w)).chart.at, came = begun || (inFight(p, stateOf(next)) === null && at(next) !== null && at(next) !== at(way));
      if (came) { from = next; stops++; if (begun) fights++; }
      if (key === "f:end" && !came) turns++;
      way = next;
      const { length } = back(way).steps, over = way.steps.slice(length);
      expect(length <= from.steps.length && (length === from.steps.length || over.every((x) => !x.done.reveals)), `after ${key}: ${length} steps stand, the stop began at ${from.steps.length}`).toBe(true);
      if (p.run.ended(stateOf(way)) === "lost") break;
    }
    expect(Math.min(turns, fights, stops - fights)).toBeGreaterThan(0);
  }, 60_000);

  // Promise: the text says beforehand what the page's signs say (2026-12-25). Three players in a row were surprised by what it left out: who is in
  // whose way, who is hit on the floor, what the lift's ride adds to the piano, and why everybody goes home with the last square.
  it("says who is in the way, who stands nearest an end, and what the lift adds", async () => {
    const p = await openPid(), { engine } = (await import(new URL("client/engine.ts", GAME).href)) as { engine: { starts: Readonly<Record<string, (seed: number) => RunState>> } };
    const door = stateOf(play(p, { difficulty: "hard", start: engine.starts["step"]!(8), steps: [] }, ["go up to 13a"], 1).way);
    /** The first turn at the cage, with something changed: a man, a boy and the widow, and her end can go down to rung 5. */
    const at = (change: (f: { cage: { lit: number } }, who: (id: string) => { -readonly [K in keyof Body]: Body[K] }) => void): Way => {
      const start = structuredClone(door), f = (start.place as unknown as { fight: Fight & { cage: { lit: number } } }).fight;
      change(f, (id) => f.who.find((w) => w.id === id)!);
      return { difficulty: "hard", start, steps: [] };
    };
    const did = (way: Way, command: string): { readonly said: string; readonly way: Way } => ((done) => ({ said: done.lines.flatMap((l) => l.happened).join("\n"), way: done.way }))(play(p, way, [command], 1));
    const piano = (way: Way): number => Number(/Her end: .*?, (\d+) of it the piano/.exec(screenOf(p, way, false))![1]);

    const plain = at(() => {}), rides = did(plain, "her end down to rung 5").way;
    expect(piano(rides)).toBe(piano(plain) + 2);
    expect(piano(did(rides, "end the turn").way)).toBe(piano(rides));

    const blocked = at((_, who) => { who("sitter").place = 0; who("boy").place = 3; who("widow").place = 4; });
    expect(screenOf(p, blocked, false)).toMatch(/The widow \w would not slide to his end, however low it is pulled: the boy \w is in the way/);

    const fallen = at((_, who) => { for (const id of ["sitter", "boy"]) Object.assign(who(id), { place: -1, side: 0, fell: true }); });
    const nearest = /on the floor at his end, nearest to it, .*?: the (\w+) .*? (\w):/.exec(screenOf(p, fallen, false))!;
    expect(did(fallen, "his end down to rung 1").said).toMatch(new RegExp(`The widow .* off his end: .* off the ${nearest[1]} ${nearest[2]},`));

    const last = at((f) => { f.cage.lit = 16; }), line = screenOf(p, last, false).split("\n").find((l) => l.includes("Her end down to rung 5"))!, won = did(last, "her end down to rung 5");
    expect(line).toContain("the last squares are lit");
    expect(line).not.toContain(" to 0");
    expect(won.said).toContain("The last squares are lit");
    expect(inFight(p, stateOf(won.way))).toBeNull();
    expect(p.run.ended(stateOf(won.way))).toBeNull();
  }, 60_000);

  // Found 2026-12-28: the game went on past the lift, and the session could not open a page of it any more. What the page says between the acts, by
  // which hour people come home, what the corner's sign says and how it ends is said here in the game's own sentences.
  it("goes on past the lift: up to the next act, by its hour, round the corner and to the last page", async () => {
    const p = await openPid(), { engine } = (await import(new URL("client/engine.ts", GAME).href)) as { engine: { starts: Readonly<Record<string, (seed: number) => RunState>> } }, { says, words } = p;
    const from = (start: RunState): Way => ({ difficulty: "hard", start, steps: [] }), seam = from(engine.starts["seam"]!(8)), { page } = p.client.engine.observe(stateOf(seam)), mends = "at" in page && page.at === "seam" ? page.mends : 0;
    const between = screenOf(p, seam, false);
    expect(mends).toBeGreaterThan(0);
    for (const x of [says.onFloor(13), words.wonAt(1), says.SEAM.says, says.SEAM.rested(words.rungs(mends)), says.KEYS.up, says.TELLS.up, says.till(60, 1)]) expect(between).toContain(x);
    expect(screenOf(p, from({ ...stateOf(seam), health: 16 }), false)).toContain(says.SEAM.rested(null));

    const up = play(p, seam, [says.KEYS.up], 1).way, map = screenOf(p, up, false), next = stateOf(up);
    expect(pidPage(p, up).run).toMatchObject({ act: 2, floor: 13, clock: says.till(next.gold, 2) });
    for (const x of ["Go up to 14a", words.stopIn("boss", 2).name, words.stopIn("boss", 2).says]) expect(map).toContain(x);
    expect(map).not.toMatch(/\bnoon\b|the lift/i);
    expect(screenOf(p, from({ ...next, gold: 0, own: { ...next.own, late: true } }), false)).toMatch(/It is five\. (.*\n)*People have come home at five/);

    // Past the lift the answers are tried against those who come there, and at the corner.
    const tried = (await weigh(p, from({ ...next, path: [next.chart.stops[0]!.id], place: { at: "rest" } }), "all")).lines[0]!;
    expect(tried).toMatch(/\bthe corner, \d+ times in \d+/);
    expect(tried).not.toContain("the lift");

    // Up from the lift after noon: there are five more hours, and nobody is home yet.
    const noon = stateOf(seam), late = from({ ...noon, gold: 0, own: { ...noon.own, late: true } });
    expect(screenOf(p, late, false)).toMatch(/It is noon\. (.*\n)*People have come home at noon/);
    expect(screenOf(p, play(p, late, [says.KEYS.up], 1).way, false)).not.toContain("People have come home");

    const corner = play(p, from(engine.starts["corner"]!(8)), ["go up to 26a"], 1).way, start = structuredClone(stateOf(corner)), { fight } = start.place as unknown as { fight: { corner: { n: number; been: boolean[] }; stay: { slick: number } } };
    expect(screenOf(p, corner, false)).toMatch(/The corner: 0 of 5 bits round\. Neither end has been at its mark yet\./);
    // Whoever has let go slides at once, and a mark counts with the throw.
    fight.corner.been = [true, false];
    fight.stay.slick = 1;
    const once = play(p, from(start), ["her end down to rung 3"], 1);
    expect(screenOf(p, from(start), false)).toMatch(/Her end down to rung 3: .*it comes round a bit, 1 of 5 then/);
    expect(screenOf(p, from(start), false)).not.toMatch(/Her end down to rung 4: .*comes round/);
    expect(once.lines.flatMap((l) => l.happened)).toContain("The piano comes round a bit: 1 of 5");
    fight.corner.n = 4;
    const line = screenOf(p, from(start), false).split("\n").find((l) => l.includes("Her end down to rung 3"))!, won = play(p, from(start), ["her end down to rung 3"], 1);
    expect(line).toMatch(/it is round the corner, and .* go home, whatever they still want/);
    expect(line).not.toContain("round the corner then");
    expect(won.lines.flatMap((l) => l.happened).join("\n")).toMatch(/It is round the corner, and .* go home/);
    let last = won.way;
    while (p.run.ended(stateOf(last)) === null) last = play(p, last, [offersOn(p, last).find((o) => !/^(Undo|Take none)$/.test(o.words))!.id], 1).way;
    expect(p.run.ended(stateOf(last))).toBe("won");
    for (const x of [words.wonAt(2), says.cleared(26)]) expect(screenOf(p, last, false)).toContain(x);
    expect(screenOf(p, last, false)).not.toMatch(/till (noon|five)|It is (noon|five)/);
  }, 240_000);

  // Found 2026-12-28 with the second act: who sleeps on the lid is woken by a hit, and on washed stairs everybody lets go one rung sooner. The page
  // shows both beforehand, over his head and beside what the hand tries.
  it("says who sleeps, what wakes him, and from which slope he slides on wet stairs", async () => {
    const p = await openPid(), { engine } = (await import(new URL("client/engine.ts", GAME).href)) as { engine: { starts: Readonly<Record<string, (seed: number) => RunState>> } };
    const met = (group: string): Way => ((way: Way) => play(p, way, [offersOn(p, way).find((o) => o.key.startsWith("go:"))!.id], 1).way)({ difficulty: "hard", start: engine.starts[group]!(8), steps: [] });
    const naps = met("winks"), { at, acts } = pidPage(p, naps), sleeper = at.place === "fight" ? at.foes.find((b) => b.move?.says.startsWith("Sleeps") === true)! : undefined;
    expect(sleeper!.move!.is).toBe("none");
    const waker = acts.find((a) => a.tried?.who?.some((w) => w.id === sleeper!.id && (w.wakes ?? 0) > 0) === true)!, then = waker.tried!.who!.find((w) => w.id === sleeper!.id)!;
    expect(screenOf(p, naps, false)).toContain(`wakes, and wants it ${then.wakes} more for that`);
    const done = play(p, naps, [waker.id], 1), after = pidPage(p, done.way).at;
    expect(done.lines.flatMap((l) => l.happened).join("\n")).toContain(`wakes up, and wants it ${then.wakes} more`);
    expect(after.place === "fight" && after.foes.find((b) => b.id === sleeper!.id)!.want).toBe(then.want!.then);
    const wet = pidPage(p, met("washing")).at, keeper = wet.place === "fight" ? wet.foes.find((b) => b.kind === "the caretaker") : undefined;
    expect(keeper!.slides!.from).toBe(p.foes.KINDS["keeper"]!.grip - 1);
  }, 60_000);

  // Promise: what look and weigh tell is typed as it stands, and is the same whatever the page hides (BRIEF 5.174, 2026-12-25).
  it("is told by look and weigh the same whatever lies hidden, in words that can be typed", async () => {
    const p = await openPid(), { engine } = (await import(new URL("client/engine.ts", GAME).href)) as { engine: { starts: Readonly<Record<string, (seed: number) => RunState>> } };
    const at = (start: RunState): Way => ({ difficulty: "hard", start, steps: [] }), fresh = newRun(p, { seed: 11, difficulty: "hard" });
    const first = stateOf(play(p, at(fresh), ["1"], 1).way), lift = stateOf(play(p, at(engine.starts["lift"]!(8)), ["go up to 13a"], 1).way), rest: RunState = { ...fresh, path: [fresh.chart.stops[0]!.id], place: { at: "rest" } };
    const best = await look(p, at(first), [], "page"), lines = best.filter((l) => /^[A-Z] {2}/.test(l)).map((l) => splitCommands(l.slice(3)));
    expect(await look(p, at(twin(first)), [], "page")).toEqual(best);
    expect(await look(p, at(twin(lift)), ["End the turn"], "page")).toEqual(await look(p, at(lift), ["End the turn"], "page"));
    const { lines: weighed } = await weigh(p, at(rest), "all"), answers = weighed.filter((l) => /^ {2}(?!as it is now|further behind)/.test(l)).map((l) => splitCommands(l.trim().split(": ")[0]!));
    expect((await weigh(p, at(twin(rest)), "all")).lines).toEqual(weighed);
    expect(Math.min(lines.length, answers.length)).toBeGreaterThan(1);
    for (const [s, typed] of [...lines.map((l) => [first, l] as const), ...answers.map((l) => [rest, l] as const)]) expect(play(p, at(s), typed, 1)).toMatchObject({ stop: null, lines: { length: typed.length } });
  }, 240_000);

  // A second reader, 2026-12-25: asked what a hard pull next turn costs, look said nothing: the pull stood in the line that it told, and was never played.
  it("does not look at a line that goes on after the turn's end", async () => {
    const p = await openPid(), { way } = play(p, { difficulty: "hard", start: newRun(p, { seed: 31, difficulty: "hard" }), steps: [] }, ["1"], 1);
    await expect(look(p, way, ["End the turn; Her end down to rung 1; End the turn"], "all")).rejects.toThrow("a line is one turn");
  });

  // A second reader, 2026-12-25: the game takes the one more of them after noon out of three kinds, and `weigh` had him from there, though the page says no more than that there is one.
  it("tries answers after noon against one more of those whom the run has met, and against no others", async () => {
    const kit = await openKit(await openPid()), { deck, artifacts, healthMax } = newRun(kit.p, { seed: 3, difficulty: "hard" }), heard = ["keeper", "night", "widow"];
    const at = (seed: number, wants: number | null | undefined) => begun(kit, { deck, artifacts, healthMax, difficulty: "hard", group: "hours", floor: 6, times: 1, seed, heard, noon: wants === undefined ? null : { wants } }).who.filter((w) => w.id !== "crate");
    const more = Array.from({ length: 12 }, (_, seed) => { const [had, late, small] = [undefined, null, 1].map((wants) => at(seed, wants)); expect(late!.slice(0, -1).map((w) => w.id)).toEqual(had!.map((w) => w.id)); expect(small!.at(-1)!.want).toBeLessThan(late!.at(-1)!.want); return late!.at(-1)!.id; });
    expect([...new Set(more)].sort()).toEqual(heard);
  });

  it("refuses look and weigh to a run that is played without them", () => {
    pid("new", "bare", "--seed", "5", "--hard", "--knows", "none");
    for (const verb of ["look", "weigh"]) expect(pid(verb, "bare")).toMatchObject({ ok: false, said: expect.stringContaining("without look and weigh") });
  });

  // As with the games on our core (cli.test.ts): with the seed anybody can begin the same run beside it and see what comes (2026-12-25).
  it("leaves nothing in the player's folder, and says nothing, that tells what comes", () => {
    const said = [["new", "--seed", "424242", "--hard", "--knows", "page"], ["show", "--all"], ["show", "--json"], ["act", "1; End the turn"], ["act", "--json", "--does", "1"], ["act", "no such thing"], ["look", "End the turn"], ["summary"]].map(([verb, ...rest]) => pid(verb!, "a", ...rest));
    expect(said.map((x) => x.ok)).toEqual(said.map(() => true));
    const dir = join(root, "a"), files = readdirSync(dir);
    expect(files.sort()).toEqual(["log.jsonl", "rejects.jsonl", "session.json"]);
    for (const text of [...said.map((x) => x.said), ...files.map((f) => readFileSync(join(dir, f), "utf8"))]) expect(text).not.toMatch(/424242|"dice"/);
  }, 60_000);
});
