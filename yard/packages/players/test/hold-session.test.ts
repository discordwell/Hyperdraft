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
import type { Fight, Hold, RunState, SeenStop } from "../src/hold/game.ts";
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
/** The command with `args`: how it ended, and what it said. */
function hold(command: string, run: string, ...args: string[]): { readonly ok: boolean; readonly said: string } {
  const r = spawnSync("node", [fileURLToPath(new URL("../bin/hold-session.ts", import.meta.url)), command, "--dir", join(root, run), ...args], { encoding: "utf8" });
  return { ok: r.status === 0, said: r.stdout + r.stderr };
}

const pilotOf = async (seed: number): Promise<(s: RunState) => string> => ((await import(new URL("players/run.ts", GAME).href)) as { pilot(p: undefined, id: string, seed: number): (s: RunState) => string }).pilot(undefined, "QUICK", seed);
/** The page as data, each fight ahead with a cost that hangs on all that the page would reckon it from. */
const pageOf = (h: Hold, s: RunState): HoldPage => holdPage(h, s, { all: true, cost: ({ meets }: SeenStop) => ({ blood: JSON.stringify(meets).length }) });
/** Every third state of a run. */
async function* someOf(h: Hold, seed: number): AsyncGenerator<RunState> {
  const choose = await pilotOf(seed);
  let s = h.run.newRun({ seed, difficulty: "hard" });
  for (let i = 0; h.run.ended(s) === null; i++) {
    if (i % 3 === 0) yield s;
    const r = h.run.step(s, choose(s));
    if (!r.ok) throw new Error(r.why);
    s = r.state;
  }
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
      expect([...done.lines.flatMap((l) => l.happened), tell(holdPage(h, s, { cost: () => ({ blood: 1 }) }))].join("\n")).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(lost).toEqual([]);
    expect(summarize(h, meta, lines, 0)).toMatchObject({ result: h.run.ended(s), fights: { length: fights } });
  }, 120_000);

  // Promise: the data gives away nothing that the page hides: with the seed, the deck's order, the dice and what ships keep back made
  // otherwise it is the same to the letter, with --does too; and a blow's number is the one that its ship's sentence says (2026-12-25).
  it("has nothing in its data that is hidden, and the same numbers as the screen", async () => {
    const h = await openHold(), { door } = await openDoor(), wrong: string[] = [];
    const lasts = Object.entries(h.book.groups).flatMap(([id, g]) => (g.act === 3 && g.rank === "boss" ? [id] : []));
    const deal = (f: Fight, n: number): Fight => door.might(f as unknown as Parameters<typeof door.might>[0], n) as unknown as Fight;
    let n = 0;
    for await (const s of someOf(h, 13)) {
      const { fight, since } = s.place, page = pageOf(h, s), behind = lasts.find((id) => id !== s.last && id !== s.second)!;
      const other: RunState = { ...s, dice: { ...s.dice, seed: 99 }, ...(s.second === s.place.group ? {} : { second: behind }), place: { ...s.place, ...(fight === undefined ? {} : { fight: deal(fight, 7) }), ...(since === undefined ? {} : { since: { ...since, from: deal(since.from, 7) } }) } };
      if (JSON.stringify(pageOf(h, other)) !== JSON.stringify(page)) wrong.push(`the data of ${page.at.place} hangs on what is hidden`);
      if (page.at.place !== "fight") continue;
      if (n++ % 10 === 0 && JSON.stringify(await withDoes(h, other, page)) !== JSON.stringify(await withDoes(h, s, page))) wrong.push("--does hangs on what is hidden");
      for (const { name, move, next } of page.at.foes) for (const m of [move, next]) {
        if (m?.is !== "meant") continue;
        const said = [...m.says.matchAll(/\d+/g)].map(Number);
        for (const { damage } of [...(m.hits ?? []), ...(m.coming ?? [])]) if (!said.includes(damage)) wrong.push(`${name}: a blow of ${damage}, and "${m.says}"`);
      }
    }
    expect([...new Set(wrong)]).toEqual([]);
    expect(n).toBeGreaterThan(20);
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
    const { did, stopped, page } = JSON.parse(hold("act", "d", "--json", "go:s99; down:1; nobody:").said);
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
    expect(JSON.parse(hold("summary", "c").said)).toMatchObject({ fights: [{ turns: 2, result: "in progress" }] });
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
