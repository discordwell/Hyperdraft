// The wiki of a game on core as its page reads it (`wiki/entries.json`): whole, small enough for a slow line, and true.
// Each game is read once, in a file of its own beside this one, so that two are read at a time; what a foe does is played
// a second time on other luck, and what the wiki calls sure must hold.

import { isDeepStrictEqual } from "node:util";
import { brotliCompressSync } from "node:zlib";
import { beforeAll, describe, expect, it } from "vitest";
import { readManifest } from "../../../core/node/manifest.ts";
import { entriesFrom } from "../../bin/entries.ts";
import type { EntriesFrom } from "../../src/build-entries.ts";
import { buildEntries, onceIn } from "../../src/build-entries.ts";
import type { Address, Course, Entries, Turn } from "../../src/entries.ts";
import { allEntries, entryFaults, isOpen, linksOf } from "../../src/entries.ts";
import { find, indexOf, shownOf, tokens } from "../../src/find.ts";
import { straysOf } from "../../src/made/strays.ts";
import { playFight } from "../../src/made/turns.ts";

/**
 * The page fetches the file once, behind the title (packages/shell/src/wiki/entries.ts); packed as the site sends it
 * (packages/shell/node/weigh.ts). Harrow's is the largest: 148 fights and 194 answered questions in 102 KB.
 */
const MOST_PACKED = 128 * 1024;

const nameOf = (x: string): RegExp => new RegExp(`(^|[^A-Za-z])${x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^A-Za-z])`);

/** A told turn as this luck plays it: a number told as "9 to 13" is any of them. */
function asPlayed(told: Turn, played: Turn | undefined): Turn {
  const signs = told.signs.map((s, i) => {
    const [least, most] = (s.n?.split(" to ") ?? []).map(Number), n = played?.signs[i]?.n;
    return least === undefined || most === undefined || n === undefined || Number(n) < least || Number(n) > most ? s : { ...s, n, say: s.say.replace(s.n!, n) };
  });
  const moved = signs.some((s, i) => s !== told.signs[i]);
  return { ...told, signs, ...(moved && played?.takes !== undefined && played.takes <= (told.takes ?? 0) ? { takes: played.takes } : {}) };
}

/** Lines as players type them, by what each wants first: a question's id or an entry's address. */
type Asked = Readonly<Record<string, readonly string[]>>;

