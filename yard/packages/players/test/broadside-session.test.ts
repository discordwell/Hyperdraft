// A run of PONDEROUS as a language model plays it (bin/broadside-session.ts, src/ship). Where the game's folder is not there, there is nothing to play.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import { splitCommands } from "../src/hold/play.ts";
import { read } from "../src/hold/words.ts";
import { withDoes } from "../src/ship/does.ts";
import { inFight, openShip } from "../src/ship/game.ts";
import type { Run, Ship } from "../src/ship/game.ts";
import { shipPage } from "../src/ship/page-of.ts";
import { play, summarize } from "../src/ship/play.ts";
import { begun, stepped } from "../src/ship/store.ts";
import type { Line } from "../src/ship/store.ts";
import { tell } from "../src/ship/tell.ts";
import { offersOn } from "../src/ship/words.ts";
import { keepApart } from "./apart.ts";
import { behindPage } from "./broadside-behind.ts";

const GAME = new URL("../../../games/broadside/", import.meta.url);
const root = testDir("yard-ship-");
keepApart();
/** The command with `args`: how it ended, and what it said. */
function ship(command: string, ...args: string[]): { readonly ok: boolean; readonly said: string } {
  const r = spawnSync("node", [fileURLToPath(new URL("../bin/broadside-session.ts", import.meta.url)), command, "--dir", join(root, "a"), ...args], { encoding: "utf8" });
  return { ok: r.status === 0, said: r.stdout + r.stderr };
}

/** Every stop of a run, and the first two turns of each fight, which is won then. */
async function* someOf(g: Ship, seed: number): AsyncGenerator<Run> {
  const { sailor } = (await import(new URL("play/run/sailor.mjs", GAME).href)) as { sailor(run: Ship["run"], fight: Ship["fight"], plan: string): (s: Run) => Run };
  const sails = sailor(g.run, g.fight, "best");
  let s = g.run.start(seed, "hard");
  while (s.place !== "end") {
    if (s.place === "stop") { yield s; s = sails(s); continue; }
    // A captain gives his orders before anybody can do anything.
    let kept = begun(g.fight.see(s.fight!).waits ? g.run.step(s, "his").state : s);
    for (let i = 0; i < 2 && inFight(kept.run) !== null; i++) { yield kept.run; ({ kept } = stepped(g, kept, "end")); }
    const { him } = s.fight as { him: object | null };
    s = g.run.stands(s, { ...s.fight, over: "won", ...(him && { him: { ...him, lights: 0 } }) }, true);
  }
}

