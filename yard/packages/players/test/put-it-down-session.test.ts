// A run of PUT IT DOWN as a language model plays it (bin/put-it-down-session.ts, src/pid). The game's folder lies on its lead's branch: where
// it is not there, there is nothing to play.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { splitCommands } from "../src/hold/play.ts";
import { read } from "../src/hold/words.ts";
import { inFight, newRun, openPid } from "../src/pid/game.ts";
import type { Body, Fight, RunState } from "../src/pid/game.ts";
import { play, summarize } from "../src/pid/play.ts";
import { screenOf } from "../src/pid/screen.ts";
import { stateOf } from "../src/pid/store.ts";
import { begun, openKit } from "../src/pid/fights.ts";
import { look, weigh } from "../src/pid/tools.ts";
import type { Way } from "../src/pid/store.ts";
import { offersOn } from "../src/pid/words.ts";
import { keepApart } from "./apart.ts";

const GAME = new URL("../../../games/put-it-down/", import.meta.url);
const root = testDir("yard-pid-");
keepApart();
/** The command with `args`: how it ended, and what it said. */
function pid(command: string, run: string, ...args: string[]): { readonly ok: boolean; readonly said: string } {
  const r = spawnSync("node", [fileURLToPath(new URL("../bin/put-it-down-session.ts", import.meta.url)), command, "--dir", join(root, run), ...args], { encoding: "utf8" });
  return { ok: r.status === 0, said: r.stdout + r.stderr };
}

describe.skipIf(!existsSync(new URL("fight/door.ts", GAME)))("a model's run of PUT IT DOWN", () => {
  // Promise: whatever can be done has words of its own on the screen, and a run played in nothing but them comes to its end (2026-12-25).
  // The quick player seldom comes as far as the lift, so he plays from its door too, once for each of its two ways.
  it.each(["the street", "lift", "step"])("can be played to its end in the screen's words, from %s", async (from) => {
    const p = await openPid(), seed = 8, { crew } = (await import(new URL("players/run.ts", GAME).href)) as { crew: { looks(seed: number): (s: RunState) => string } };
    const { engine } = (await import(new URL("client/engine.ts", GAME).href)) as { engine: { starts: Readonly<Record<string, (seed: number) => RunState>> } };
    const choose = crew.looks(seed), lost: string[] = [];
    let way: Way = { difficulty: "hard", start: engine.starts[from]?.(seed) ?? newRun(p, { seed, difficulty: "hard" }), steps: [] }, line = 0, fights = 0;
    while (p.run.ended(stateOf(way)) === null) {
      const s = stateOf(way), offers = offersOn(p, way), key = choose(s), words = offers.find((o) => o.key === key)!.words;
      for (const o of offers) { const r = read(offers, o.words, false); if (!r.ok || r.offer.key !== o.key) lost.push(`${o.key}: ${o.words}`); }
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

  // Promise: UNDO is the page's: on Hard it takes back whatever showed nothing hidden, and the run goes on from its log as if it had not been (2026-12-25).
  it("takes back a pull and no turn's end", () => {
    pid("new", "back", "--seed", "9", "--hard");
    pid("act", "back", "1");
    const screen = (said: string): string => said.slice(said.indexOf("A fight:")), before = screen(pid("show", "back").said);
    expect(screen(pid("act", "back", "her end to 3; undo").said)).toBe(before);
    expect(pid("act", "back", "end the turn; undo").said).toContain('Stopped after "end the turn"');
    expect(pid("act", "back", "undo").said).toContain('Not done, "undo"');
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
    expect(p.run.ended(stateOf(won.way))).toBe("won");
    expect(screenOf(p, won.way, false)).not.toMatch(/noon/);
  }, 60_000);

  // Promise: what look and weigh tell is typed as it stands, and is the same whatever the page hides (BRIEF 5.174, 2026-12-25).
  it("is told by look and weigh the same whatever lies hidden, in words that can be typed", async () => {
    const p = await openPid(), { engine } = (await import(new URL("client/engine.ts", GAME).href)) as { engine: { starts: Readonly<Record<string, (seed: number) => RunState>> } };
    const at = (start: RunState): Way => ({ difficulty: "hard", start, steps: [] }), fresh = newRun(p, { seed: 11, difficulty: "hard" });
    /** The same page over another truth: other luck, the other of the two last fights, and in a fight another pile and other boys. */
    const twin = (s: RunState): RunState => {
      const t = structuredClone(s) as any, { fight } = t.place;
      Object.assign(t, { dice: { ...t.dice, seed: t.dice.seed + 99 }, boss: t.boss === "lift" ? "step" : "lift" });
      if (fight !== undefined) { fight.dice = { seed: 99, rolled: {} }; fight.draw.reverse(); for (const w of fight.who) if (w.plan?.do !== "run" && w.plan?.do !== "jump") w.n++; }
      return t;
    };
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
    const said = [["new", "--seed", "424242", "--hard", "--knows", "page"], ["show", "--all"], ["act", "1; End the turn"], ["act", "no such thing"], ["look", "End the turn"], ["summary"]].map(([verb, ...rest]) => pid(verb!, "a", ...rest));
    expect(said.map((x) => x.ok)).toEqual(said.map(() => true));
    const dir = join(root, "a"), files = readdirSync(dir);
    expect(files.sort()).toEqual(["log.jsonl", "rejects.jsonl", "session.json"]);
    for (const text of [...said.map((x) => x.said), ...files.map((f) => readFileSync(join(dir, f), "utf8"))]) expect(text).not.toMatch(/424242|"dice"/);
  }, 60_000);
});
