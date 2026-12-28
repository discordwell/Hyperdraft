// The act's map (grid.tsx): every stop and road ahead, whoever waits at the end of it, where the names on it lead, the marks
// she plans her way with, what is roped off behind her, and what a place she has been to has left on a fight ahead.

import { beforeAll, expect, it, vi } from "vitest";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, newRun, seed } from "../../../../packages/core/src/index.ts";
import { aheadOf, waysThrough } from "../../../../packages/shell/gfx/page-reads.ts";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { isGuarded } from "../../../../packages/shell/src/ui/click.ts";
import { ENTRIES } from "../../../../packages/shell/src/wiki/entries.ts";
import { forgetPages, reachAct, setFramed, setGameTerms } from "../../../../packages/shell/src/wiki/pages.ts";
import type { Knot } from "../../../../packages/shell/test/mounted.ts";
import { entriesFrom } from "../../../../packages/wiki/bin/entries.ts";
import { buildEntries } from "../../../../packages/wiki/src/build-entries.ts";
import type { Entries } from "../../../../packages/wiki/src/entries.ts";
import { allEntries } from "../../../../packages/wiki/src/entries.ts";
import { game } from "../../content/index.ts";
import { BOSSES, fight } from "../../content/keys.ts";
import { run } from "../../test/helpers/stops.ts";
import { cutOut } from "../art.tsx";
import { DOORS } from "../doors.ts";
import type { ZineMapProps } from "../grid.tsx";
import { ZineMap, layerOf, leadsOn } from "../grid.tsx";
import client from "../index.tsx";
import { bossFoe, caseAt } from "../stop-figure.tsx";
import { FORMS, boxAt, frame, live, markup, stands, storeAt, within } from "./page.tsx";

type Facts = ZineMapProps["map"];
const mapOf = (s: GameState): Facts => layerOf(storeAt(s).getSnapshot().model).map!;
/** The page of the map, the gods' offer beside it walked past. */
const pageOf = (s: GameState, form: (typeof FORMS)[number] = "desk"): string => markup(storeAt(s), boxAt(form));
const plain = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
/** The first tag of the page with this attribute at this value (at any, where none is given), read by the names of its attributes. */
const tag = (html: string, name: string, is = '[^"]*') => {
  const t = new RegExp(`<[a-z]+ [^>]*${name}="${is}"[^>]*>`).exec(html)?.[0];
  return t === undefined ? null : (of: string): string | null => ((m) => (m === null ? null : plain(m[1]!)))(new RegExp(` ${of}="([^"]*)"`).exec(t));
};
/** The first look at the map of each act, in the first runs. (The last act's one road is the Rest before her, and its page the Rest.) */
const MAPS = [1, 2, 3].flatMap((n) => [...new Map([...run(n)].filter((s) => s.screen.screen === "board" && s.run.act < 4).reverse().map((s) => [s.run.act, s])).values()]);

it("draws every stop and road ahead, each stop its kind with that kind's word under the pointer, and the last its boss's name", () => {
  for (const s of MAPS) {
    const map = mapOf(s), ahead = aheadOf(map), html = pageOf(s), roads = [...html.matchAll(/ data-path="([^"]*)"/g)].map((m) => plain(m[1]!));
    for (const id of ahead.stops) {
      const stop = map.stops.find((x) => x.id === id)!, at = tag(html, ATTR.stop, id)!;
      expect(at("data-stop-kind"), id).toBe(stop.kind);
      expect(at("data-tip"), id).toContain(stop.kind === LAST_STOP ? stop.name! : map.kinds[stop.kind]!);
    }
    expect(ahead.paths.map(([a, b]) => `${a}>${b}`).filter((r) => !roads.includes(r))).toEqual([]);
  }
});