/** `left`: the cards, relics, foes and pages its wiki leaves out for good. `plain`: every word of it opens on a sentence for somebody who knows none of the others. */
export const wikiHolds = (id: string, left: readonly Address[] = [], { plain = false, asked }: { readonly plain?: boolean; readonly asked?: Asked } = {}): void => void describe(`${id}'s wiki`, () => {
  let from: EntriesFrom;
  let e: Entries;
  beforeAll(async () => {
    from = await entriesFrom(readManifest(id), { odds: false });
    e = buildEntries(from);
    // A loaded machine slows a test and never fails it.
  }, 600_000);

  it("leads nowhere that is not there, and speaks of nothing that is gone", () => {
    expect(entryFaults(e)).toEqual([]);
    expect(straysOf(from, e)).toEqual([]);
  });

  it("has every card, relic and foe once, but for those named here", () => {
    const { cards, relics, enemies, notOffered = [] } = from.game.content;
    // 2026-12-25: twenty-five cards that no run is offered any more stood in two games' wikis.
    const gone = new Set(notOffered.filter((x) => Object.hasOwn(cards, x)).map((x) => `c:${x}`)), named = left.filter((x) => !gone.has(x));
    const all = [...Object.keys(cards).map((x) => `c:${x}`), ...Object.keys(relics).map((x) => `r:${x}`), ...Object.keys(enemies).map((x) => `e:${x}`)];
    expect(Object.keys(from.own.without ?? {}).filter((x) => !gone.has(x)).sort()).toEqual([...named].sort());
    expect(allEntries(e).flatMap((x) => (["c", "r", "e"].includes(x.kind) ? [x.to as string] : [])).sort()).toEqual(all.filter((x) => !named.includes(x as Address) && !gone.has(x)).sort());
  });

  // Last Train, 2026-12-24: the search found The Steakhouse twice, as an event and as a page under "How to play".
  it("tells a thing in one entry: a page of the game's own that an event or a stop has the name of leads there", () => {
    const names = new Map(allEntries(e).filter((x) => x.kind !== "u" && x.it.waits?.unsaid !== true).map((x) => [x.it.name.toLowerCase(), x.to]));
    // One page is meant beside a namesake: what one sells and what he is like in a fight are two things, and each leads to the other.
    const beside = new Set(Object.keys(from.own.beside ?? {}));
    expect(e.pages.filter((p) => names.has(p.name.toLowerCase()) && !beside.has(names.get(p.name.toLowerCase())!)).map((p) => p.name)).toEqual([]);
    const stand = new Set<string>([...allEntries(e).map((x) => x.to), ...Object.keys(e.moved), ...left]);
    expect((from.terms.pages ?? []).map((p) => `u:${p.id}`).filter((to) => !stand.has(to))).toEqual([]);
  });

  // Regression (Delve!, 2026-12-24): two events said "lose NaN health", for the run they were asked of had no health.
  it("says a number wherever it counts one", () => {
    expect(JSON.stringify(e).match(/.{0,60}\b(?:NaN|Infinity|undefined)\b.{0,20}/g) ?? []).toEqual([]);
  });

  // yardkit, 2026-12-24: twelve of Only Skating's 68 words opened on the rule itself.
  it.runIf(plain)("opens every word on a plain sentence", () => {
    expect(e.words.filter((w) => w.plain === undefined).map((w) => w.id)).toEqual([]);
  });

  it("says of every foe what it is and what it does", () => {
    expect(e.foes.filter((f) => f.rule.trim() === "").map((f) => f.id), "no rule").toEqual([]);
    const course = (c: Course): boolean => c.turns.some((t) => t.signs.length > 0 || t.name !== undefined) || (c.then?.moves.length ?? 0) > 0;
    const shown = new Set(e.fights.flatMap((f) => f.rows.filter((r) => course(r.regular)).map((r) => r.foe)));
    // One that stands only in rooms told as events has its turns nowhere: the event says what it does.
    const told = (f: (typeof e.foes)[number]): boolean => f.fights.length > 0 && f.fights.every((id) => e.fights.find((x) => x.id === id)!.event !== undefined);
    const none = (id: string): boolean => from.own.foes?.[id]?.turns === false;
    expect(e.foes.filter((f) => !shown.has(f.id) && !none(f.id) && !told(f) && !(f.alone !== undefined && course(f.alone.regular))).map((f) => f.id), "no turn with a sign or a name").toEqual([]);
  });

  it("names a move that shows no sign", () => {
    const first = e.fights.flatMap((f) => f.rows.flatMap((r) => [r.regular, r.hard ?? r.regular].flatMap((c) => c.turns.slice(0, 1).map((t) => ({ t, at: `${f.id}, ${r.foe}` })))));
    expect(first.filter(({ t }) => t.name === undefined && t.signs.length === 0).map((x) => x.at)).toEqual([]);
  });

  it("tells the turns as they are played on any luck", () => {
    const some = new Set([e.fights[Math.floor(e.fights.length / 3)]!, e.fights[Math.floor((e.fights.length * 2) / 3)]!, ...e.fights.filter((f) => f.or !== undefined).slice(0, 2)]);
    for (const fight of some)
      for (const [d, seed] of [["regular", 501], ["hard", 9002], ["hard", 77]] as const) {
        const played = playFight(from.game, fight.id, d, from.read, seed);
        const told = [fight.rows, ...(fight.or ?? [])].map((all) => all.filter((r) => r.when === undefined)).map((rows) => rows.map((row, i) => {
          const course = d === "hard" ? (row.hard ?? row.regular) : row.regular;
          const its = played.filter((p) => p.foe === row.foe)[rows.slice(0, i).filter((r) => r.foe === row.foe).length];
          return { foe: row.foe, told: course.turns.map((t, k) => asPlayed(t, its?.turns[k])), played: its?.turns.slice(0, course.turns.length) };
        }));
        // One that can open in several ways is as one of them says it, whole.
        const as = told.find((rows) => rows.every((r) => isDeepStrictEqual(r.told, r.played))) ?? told[0]!;
        for (const r of as) expect(r.played, `${fight.id}, ${r.foe}, ${d}, luck ${seed}`).toEqual(r.told);
      }
  });

  it("names nothing out loud that waits unsaid", () => {
    const all = allEntries(e);
    const unsaid = all.filter((x) => x.it.waits?.unsaid === true);
    const open = all.filter((x) => x.it.waits === undefined);
    const told = JSON.stringify([open.map((x) => ({ ...x.it, later: undefined })), e.asks, e.how, e.plans, e.mistakes, e.groups, e.aims, e.sections, e.fights.filter((f) => f.waits === undefined)]);
    // Whoever speaks at an open event is known by name there; that one stands there as a foe later is what is kept.
    const others = new Set([...open.map((x) => x.it.name), ...e.events.filter((v) => v.waits === undefined).flatMap((v) => v.says?.by ?? [])]);
    expect(unsaid.filter((x) => linksOf(told).includes(x.to) || (!others.has(x.it.name) && nameOf(x.it.name).test(told))).map((x) => x.to)).toEqual([]);
  });

  it("finds something that is open from the first for each line it says one can type", () => {
    const index = indexOf(e), at = new Map(allEntries(e).map((x) => [x.to, x.it.waits]));
    const open = (to: string): boolean => isOpen(at.get(to as Address), { act: 1, met: new Set() });
    expect((e.say.examples ?? []).filter((line) => {
      const found = find(index, line);
      const shown = found === null ? null : shownOf(found);
      return !(shown?.asks.some((a) => open(a.ask.on)) || shown?.groups.some((g) => g.hits.some((h) => h.doc.entry === null || open(h.doc.entry.to))));
    })).toEqual([]);
  });

  // Regression (2026-12-24): Harrow's "How do I beat a boss?", typed as it stands, opened somebody's page, still ahead.
  it("answers each of its questions, typed as it stands, with that question first", () => {
    const index = indexOf(e), said = (q: string): string => tokens(q).join(" ");
    expect(e.asks.filter(({ q }) => {
      const shown = shownOf(find(index, q)!);
      return !shown.asksFirst || said(shown.asks[0]!.ask.q) !== said(q);
    }).map((a) => a.id)).toEqual([]);
  });

  it.runIf(asked !== undefined)("answers what players type with what they want first", () => {
    const index = indexOf(e), first = (line: string): string | undefined => {
      const shown = shownOf(find(index, line)!);
      return shown.asksFirst ? shown.asks[0]!.ask.id : shown.groups[0]?.hits[0]?.doc.to;
    };
    const lines = Object.entries(asked!).flatMap(([want, said]) => said.map((line) => [line, want]));
    expect(lines.map(([line]) => [line, first(line!)])).toEqual(lines);
  });

  // Regression (2026-12-24): the old names stood in the game's wiki for one search and were never handed to this one.
  it("finds each renamed thing by its old name, among the first it shows", () => {
    const index = indexOf(e), once = Object.entries(onceIn(from));
    expect(once.length).toBeGreaterThanOrEqual(Object.values(from.wiki.own.was ?? {}).reduce((n, of) => n + Object.keys(of).length, 0));
    expect(once.filter(([to, name]) => {
      const found = find(index, name!);
      return found === null || !shownOf(found).groups.some((g) => g.hits.some((h) => h.doc.to === to));
    })).toEqual([]);
  });

  // Regression (2026-12-24): "8 health" stood over a thing of the Beast's, which breaks at 8 Fright and has no health.
  it("calls what a foe loses by the word its own rules have for it", () => {
    const own = from.game.words;
    expect(e.say.health ?? "health").toBe(own?.healthLost ?? own?.health ?? "health");
  });

  it("is small enough for a slow line", () => {
    expect(brotliCompressSync(JSON.stringify(e)).length).toBeLessThan(MOST_PACKED);
  });
});
