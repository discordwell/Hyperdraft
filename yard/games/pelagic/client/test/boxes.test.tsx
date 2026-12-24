// Every box of a hunt, as it is written: what is pointed at is explained in one or two plain sentences, never to be read
// twice (the owner's measure, 2026-12-23). This reads the words of all of them off the drawn page, in many turns of every
// hunt with orders given, and lists each that has more than two sentences or 25 words. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/boxes.test.tsx
//   BOXES=<a folder of saved runs> ... prints the list for those too.
//   EVERY=<a file> ... writes every box to it.

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FIGHTS } from "../../content/keys.ts";
import { Water } from "../../test/helpers/water.ts";
import { engine } from "../engine.tsx";
import { statusLine } from "../table.tsx";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import type { PgState, Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { NO_DRAFT } from "../turn.tsx";

const [SENTENCES, WORDS] = [2, 25];

type Said = { readonly title: string; readonly line: string };
const plain = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** The boxes of the page of a state, on this form. */
function boxesOf(s: PgState, form: "desk" | "phone"): Said[] {
  const b = boxFor(form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form);
  if (!b.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  const page = createElement(Fight, { model: store.getSnapshot().model, send: () => null, box: b.box });
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, page)));
  const cards = mechOf(engine.observe(s))!.fall.followers.flatMap((f) => [f, ...f.guests].map((c) => c.text.replace(/^Guest\. ?/, ""))).filter((t) => t !== "");
  const names = mechOf(engine.observe(s))!.fall.followers.map((f) => f.name).filter((n) => n.includes(" "));
  // What Dazzle does is one sentence for each side, by its own rule.
  const own = (line: string): string => names.reduce((l, n) => l.replaceAll(n, "One"), [...cards, statusLine("dazzled")].reduce((l, t) => l.replace(t, "").replace(/ \([^()]*\)/, ""), line)).trim();
  return [...html.matchAll(/data-tip="([^"]*)" data-tip-line="([^"]*)"/g)].map((x) => ({ title: plain(x[1]!), line: own(plain(x[2]!)) }));
}

const sentences = (line: string): number => (line.match(/[.!?](?=\s|$)/g) ?? []).length;
const words = (line: string): number => line.split(/\s+/).filter((w) => w !== "").length;
/** A list is read line by line, and what the card of one that waits says is the card's. */
const long = (x: Said): boolean => x.line.split("\n").some((l) => sentences(l) > SENTENCES || words(l) > WORDS);
/** The same box with other numbers is one box. */
const shape = (x: Said): string => `${x.title}|${x.line}`.replace(/\d+/g, "N");

/** This state, and the same with each follower told, one after another, to do what the turn's `i`th answer is. */
function told(s: PgState, i: number): PgState[] {
  const all = [s];
  for (const f of engine.observe(s).turn === null ? [] : Object.keys(engine.observe(s).turn!.choices)) {
    const at = all.at(-1)!;
    const c = engine.observe(at).turn?.choices[Number(f)]?.filter((x) => x.key !== null && x.order.kind !== "w") ?? [];
    const r = c.length === 0 ? null : engine.step(at, c[i % c.length]!.key!);
    if (r?.ok === true) all.push(r.state);
  }
  return all;
}

function gather(states: Iterable<PgState>): ReadonlyMap<string, Said> {
  const found = new Map<string, Said>();
  for (const s of states) if (s.inner.screen.screen === "encounter") for (const form of ["desk", "phone"] as const) for (const x of boxesOf(s, form)) if (!found.has(shape(x))) found.set(shape(x), x);
  return found;
}
/** A boss's own rule is told whole to whoever points at it, in the owner's words of 2026-12-21. */
const TOLD_WHOLE = "Its own rule";
const listed = (found: ReadonlyMap<string, Said>): string[] => {
  const whole = new Set([...found.values()].filter((x) => x.title === TOLD_WHOLE).map((x) => shape({ ...x, title: "" })));
  return [...found.values()].filter((x) => !whole.has(shape({ ...x, title: "" })) && long(x)).sort((a, b) => a.title.localeCompare(b.title)).map((x) => `${x.title} [${sentences(x.line)}, ${words(x.line)}] ${x.line}`);
};

const HERS = ["grouper", "rockfish", "moray", "krill", "wreckfish", "goatfish"];
function* hunts(): Generator<PgState> {
  let i = 0;
  for (const { key, act } of FIGHTS) {
    let s: PgState = { inner: new Water({ hunt: key, floor: HERS.slice(i % 3, (i % 3) + 3), hand: ["nip", "krill", "scraps"], kin: [`kin-squid-${act}`, `kin-thread-${act}`], food: 4 }).state, draft: NO_DRAFT, spending: false };
    for (let turn = 0; turn < 3; turn++) {
      const all = told(s, i++);
      yield all[0]!;
      if (all.length > 1) yield all.at(-1)!;
      const end = engine.observe(all.at(-1)!).turn?.end.key;
      const r = end === undefined ? null : engine.step(all.at(-1)!, end);
      if (r?.ok !== true || r.state.inner.screen.screen !== "encounter") break;
      s = r.state;
    }
  }
}

