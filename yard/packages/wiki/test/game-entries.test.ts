// The wiki of every game on core as its page reads it (`wiki/entries.json`): whole, small enough for a slow line, and true.
// Each game is read once; what a foe does is played a second time on other luck, and what the wiki calls sure must hold.

import { gzipSync } from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { entriesFrom } from "../bin/entries.ts";
import type { EntriesFrom } from "../src/build-entries.ts";
import { buildEntries } from "../src/build-entries.ts";
import type { Address, Course, Entries } from "../src/entries.ts";
import { allEntries, entryFaults, linksOf } from "../src/entries.ts";
import { straysOf } from "../src/made/strays.ts";
import { playFight } from "../src/made/turns.ts";

/** Each game, with the cards, relics, foes and pages its wiki leaves out for good. */
const GAMES: Readonly<Record<string, readonly Address[]>> = {
  // An empty boxcar is no card of a deck: it stands on the train at the start of some fights.
  "last-train": ["c:boxcar"],
  beast: [],
  // What a stop of the map says is said there.
  delve: ["u:run.rest", "u:run.trader", "u:run.hard-fight", "u:run.fight", "u:run.event", "u:run.boss"],
};

/** The page fetches the file as the wiki is opened. */
const MOST_PACKED = 90 * 1024;

const nameOf = (x: string): RegExp => new RegExp(`(^|[^A-Za-z])${x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^A-Za-z])`);

describe.each(Object.entries(GAMES))("%s's wiki", (id, left) => {
  let from: EntriesFrom;
  let e: Entries;
  beforeAll(async () => {
    from = await entriesFrom(readManifest(id));
    e = buildEntries(from);
  }, 120_000);

  it("leads nowhere that is not there, and speaks of nothing that is gone", () => {
    expect(entryFaults(e)).toEqual([]);
    expect(straysOf(from.own, e)).toEqual([]);
  });

  it("has every card, relic and foe once, but for those named here", () => {
    const { cards, relics, enemies } = from.game.content;
    const all = [...Object.keys(cards).map((x) => `c:${x}`), ...Object.keys(relics).map((x) => `r:${x}`), ...Object.keys(enemies).map((x) => `e:${x}`)];
    expect(Object.keys(from.own.without ?? {}).sort()).toEqual([...left].sort());
    expect(allEntries(e).flatMap((x) => (["c", "r", "e"].includes(x.kind) ? [x.to as string] : [])).sort()).toEqual(all.filter((x) => !left.includes(x as Address)).sort());
  });

  it("says of every foe what it is and what it does", () => {
    expect(e.foes.filter((f) => f.rule.trim() === "").map((f) => f.id), "no rule").toEqual([]);
    const course = (c: Course): boolean => c.turns.some((t) => t.signs.length > 0) || (c.then?.moves.length ?? 0) > 0;
    const shown = new Set(e.fights.flatMap((f) => f.rows.filter((r) => course(r.regular)).map((r) => r.foe)));
    // One that stands only in rooms told as events has its turns nowhere: the event says what it does.
    const told = (f: (typeof e.foes)[number]): boolean => f.fights.length > 0 && f.fights.every((id) => e.fights.find((x) => x.id === id)!.event !== undefined);
    // Nor has one that no fight sends and that never shows a sign: a door, a terminal. Its rules say what it does.
    const still = (f: (typeof e.foes)[number]): boolean => f.fights.length === 0 && f.alone === undefined && f.exact !== undefined;
    expect(e.foes.filter((f) => !shown.has(f.id) && !told(f) && !still(f) && !(f.alone !== undefined && course(f.alone.regular))).map((f) => f.id), "no turn with a sign").toEqual([]);
  });

  it("names a move that shows no sign", () => {
    const turns = e.fights.flatMap((f) => f.rows.flatMap((r) => [r.regular, r.hard ?? r.regular].flatMap((c) => c.turns.slice(0, 1))));
    expect(turns.filter((t) => t.name === undefined), "a foe's first turn there").toEqual([]);
  });

  it("gives no turns to a fight that is told as an event, and leads to that event", () => {
    const [fight, event] = [e.fights.find((f) => f.kind === "plain" && f.event === undefined)!, e.events[0]!];
    const told = buildEntries({ ...from, own: { ...from.own, toldIn: { ...from.own.toldIn, [fight.id]: event.id } } });
    const its = told.fights.find((f) => f.id === fight.id)!;
    expect(its.event).toBe(event.id);
    expect(its.rows.map((r) => r.foe)).toEqual(fight.rows.map((r) => r.foe));
    expect(its.rows.flatMap((r) => [...r.regular.turns, ...(r.hard?.turns ?? [])])).toEqual([]);
    expect(told.fights.filter((f) => f.id !== fight.id)).toEqual(e.fights.filter((f) => f.id !== fight.id));
    expect(entryFaults(told)).toEqual([]);
    expect(entryFaults({ ...told, fights: [{ ...its, event: "no_such" }] })).toContain(`fight ${fight.id}: nothing stands at v:no_such`);
    expect(straysOf({ toldIn: { no_such: event.id } }, told)).toEqual(["toldIn speaks of the fight no_such, which is not there"]);
  });

  it("tells the turns as they are played on any luck", () => {
    const some = [e.fights[Math.floor(e.fights.length / 3)]!, e.fights[Math.floor((e.fights.length * 2) / 3)]!];
    for (const fight of some)
      for (const [d, seed] of [["regular", 501], ["hard", 9002]] as const) {
        const played = playFight(from.game, fight.id, d, from.read, seed);
        const nth = new Map<string, number>();
        for (const row of fight.rows) {
          const k = nth.get(row.foe) ?? 0;
          nth.set(row.foe, k + 1);
          const course = d === "hard" ? (row.hard ?? row.regular) : row.regular;
          expect(played.filter((p) => p.foe === row.foe)[k]?.turns.slice(0, course.turns.length), `${fight.id}, ${row.foe}, ${d}`).toEqual(course.turns);
        }
      }
  });

  it("names nothing out loud that waits unsaid", () => {
    const all = allEntries(e);
    const unsaid = all.filter((x) => x.it.waits?.unsaid === true);
    const open = all.filter((x) => x.it.waits === undefined);
    const told = JSON.stringify([open.map((x) => ({ ...x.it, later: undefined })), e.asks, e.how, e.plans, e.mistakes, e.groups, e.aims, e.sections, e.fights.filter((f) => f.waits === undefined)]);
    const others = new Set(open.map((x) => x.it.name));
    expect(unsaid.filter((x) => linksOf(told).includes(x.to) || (!others.has(x.it.name) && nameOf(x.it.name).test(told))).map((x) => x.to)).toEqual([]);
  });

  it("is small enough for a slow line", () => {
    expect(gzipSync(JSON.stringify(e)).length).toBeLessThan(MOST_PACKED);
  });
});
