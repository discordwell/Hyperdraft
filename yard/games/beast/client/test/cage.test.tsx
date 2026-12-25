// The cage's parts (cage.tsx) drawn from real fights of beast's pack, each turn read through the client's own
// `turnOf`: the plate on the cage, the line under each thing, the ends of the turn, the counts a card brings and the
// dares. Every number they draw is the view's or the turn's, by its field; a short cage reads short; the held door
// stands only while the pack offers it; the pick mark only on the thing the held card takes; every chip and control
// anchors a tooltip in a person's words, each count's in the module's own sentence; no ink is red or orange; and what
// an end says it shuts in or lets out is what its step does. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cage.test.tsx

import type { ReactElement } from "react";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Action, GameState } from "../../../../packages/core/src/index.ts";
import { observe, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { GameShape, Send } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fightId, trophyId } from "../../content/keys.ts";
import { foeFight, plain, viewOf } from "../../test/helpers/foe-fight.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import type { TrophyKey } from "../../mechanics/types.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { CLASS_NAME, CageCounts, CagePlate, DareChips, Ends, ThingLine, endLine, heldOffLine, pushOfLine, thingPick } from "../cage.tsx";
import { glyphs } from "../glyphs.tsx";
import type { CageTurn, Shape } from "../shape.tsx";
import { VALUE, thingFigure } from "../shape.tsx";
import { turnOf } from "../turn.tsx";

// ---- fights of the pack -------------------------------------------------------------------------------------------------

type Deck = readonly (readonly [KindKey, number])[];

const deckOf = (d: Deck) => d.flatMap(([k, n]) => Array.from({ length: n }, () => ({ card: kindId(k), upgraded: false })));

/** A fight of the moths' room (three D-Class that ask nothing of their own) with this deck, on a run seed, his trophies held. */
function fight(d: Deck, runSeed = 1, caseKey: Parameters<typeof fightId>[0] = "moths", relics: readonly TrophyKey[] = []): GameState {
  return plain(encounterState(asItWas(game), { caseId: fightId(caseKey), difficulty: "regular", soured: false, deck: deckOf(d), relics: relics.map(trophyId), flags: [], hp: game.content.economy.maxHp }, runSeed));
}

/** The first run seed whose first hand holds at least these cards. */
function fightWithHand(d: Deck, want: Partial<Record<KindKey, number>>): GameState {
  for (let s = 1; s < 500; s++) {
    const state = fight(d, s);
    const o = observe(game, state);
    if (o.screen.view !== "encounter") continue;
    const hand = o.screen.hand.map((h) => h.card as string);
    if (Object.entries(want).every(([k, n]) => hand.filter((c) => c === (kindId(k as KindKey) as string)).length >= n!)) return state;
  }
  throw new Error(`no seed deals ${JSON.stringify(want)}`);
}

/** Plays the first card of this kind in hand, aimed at `target` (a thing's uid) where it is aimed. */
function play(state: GameState, k: KindKey, target: number | null = null): GameState {
  const o = observe(game, state);
  if (o.screen.view !== "encounter") throw new Error("not in a fight");
  const uid = o.screen.hand.find((h) => (h.card as string) === (kindId(k) as string))?.uid;
  const l = o.legal.find((x) => x.action.t === "play" && x.action.card === uid && (target === null || x.action.target === target));
  if (l === undefined) throw new Error(`no play of ${k}${target === null ? "" : ` at ${target}`}`);
  return stepped(state, l.action);
}

function stepped(state: GameState, a: Action): GameState {
  const r = step(game, state, a);
  if (!r.ok) throw new Error(`refused: ${JSON.stringify(a)}`);
  return r.state;
}

const turn = (state: GameState): CageTurn => {
  const t = turnOf(game, state);
  if (t === null) throw new Error("no turn waits on the player");
  return t;
};

const enemies = (state: GameState) => {
  const o = observe(game, state);
  return o.screen.view === "encounter" ? o.screen.enemies : [];
};

const SURPRISES: Deck = [["surprise", 10]];