describe("the boxes of a hunt", () => {
  it("explain in one or two sentences", () => {
    const found = gather(hunts());
    expect(found.size).toBeGreaterThan(60);
    const over = listed(found);
    if (process.env["BOXES"] !== undefined) console.log(over.join("\n"));
    if (process.env["EVERY"] !== undefined) writeFileSync(process.env["EVERY"], [...found.values()].map((x) => `${x.title}: ${x.line}`).sort().join("\n"));
    expect(over).toEqual([]);
  }, 600_000);

  const box = (s: PgState, title: RegExp): string => boxesOf(s, "desk").find((x) => title.test(x.title))!.line;
  const order = (s: PgState, kind: "s" | "g"): PgState => {
    const r = engine.step(s, Object.values(engine.observe(s).turn!.choices).flat().find((c) => c.key !== null && c.order.kind === kind)!.key!);
    if (!r.ok) throw new Error(r.reason);
    return r.state;
  };

  it("of a hunter pointed at say its own rule, as its plate does", () => {
    // Regression (a stranger, 2026-12-24): "At Gloves I pointed at the shark himself and never at the box, so I thought there was no help."
    const s: PgState = { inner: new Water({ hunt: "boss-1b" }).state, draft: NO_DRAFT, spending: false };
    expect(box(s, /^Gloves$/)).toBe(box(s, /^Its own rule$/));
  });

  it("of a strike with Through say its own sum, with whoever stands before it or would", () => {
    // Regression (a stranger, 2026-12-23, over a strike of 4 with Bosun before it: "0 reaches you. A strike with Through goes on past a guard"): two fights and three guards to learn what the arrow with a bar means.
    const s: PgState = { inner: new Water({ hunt: "a1-shark", floor: ["rockfish"] }).state, draft: NO_DRAFT, spending: false };
    const [strike] = engine.observe(s).turn!.outcome!.after!.hunt;
    const reaches = Math.max(0, strike!.lands - 2 - 1);
    expect(box(s, /^Strike /)).toBe(`It goes through a guard, but loses the guard's toughness and 1 more: with Rockfish, ${reaches} reaches you.`);
    const guarded = order(s, "g");
    expect(engine.observe(guarded).turn!.outcome!.after!.hunt[0]!.reaches).toBe(reaches);
    expect(box(guarded, /^Strike /)).toBe(`It goes through Rockfish, but loses its 2 toughness and 1 more: ${reaches} reaches you. Rockfish sinks.`);
  });

  it("of a follower with orders say what will happen in its order, and name whoever it happens with", () => {
    // Regression (the same stranger, over a stung Rockfish that a Thread blocks): five sentences, the last thing first, and "it" was three creatures.
    const w = new Water({ hunt: "a1-shark", floor: ["rockfish"], kin: ["kin-thread-1"] });
    w.s.followers[0]!.stung = 1;
    const s = order({ inner: w.state, draft: NO_DRAFT, spending: false }, "s");
    expect(box(s, /^Rockfish$/)).toMatch(/^Strikes Thread for \d+ and takes \d+ back\. Then its Sting takes \d+ as your next turn starts, and it sinks\.$/);
  });

  it("of one of Gloves' pack say whom it bites and for how much, and his rule for how much each does", () => {
    // Regression (2026-12-24): of a Silky with nobody to bite, and of one that bites Gloves, it said "it strikes you for 2". (A stranger, 2026-12-23: "HOW MUCH more the pack bites. Not written.")
    const s: PgState = { inner: new Water({ hunt: "boss-1b", floor: ["sperm-whale", "sperm-whale", "sperm-whale"] }).state, draft: NO_DRAFT, spending: false };
    const to = (at: PgState, follower: number, kind: "s" | "g", guards?: string): PgState => {
      const r = engine.step(at, engine.observe(at).turn!.choices[follower]!.find((c) => c.key !== null && c.order.kind === kind && c.order.guards === guards)!.key!);
      if (!r.ok) throw new Error(r.reason);
      return r.state;
    };
    const { fall } = mechOf(engine.observe(s))!;
    const ids = fall.followers.map((f) => f.id);
    const a = ids[0];
    const his = fall.strikes.filter((x) => typeof x.ref === "string").map((x) => x.ref as string);
    const silky = (at: PgState): string => box(at, /^Silky$/).split(". Then ")[1]!;
    const guarded = his.reduce((at, ref, i) => to(at, ids[i]!, "g", ref), s);
    expect([silky(s), silky(to(s, a!, "s")), silky(guarded)]).toEqual(["it strikes you for 2.", "it bites the hunter for 2, and strikes you for 2.", "it bites nobody, for nobody bleeds this turn."]);
    expect(box(s, /^Its own rule$/)).toMatch(/^His pack bites whoever bled this turn, even him, for 2\./);
  });

  const dir = process.env["BOXES"] ?? "";
  it.skipIf(dir === "")("of a folder of saved runs, listed", () => {
    const saves = readdirSync(dir).filter((f) => f.endsWith(".json")).flatMap((f) => { const s = JSON.parse(readFileSync(join(dir, f), "utf8")) as PgState; return s.inner?.screen?.screen === "encounter" && s.inner.schema === 13 ? [s] : []; });
    const found = gather((function* () { for (const [i, s] of saves.entries()) yield* told(s, i); })());
    console.log(`${saves.length} saves, ${found.size} boxes\n${listed(found).join("\n")}\n---- the rest\n${[...found.values()].filter((x) => !long(x)).map((x) => `${x.title}: ${x.line}`).sort().join("\n")}`);
  }, 600_000);
});