// The owner, 2026-12-24: who waits stands on the map from the first step, and in every act how Lord Alabaster fights: he
// says it where he is pointed at.
it("ends each act's road on whoever this run was dealt, with what he does, and has Lord Alabaster before his dome on the way there", () => {
  for (const [key, open] of Object.entries(DOORS)) {
    const { act } = BOSSES[key]!;
    if (act === 4) continue; // its one road's page is the Rest before her
    const html = markup(storeAt(open(1)), boxAt("desk")), last = html.slice(html.indexOf('data-region="at-the-end"')), dome = tag(html, "data-region", "at-the-dome");
    expect([tag(last, "data-stands")!("data-stands"), [...html.matchAll(/data-does="([^"]*)"/g)].map((m) => m[1])], key).toEqual([cutOut(bossFoe(fight(key))!), [key]]);
    expect([dome?.("aria-label") ?? null, dome === null || dome("data-tip-line") !== ""], key).toEqual([act < 3 ? "Lord Alabaster" : null, true]);
  }
});

let entries: Entries;
beforeAll(async () => {
  entries = buildEntries(await entriesFrom(readManifest("only-skating"), { odds: false }));
  vi.stubGlobal("document", { baseURI: "http://localhost/play/" });
  vi.stubGlobal("fetch", async () => new Response(JSON.stringify(entries)));
  await ENTRIES.want();
  vi.unstubAllGlobals();
}, 120_000);
/** Where what stands on a map leads: each stop, Lord Alabaster before his dome, and the sign under who waits at the end. */
function leads(s: GameState) {
  const map = mapOf(s), html = markup(storeAt(s), boxAt("desk"), <ZineMap map={map} open={{}} act={s.run.act} w={1728} h={820} />), to = (name: string, is?: string): string => tag(html, name, is)?.("data-thing") ?? "nowhere";
  return { map, stops: map.stops.map((x) => ({ s: x, to: to(ATTR.stop, x.id) })), lord: to("data-region", "at-the-dome"), sign: to("data-does") };
}

// Regressions (2026-12-24): a boss and the three stops of the undercity led to the words Boss, Fight and Hard fight, and Lord
// Alabaster, whose three ways have his one name, nowhere; and so did every boss and his sign until the wiki's entries were here,
// which come behind the title.
it("leads from each name on it to whoever stands there, else to such a stop's page, and to a boss's own page before the wiki is here", () => {
  const named = new Map(allEntries(entries).map(({ to, it }) => [to as string, it.name])), comers = (kase: string): string[] => ((c) => [c.enemies, ...(c.waves ?? []).map((w) => w.enemies)].flat().map((e) => `e:${String(e.enemy)}`))(game.content.cases[kase as CaseId]!);
  const reached = (act: number): void => { forgetPages(); setFramed(true); reachAct(act); };
  for (const s of MAPS) {
    reached(s.run.act);
    const { map, stops } = leads(s);
    for (const { s: x, to } of stops) {
      const there = caseAt(x);
      if (x.kind === LAST_STOP) expect(to, x.case).toBe(`e:${bossFoe(x.case!)}`);
      else if (there !== undefined) expect(comers(there.id), `${x.kind} ${x.name}`).toContain(to);
      else expect(named.get(to), `${x.kind} ${to}`).toBe(map.kinds[x.kind]!);
    }
  }
  const first = MAPS.find((s) => s.run.act === 1)!;
  // The way he fights this time is told once his act was reached, and till then all three are.
  for (const [act, to] of [[2, "u:alabaster"], [3, `e:${bossFoe(leads(first).map.bosses![0]!.case)}`]] as const) expect([reached(act), leads(first).lord]).toEqual([undefined, to]);
  forgetPages();
  setGameTerms(client.words.terms, client.words.title);
  for (const s of MAPS) {
    const { stops, sign } = leads(s), end = stops.find((x) => x.s.kind === LAST_STOP && x.s.case !== undefined);
    if (end !== undefined) expect([end.to, sign]).toEqual([`e:${bossFoe(end.s.case!)}`, `e:${bossFoe(end.s.case!)}`]);
  }
});

// BRIEF 5.178 (the owner, 2026-12-25): "I really have to mouse over to see where I can reach". The ways there were pale till then.
it("lights at a stop pointed at the ways there and all that can still be reached from it, and nothing else", async () => {
  let lit = 0;
  for (const s of MAPS) {
    const map = mapOf(s), page = await live(storeAt(s), "desk", <ZineMap map={map} open={{}} act={s.run.act} w={1728} h={812} />);
    const roads = (is: string) => page.of("line").flatMap((l) => (l["data-lit"] === is ? [l["data-path"]!] : [])).sort();
    for (const { id } of map.stops) {
      await page.point("data-stop", id);
      const { there, on } = waysThrough(map, id);
      expect([roads("there"), roads("on")], `act ${s.run.act}, ${id}`).toEqual([there, on]);
      lit += there.length + on.length;
      await page.point("nowhere");
    }
    await page.away();
  }
  expect(lit).toBeGreaterThan(100);
});

it("a mark of hers is on a stop she can still come to, goes with the last way there, and is back with an Undo", async () => {
  const s = frame("run"), map = mapOf(s), to = (m: Facts, id: string): readonly string[] => m.paths.flatMap(([a, b]) => (a === id ? [b] : [])), on = (id: string): ReadonlySet<string> => leadsOn(map, id)?.stops ?? new Set();
  /** The same act once she has gone on to `id`. */
  const goneTo = (id: string): Facts => ({ ...map, at: id, next: to(map, id), stops: map.stops.map((x) => (x.id === id ? { ...x, been: "taken" as const } : to(map, map.at!).includes(x.id) ? { ...x, been: "passed" as const } : x)) }) as Facts;
  /** Two she may go to now, and a stop only the first of them leads on to. */
  const next = to(map, map.at!), [one, other, far] = next.flatMap((a) => next.flatMap((b) => [...on(a)].filter((x) => a !== b && !on(b).has(x)).map((x) => [a, b, x] as const)))[0]!;
  const store = storeAt(s), drawn = (now: Facts) => <ZineMap map={now} open={{}} act={1} w={1728} h={812} />, marks = async (now: Facts): Promise<number> => {
    await page.draws(drawn(now));
    return page.of("svg").filter((x) => x["data-planned"] !== undefined).length;
  };
  const page = await live(store, "desk", drawn(map));
  await page.point("data-control", `plot-${far}`);
  await page.click();
  expect([await marks(map), await marks(goneTo(one)), await marks(goneTo(other)), await marks(map)]).toEqual([1, 1, 0, 1]);
});

// Regression (played by somebody new, 2026-12-24): a finger on the rope, the hand or the grey man was answered with the fight
// that had stood there, its coin and its card, as if it could still be fought.
it.each(FORMS)("a stop she has skated says that it is shut and who has it, and one she went past that she did (%s)", (form) => {
  const { run: r } = hardOrNot(1), map = r.run.map!, went = map.stops.reduce<(typeof map.stops)[number][]>((on, x) => (on.length < 6 && (on.length === 0 ? x.row === 0 : (on.at(-1)!.to as readonly string[]).includes(x.id)) ? [...on, x] : on), []), ids = went.map((x) => x.id);
  const s = { ...r, run: { ...r.run, map: { ...map, at: ids.at(-1)!, taken: ids, passed: map.stops.filter((x) => x.row < 6 && !ids.includes(x.id)).map((x) => x.id) } } } as unknown as GameState, html = pageOf(s, form);
  for (const x of mapOf(s).stops.filter((y) => y.been !== undefined && y.id !== ids.at(-1))) {
    const at = tag(html, ATTR.stop, x.id)!, under = (went.find((y) => y.id === x.id) as { readonly detour?: boolean } | undefined)?.detour === true;
    if (x.been === "taken") expect([at("data-tip"), at("data-tip-line")], x.id).toEqual(["Shut", under ? "There's no way back in the undercity." : "Lord Alabaster has this place now."]);
    else expect(`${at("data-tip")} ${at("data-tip-line")}`, x.id).toMatch(/^[A-Z][a-z ]+ Walked past/);
  }
});

/** A run at its first map, on Regular and on Hard. */
function hardOrNot(n: number): Record<"run" | "hard", GameState> {
  const of = (difficulty: "regular" | "hard") => ({ ...newRun(game, { seed: seed(n), difficulty }), screen: { screen: "board" } }) as unknown as GameState;
  return { run: of("regular"), hard: of("hard") };
}

// Regression (2026-12-24, somebody's whole evening): a fight had taken 100 off the act's boss, and the map said nothing of it.
it.each(FORMS)("what a place has left on a fight ahead stands on whom it touches from the moment she has it (%s)", (form) => {
  const left = (of: object): string => pageOf(((s) => (Object.assign(s.run.mech!, { line: { bar: null, notches: {}, marks: { act: 1, of } } }), s))(hardOrNot(1).hard), form), on = (html: string) => new Set([...html.matchAll(/data-left-here="(\w+)"/g)].map((x) => x[1]!));
  expect([on(left({})), on(left({ home: 2 })), on(left({ home: 2, tip: 1 }))]).toEqual([new Set(), new Set(["home"]), new Set(["home", "tip"])]);
  expect(left({ home: 2 })).toContain("\u2212100");
});

// Regressions (played by thumb, 2026-12-24 and before): on a small phone, and beside the gods' offer, the act's page is larger
// than its box, and it opened with three of four ways on out of the box. The trunk's page-run leaves out what a box scrolls to.
it("opens on a small phone with every way on whole in its box", async () => {
  const boards = [1, 2, 3].flatMap((n) => [...run(n)].filter((s) => s.screen.screen === "board" && s.run.act < 4)), store = storeAt(boards[0]!), on = await stands(null);
  // Nobody lays out the page here: what is made on it is as high inside as its style says.
  const page = document as unknown as { body: Knot; createElement: (name: string) => Knot }, made = page.createElement;
  page.createElement = (name) => ((k) => Object.defineProperty(k, "clientHeight", { get: () => k.offsetHeight }))(made(name));
  await on.after(() => on.draw(within(store, boxAt("phone", [640, 300]))));
  const seen = { across: 0, down: 0 }, out: string[] = [];
  for (const s of boards) {
    await on.after(() => { store.loadFixture(s as never); store.settleNow(); });
    const all = page.body.all(), at = all.find((k) => k.attrs.get("data-region") === "map-scroll") as (Knot & { readonly scrollLeft?: number; readonly scrollTop?: number }) | undefined;
    if (at === undefined) continue;
    const { scrollLeft: left = 0, scrollTop: top = 0 } = at, inner = at.firstElementChild!;
    if (inner.offsetWidth > at.offsetWidth) seen.across++;
    if (inner.offsetHeight > at.offsetHeight) seen.down++;
    for (const way of all.filter((k) => k.attrs.get("data-stop-been") === "next")) {
      const x = Number.parseFloat(String(way.style["left"])) - left, y = Number.parseFloat(String(way.style["top"])) - top;
      if (!(x >= 0 && y >= 0 && x + way.offsetWidth <= at.offsetWidth && y + way.offsetHeight <= at.offsetHeight)) out.push(`act ${s.run.act}, ${way.attrs.get("data-stop")}: ${Math.round(x)} ${Math.round(y)} in ${at.offsetWidth} by ${at.offsetHeight}`);
    }
  }
  expect(out).toEqual([]);
  expect(Object.values(seen).every((n) => n > 9), JSON.stringify(seen)).toBe(true);
});

// Regressions (2026-12-28): WALK ON, and a press where the shop had stood on the smaller map, was a fight nothing takes back. The
// answer to that took too many: a run played by program stood still after the window had changed its size, and after the last of the
// gods' offer was taken, for nobody had told it that the press would go nowhere.
it("a press for a stop that went from there with the gods' offer goes nowhere and says so before, and one after the window changed is as any", async () => {
  const boards = [1, 2, 3].flatMap((n) => [...run(n)].filter((s) => s.screen.screen === "board" && s.run.act < 4)), on = await live(storeAt(boards[0]!), "desk"), body = (document as unknown as { body: Knot }).body;
  type Stop = { readonly id: string; readonly k: Knot; readonly x: number; readonly y: number };
  /** The stops she may go to, each with its middle on the page. */
  const ways = (): readonly Stop[] => body.all().filter((k) => k.attrs.get("data-stop-been") === "next" && k.attrs.has("data-action-key")).map((k) => {
    let [x, y] = [k.offsetWidth / 2, k.offsetHeight / 2];
    for (let up: Knot | null = k; up !== null && up.attrs.get("data-region") !== "map"; up = up.parentNode) (x += Number.parseFloat(String(up.style["left"])) || 0), (y += Number.parseFloat(String(up.style["top"])) || 0);
    return { id: k.attrs.get(ATTR.stop)!, k, x, y };
  });
  const under = { k: null as Knot | null };
  Object.assign(document, { elementFromPoint: () => under.k });
  /** The one of `now` that lies where another of `was` stood. */
  const elsewhere = (was: readonly Stop[], now: readonly Stop[]): Stop | undefined => now.find((n) => was.some((o) => o.id !== n.id && Math.hypot(o.x - n.x, o.y - n.y) < o.k.offsetWidth / 2));
  /** Whether a press there, made now or `later`, takes her on; and whether the page had said that it would not. */
  const pressed = async (store: ReturnType<typeof storeAt>, { id, k, x, y }: Stop, later = 0): Promise<{ readonly goes: boolean; readonly said: boolean }> => {
    const at = performance.now() + later, moves = () => store.getSnapshot().shell.revision, before = moves();
    under.k = k;
    const said = isGuarded({ x, y, at });
    await on.point(ATTR.stop, id);
    await on.click({ detail: 1, clientX: x, clientY: y, timeStamp: at });
    return { goes: moves() !== before, said };
  };
  const seen = { offer: 0, window: 0 };
  for (const s of boards) {
    const fresh = async (size: readonly [number, number]) => {
      const store = storeAt(s);
      await on.after(() => on.draw(within(store, boxAt("desk", size))));
      return store;
    };
    const walk = storeAt(s).getSnapshot().model.legal.find((l) => l.key === "mech:debt:walk");
    if (walk !== undefined) for (const later of [0, 5000]) {
      const store = await fresh([1728, 934]), was = ways();
      await on.after(() => { store.send({ kind: "act", key: walk.key }); store.settleNow(); });
      const there = elsewhere(was, ways());
      if (there === undefined) break;
      seen.offer++;
      expect(await pressed(store, there, later), `act ${s.run.act}, ${there.id}, ${later} ms later`).toEqual(later === 0 ? { goes: false, said: true } : { goes: true, said: false });
    }
    if (walk !== undefined) continue;
    const store = await fresh([1366, 768]), was = ways();
    await on.after(() => on.draw(within(store, boxAt("desk", [1440, 900]))));
    const there = elsewhere(was, ways());
    if (there === undefined) continue;
    seen.window++;
    expect(await pressed(store, there), `act ${s.run.act}, ${there.id}, the window made larger`).toEqual({ goes: true, said: false });
  }
  expect(Math.min(seen.offer, seen.window), JSON.stringify(seen)).toBeGreaterThan(0);
});