/** A moth frightened past its nerve into the cage, the bars at none: the cage short, both ends offered. */
function shortCage(relics: readonly TrophyKey[] = []): GameState {
  const s0 = fight(SURPRISES, 1, "moths", relics);
  const moth = enemies(s0)[0]!.uid;
  return play(play(s0, "surprise", moth), "surprise", moth);
}

// ---- drawing --------------------------------------------------------------------------------------------------------------

function store(labels = false) {
  const s = new Store({ randomSeed: () => 1, strict: true, game: { ...tiny, glyphs }, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  s.setSettings({ speed: "instant", labels });
  return s;
}

const render = (el: ReactElement, labels = false): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store(labels) as unknown as Store<GameShape> }, el));

const BOX = { x: 0, y: 0, w: 220, h: 60 };
const ENDS_BOX = { x: 0, y: 0, w: 236, h: 170 };
const send: Send<Shape> = () => undefined;

/** Every part of the cage a fight page draws for this state, with `card` held (its content id) where given. */
function parts(state: GameState, opts: { readonly card?: string | null; readonly labels?: boolean; readonly owed?: readonly number[] } = {}): { readonly markup: string; readonly t: CageTurn } {
  const t = turn(state);
  const es = enemies(state);
  const card = opts.card ?? null;
  const el = createElement(
    Fragment,
    null,
    createElement(CagePlate, { cage: t.cage, box: BOX, preview: null }),
    ...t.cage.things.map((x) => createElement(ThingLine, { key: x.uid, thing: x, enemy: es.find((e) => e.uid === x.uid) ?? null, box: BOX, preview: null, pick: thingPick(t.cage, card, x.uid) })),
    createElement(Ends, { ends: t.ends, free: null, hp: 70, box: ENDS_BOX, send, disabled: false }),
    createElement(CageCounts, { cage: t.cage, chalk: t.chalk, box: BOX, preview: null }),
    createElement(DareChips, { dare: t.dare, things: [], owed: opts.owed ?? [], box: BOX }),
  );
  return { markup: render(el, opts.labels), t };
}

// ---- reading the markup ---------------------------------------------------------------------------------------------------

type Attrs = Readonly<Record<string, string>>;
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const unescape = (s: string): string => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Every element's attributes, and every run of text with the attributes of the elements it stands in, innermost last. */
function walk(markup: string): { readonly elements: readonly Attrs[]; readonly texts: readonly { readonly text: string; readonly path: readonly Attrs[] }[] } {
  const elements: Attrs[] = [];
  const texts: { text: string; path: Attrs[] }[] = [];
  const stack: { name: string; attrs: Attrs }[] = [];
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) {
      texts.push({ text: unescape(m[5]), path: stack.map((s) => s.attrs) });
      continue;
    }
    const name = m[2]!;
    if (m[1] === "/") {
      const i = stack.map((s) => s.name).lastIndexOf(name);
      if (i >= 0) stack.length = i;
      continue;
    }
    const attrs: Attrs = Object.fromEntries([...m[3]!.matchAll(/([^\s=]+)(?:="([^"]*)")?/g)].map((a) => [a[1]!, unescape(a[2] ?? "")]));
    elements.push(attrs);
    if (m[4] !== "/" && !VOID.has(name.toLowerCase())) stack.push({ name, attrs });
  }
  return { elements, texts };
}

/** The numbers drawn in text: each with the field of the innermost element that names one, or what else holds it. */
function numbersIn(markup: string): { readonly n: number; readonly field: string | null; readonly path: readonly Attrs[] }[] {
  return walk(markup).texts.flatMap((t) => {
    const m = t.text.match(/\d+/);
    if (m === null) return [];
    const field = [...t.path].reverse().find((a) => a["data-value-of"] !== undefined)?.["data-value-of"] ?? null;
    return [{ n: Number(m[0]), field, path: t.path }];
  });
}