describe.skipIf(!existsSync(new URL("content/run.ts", GAME)))("a model's run of PONDEROUS", () => {
  // Promise: whatever can be done has words of its own on the screen, and a run played in nothing but them comes to its end (2026-12-25).
  it("can be played to its end in the screen's words", async () => {
    const g = await openShip(), { pilots } = (await import(new URL("players/run.ts", GAME).href)) as { pilots: { looks(seed: number): (s: Run) => string } };
    // The quick player loses this one in the first act: a run through all three takes a minute and more, most of it his thinking.
    const seed = 4, choose = pilots.looks(seed), lines: Line[] = [], lost: string[] = [];
    let kept = begun(g.run.start(seed, "hard")), fights = 0;
    while (kept.run.place !== "end") {
      const offers = offersOn(g, kept), fighting = inFight(kept.run) !== null;
      // It thinks of a whole turn at once, and what it thought of last may be gone by then: it is asked again.
      let key: string;
      do key = choose(kept.run); while (!offers.some((o) => o.key === key));
      // Two orders with the same words get "(2)" behind the second, and then nobody can tell which is which.
      lost.push(...offers.filter((o) => / \(\d+\)$/.test(o.tail)).map((o) => `${o.key}: said as another is, ${o.words}`));
      const chosen = offers.find((o) => o.key === key)!;
      for (const o of [chosen, ...offers.filter((x) => x.listed)]) { const r = read(offers, o.words, false); if (!r.ok || r.offer.key !== o.key) lost.push(`${o.key}: ${o.words}`); }
      const done = play(g, kept, splitCommands(chosen.words), lines.length + 1);
      expect(done.lines.map((l) => l.key)).toEqual([key]);
      lines.push(...done.lines);
      kept = done.kept;
      if (fighting && inFight(kept.run) === null) fights++;
      // Each screen takes a moment, and those within one turn differ little: every turn's first, and every page between fights.
      if (!fighting || key === "end") expect([...done.lines.flatMap((l) => l.happened), tell(shipPage(g, kept))].join("\n")).not.toMatch(/undefined|NaN|\bnull\b|\[object/);
    }
    expect(lost).toEqual([]);
    expect(summarize(g, { game: "broadside", seed, difficulty: "hard", knows: "all" }, kept.run, lines.length, 0)).toMatchObject({ result: kept.run.end, encounters: { length: fights } });
  }, 120_000);

  // Promise: the data gives away nothing that the page hides: with the seed, the order of her draw pile, his hand and his sealed swing, who comes later and what
  // a wreck still holds made otherwise it is the same to the letter, with --does too (2026-12-26).
  it("has nothing in its data that is hidden", async () => {
    const g = await openShip(), page = (s: Run) => shipPage(g, begun(s), { all: true }), wrong: string[] = [], places = new Set<string>();
    const sealed = (s: Run): string => JSON.stringify((s.fight as { readonly him?: { readonly helm?: unknown } | null } | null)?.him?.helm ?? null);
    let otherwise = 0;
    for await (const s of someOf(g, 9)) {
      const other = behindPage(s), [is, its] = [page(s), page(other)], where = `act ${s.act + 1}, stop ${s.at}, ${is.at.place}`;
      places.add(is.at.place);
      if (JSON.stringify(its) !== JSON.stringify(is)) wrong.push(`the data hangs on what is hidden: ${where}`);
      // It takes its time, so it is asked where he has sealed another swing.
      if (sealed(other) === sealed(s)) continue;
      otherwise++;
      if (JSON.stringify(await withDoes(g, begun(other), its)) !== JSON.stringify(await withDoes(g, begun(s), is))) wrong.push(`--does hangs on what is hidden: ${where}`);
    }
    expect(wrong).toEqual([]);
    expect([...places].sort()).toEqual(["fight", "reward", "shop", "stop"]);
    expect(otherwise).toBeGreaterThan(0);
  }, 180_000);

  // Promise: an id in the data is one command, and is done as that act or refused, whatever was done before it in the same call. What gives a thing back at a
  // foundry has another id than what buys it, so an order that is sent twice does not undo itself, and a ship that comes to the number of one that was taken
  // back has other ids than that one had (2026-12-26).
  it("does an act that is sent by its id as that act or not at all", async () => {
    const g = await openShip(), wrong: string[] = [], plain = (words: string | undefined): string | undefined => words?.replace(/ \(\d+\)/g, "");
    let n = 0, bought = 0, sent = 0;
    for await (const s of someOf(g, 9)) {
      if (sent === 0 && s.place === "fight") {
        // Both leave at once, and whichever is laid first has the first number.
        const hand = [{ uid: "1.0", id: "fighters2" }, { uid: "1.1", id: "fighters" }], one = play(g, begun({ ...s, fight: { ...s.fight, hand } }), ["card:1.0:3"], 1).kept;
        for (const { id, says } of shipPage(g, one).acts.filter((a) => a.id.startsWith("send:"))) {
          const { lines, stop } = play(g, one, ["undo:", "card:1.1:3", id], 1), did = lines[2]?.words;
          sent++;
          if (lines.length < 2 || (did === undefined ? stop?.refused !== true : plain(did) !== plain(says))) wrong.push(`${id} is ${says}, and after an Undo: ${did ?? stop?.why}`);
        }
      }
      const acts = shipPage(g, begun(s)).acts, by = (i: number) => acts[(i * 7919) % acts.length]!, buys = acts.filter((a) => a.id.startsWith("buy:"));
      for (const [one, two] of [...Array.from({ length: 6 }, () => [by(n++), by(n++)] as const), ...buys.map((a) => [a, a] as const)]) {
        const { lines: [first, second], stop } = play(g, begun(s), splitCommands(`${one.id}; ${two.id}`), 1);
        if (first?.words !== one.says || (second !== undefined && plain(second.words) !== plain(two.says)) || (second === undefined && stop === null)) wrong.push(`${one.id}; ${two.id}: did ${first?.words}, ${second?.words}`);
        if (one !== two || !buys.includes(one)) continue;
        bought++;
        if (second !== undefined || stop?.why !== `that is chosen already: "back:${one.id}" takes it back`) wrong.push(`${one.id} twice: ${second?.words ?? stop?.why}`);
      }
    }
    expect(wrong).toEqual([]);
    expect(bought).toBeGreaterThan(3);
    expect(sent).toBeGreaterThan(0);
  }, 120_000);

  // Promise: of every small foe a fight's page says whom it hits as the turn ends, or that it hits nobody, and one that is said to strike next turn is not said to do
  // nothing then. And the map of a fight has the ways that the map of the stop before it had: every foe did "none", and only the ordered stop was left (2026-12-26).
  it("says in a fight what each small foe does this turn, and where she can go from there", async () => {
    const g = await openShip(), wrong: string[] = [];
    let ways = new Map<string, readonly string[]>(), soon = new Set<string>(), hits = 0, came = 0, maps = 0;
    for await (const s of someOf(g, 9)) {
      const { at, map, run } = shipPage(g, begun(s), { all: true }), where = `act ${s.act + 1}, stop ${s.at}`;
      if (at.place !== "fight") { ways = new Map(map!.stops.map((x) => [x.id, x.to ?? []])); soon = new Set(); continue; }
      maps++;
      // The captain at the end of an act lies behind the last stop.
      const from = run.day > run.stops ? [] : ways.get(map!.on ?? "nowhere") ?? ["not on the map"];
      if (String([...map!.next].sort()) !== String([...from].sort())) wrong.push(`${where}: at ${map!.on} the map leads to ${map!.next}`);
      const events = g.fight.step(g.fight.veiled(s.fight!), "end").events, small = at.foes.filter((x) => x.is === "small");
      for (const x of small) {
        const told = x.move.is === "meant" && x.move.hits !== undefined, does = events.some((e) => e.t === "hit" && e["by"] === x.id);
        if (told !== does) wrong.push(`${where}, turn ${at.turn}: ${x.name} ${does ? "hits" : "hits nobody"}, and its move is ${JSON.stringify(x.move)}`);
        if (does) hits++;
        if (soon.has(x.id)) { came++; if (x.move.is === "none") wrong.push(`${where}, turn ${at.turn}: ${x.name} was to strike now`); }
      }
      soon = new Set(small.filter((x) => x.next?.in === 1).map((x) => x.id));
    }
    expect(wrong).toEqual([]);
    expect(Math.min(hits, came, maps)).toBeGreaterThan(0);
  }, 180_000);

  // As with the games on our core (cli.test.ts): with the seed anybody can begin the same run beside it and see what comes (2026-12-25).
  it("leaves nothing in the player's folder, and says nothing, that tells what comes", () => {
    const said = [["new", "--seed", "424242", "--hard", "--game", "broadside", "--knows", "none"], ["show", "--all"], ["show", "--json"], ["act", "1; Next stop: 1a; Then: 2a; Go"], ["act", "End turn"], ["act", "--json", "--does", "end:"], ["act", "no such thing"], ["summary"]].map(([verb, ...rest]) => ship(verb!, ...rest));
    expect(said.map((x) => x.ok)).toEqual(said.map(() => true));
    // It was begun without the tools.
    for (const verb of ["look", "weigh"]) expect(ship(verb)).toMatchObject({ ok: false, said: expect.stringContaining("without look and weigh") as string });
    const dir = join(root, "a"), files = readdirSync(dir);
    expect(files.sort()).toEqual(["log.jsonl", "rejects.jsonl", "session.json"]);
    for (const text of [...said.map((x) => x.said), ...files.map((f) => readFileSync(join(dir, f), "utf8"))]) expect(text).not.toMatch(/424242|"seed"/);
  }, 60_000);
});