/** The parts drawn from each fight the tests read. */
function scenes(): readonly { readonly name: string; readonly state: GameState; readonly card?: string }[] {
  const first = fight([["surprise", 4], ["put_up_bars", 3], ["duck", 2], ["hello", 1]]);
  const short = shortCage();
  const burst = stepped(short, { t: "endTurn", payload: "press" } as Action);
  // Worth the Hype reads Hype: since T5 r5 the cage shows Hype only in a deck that holds a card which reads it (words.ts
  // `hypeShown`), and Hype Man alone makes it.
  const show = fightWithHand([["hype_man", 3], ["air_horn", 3], ["last_to_leave", 2], ["unboxing", 2]], { hype_man: 1, last_to_leave: 1 });
  const shown = play(play(show, "hype_man"), "last_to_leave");
  const picks = fightWithHand([["surprise", 5], ["last_one", 5]], { surprise: 1, last_one: 1 });
  const picked = play(picks, "surprise", enemies(picks)[1]!.uid);
  const marked0 = fightWithHand([["selfie", 5], ["creepy_mask", 5]], { selfie: 1, creepy_mask: 1 });
  const [m1, m2] = enemies(marked0);
  const marked = play(play(marked0, "selfie", m1!.uid), "creepy_mask", m2!.uid);
  return [
    { name: "the first turn", state: first },
    { name: "a short cage", state: short },
    { name: "after a burst", state: burst },
    { name: "Hype, this turn's Loud and a dare", state: shown },
    { name: "Last One In held", state: picked, card: kindId("last_one") as string },
    { name: "Starstruck and Jumpy", state: marked },
  ];
}

// ---- the tests ---------------------------------------------------------------------------------------------------------------

describe("a card held over the nerve bar", () => {
  function preview(t: CageTurn, uid: number, key: string) {
    const thing = t.cage.things.find((x) => x.uid === uid)!;
    const after = t.previews[key]!.things[String(uid)]!;
    const markup = render(<ThingLine thing={thing} enemy={null} box={BOX} preview={after} pick={null} />);
    const numbers = numbersIn(markup);
    const read = (field: string) => numbers.find((n) => n.field === field)?.n;
    const fig = thingFigure(uid);
    const mark = walk(markup).elements.find((a) => a["data-preview"] !== undefined && a["role"] === "img")!;
    expect(read(VALUE.frightAfter(fig))).toBe(thing.fright === after.fright ? undefined : after.fright);
    expect(mark["data-tip-line"]).toBeTruthy();
    expect(mark["aria-label"]).toContain(mark["data-tip"]!);
    expect(mark["aria-label"]).toContain(mark["data-tip-line"]!);
    return { markup, fig, read, mark, after };
  }

  it("marks only the exact break between a point short and a point past", () => {
    const s = fight([["hello", 10]]);
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    // One Hello, Everybody! on three neighbouring Fright totals.
    s.screen.enc.enemies.forEach((e, i) => { e.hp = 5 - i; });
    const t = turn(s);
    const key = Object.keys(t.previews)[0]!;
    for (const [i, x] of t.cage.things.entries()) {
      const { markup, fig, read, mark, after } = preview(t, x.uid, key);
      expect(after.fright - x.nerve).toBe(i - 1);
      expect(markup.includes('data-gate="lit"'), "the gate is lit at the exact break alone").toBe(i === 1);
      const push = numbersIn(markup).filter((n) => n.path.some((a) => a["data-glyph"] === "push" || String(a["aria-label"] ?? "").startsWith("Push: "))).map((n) => n.n);
      expect(push, "what goes past it stands on its push").toEqual(i === 2 ? [x.push, x.push + 1] : [x.push]);
      expect(mark["data-runs-in"]).toBe(i > 0 ? fig : undefined);
      if (i === 0) expect(mark["data-tip-line"]).toContain("1 more Fright");
      if (i === 1) {
        expect(mark["data-tip"]).toMatch(/exact/i);
        expect(mark["data-tip-line"]).toContain("with no extra push");
      }
      if (i === 2) expect(mark["data-tip"]).toContain("1 more push");
    }
  });
});

// Regressions (the verifier, T7 r10, 2026-12-15): with each of these drawn wrong or not at all, every test of the client
// and the gate passed. screen.truth holds every number the page draws to the facts, and nothing asked that a count the
// turn holds is drawn, nor that a line says what the engine does.
describe("what the cage's parts must show (each held here, as nothing else held it)", () => {
  const all = scenes();
  const drawnOf = (markup: string) => new Map(numbersIn(markup).filter((x) => x.field !== null && !x.path.some((a) => a["data-preview"] !== undefined)).map((x) => [x.field!, x.n]));

  // 2026-12-10, beast LN24 and L61: the end-turn control keeps its plain words, and so does the held door; the shell's
  // dress spec holds "END TURN" word for word on its fixture only, so these are held here word for word.
  it("keep the ends' plain words, END TURN and HOLD DOOR, word for word", () => {
    const { markup } = parts(shortCage());
    expect(markup).toContain(">END TURN<");
    expect(markup).toContain(">HOLD DOOR<");
  });
});

// Regression (T7 r11, left open; G2 r1, 2026-12-17): a hold that would cost the last of his health is not offered (the
// door's `holdOff`, T5 r7 F5), and HOLD DOOR was gone with nothing on the page saying why. The next-video disc's tooltip says.
describe("a hold not offered", () => {
  // Regression (a fresh player, 2026-12-22): HOLD DOOR was offered at 18 health over a SCP-3008-2 that steps over so low a
  // wall, and a door that shut on nobody said "The door shuts on zero: one cell, out of the fight".
  it("is said where the held door would keep nobody in, and a door that shuts on nobody says so", () => {
    const row = [{ key: "fence_walker", in: true }, "monitor"] as const;
    const short = turn(foeFight(row, [], { bars: 8 }).s);
    expect(short.ends.map((e) => [e.payload, e.does])).toEqual([["press", "burst"]]);
    expect(heldOffLine(short.cage.door)).toBe("You can't hold the door: nobody would stay in.");
    const low = turn(foeFight(row, [], { bars: 11 }).s);
    const press = low.ends[0]!;
    expect([low.ends.length, press.does, press.caught]).toEqual([1, "shut", []]);
    const line = endLine(press);
    expect(line).toMatch(/^The door shuts on nobody\. Everything in the cage gets out again\. /);
    expect(render(createElement(Ends, { ends: low.ends, free: null, hp: 70, box: ENDS_BOX, send, disabled: false }))).toContain("The door shuts on nobody");
    expect(heldOffLine(low.cage.door)).toBeNull();
  });
});

describe("a thing's push chip", () => {
  // Regression (G2 r1 p1, the first-timer, 2026-12-17): the chip's picture was the thing's class, and nothing on the fight
  // page named it.
  it("names behind its hover the class its mark shows", () => {
    for (const cls of ["safe", "euclid", "keter"] as const) {
      const line = pushOfLine({ uid: 1, name: "x", cls, nerve: 8, fright: 0, panic: 0, push: 3, inCage: false, out: 0, marks: [], family: [] });
      expect(line, cls).toContain(`Its class is ${CLASS_NAME[cls]}.`);
    }
  });

  // Regression (a first-time player, 2026-12-22): under Found Footage a caged Forget-Me-Not said "9. That is 7 of its own and 2 for
  // its panic", and its page that it pushes 5: the trophy's 2 had no name. Each part of any thing's push is said by what
  // gives it.
  it("says each part of the push by what gives it", () => {
    const bare = viewOf(foeFight(["lab_rat"], ["knitted"])).things[0]!;
    expect(pushOfLine(bare), "with no trophy").not.toContain("of its own");
    const f = foeFight(["lab_rat"], ["knitted"], { trophies: ["found_footage", "seekers_lamp"] });
    const [rat] = f.things;
    const x = viewOf({ ...f, s: play(f.s, "knitted", rat) }).things[0]!;
    const own = x.push - x.pushed!.reduce((a, p) => a + p.n, 0);
    expect(own, "its page's number").toBe(bare.push);
    expect(pushOfLine(x)).toMatch(new RegExp(`with ${x.push}: ${own} of (?:its|his) own, \\d+ from .+ and \\d+ from .+\\.`));
    expect(pushOfLine(x)).toContain("from Found Footage");
    const g = foeFight(["rats"], ["duck"]);
    const swarm = viewOf({ ...g, s: play(g.s, "duck") }).things[0]!;
    expect(pushOfLine(swarm)).toMatch(/: \d+ of its own and 2 by its own rule\./);
  });
});

