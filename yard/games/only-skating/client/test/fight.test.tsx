// The fight unit's tests (T7 r1, 2026-12-14: table.tsx, line.tsx, fight.tsx, gestures.tsx; brought to the T4 r4 rules
// by unit client, 2026-12-20). The fight's layout holds three foes, the line and a hand of ten inside every size of the
// grid with no part over another, and its tallest figure over half the art check's figure band; a trooper stands a head
// over Scuff and the big ones half again her height. Every legal action of a boss fight with a Bailiff standing has its
// gesture's target on the page; a card with a foe is picked up by a press, played by a press on its foe's plate or
// figure, rings its foes while dragged, and with one foe plays from a drop anywhere on the stage, against one foe as
// against three; the line dragged rings every foe it can land on (LN503); each landing mark's claims are what the
// engine's own step does, and a landing of four of a kind wears the word Ultimate (LN509); the sticker says "End turn",
// the ride by its glyph with a line open, and is drawn off with why while she cannot ride; every glyph the fight draws is
// one the look draws, and a foe's hit is its party's want. Run from yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/fight.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { FIGURE_LEAST } from "../../../../harness/checks/screen/figure-size.check.ts";
import { heldTo, saysIn } from "../../../../harness/checks/page/sweep.tsx";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { seedsOf } from "../../../../packages/sim/src/seeds.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { edit, endTurn, fightOf, read } from "../../test/helpers/fight.ts";
import { AIMED_LOOK, playAt, playsOf } from "../fight.tsx";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { glyphs } from "../glyphs.tsx";
import { CONTROL, DROP, END, GLYPHS, PARTY_FACES, SEL, ZONE } from "../shape.tsx";
import { LINE_UID, SKATE_WITH_HER, STICKER_W, ULTIMATE } from "../line.tsx";
import { blessingsOf } from "../../mechanics/debt/blessings.ts";
import { armOf } from "../../mechanics/state.ts";
import { BAR_H, END_W, intentOf, layoutOf, scaleOf, slotsOf } from "../table.tsx";
import { turnOf } from "../turn.tsx";
import { AIMING, blessingOfGod, handUid as uidInHand, lay, owing, tricksOf, uidOf } from "./pack.tsx";

const engine = client.engine;

const inside = (r: Rect, w: number, h: number): boolean => r.x >= 0 && r.y >= 0 && r.x + r.w <= w + 0.5 && r.y + r.h <= h + 0.5;
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The design box of each window size of the grid. */
const boxes = SIZE_GRID.map(([w, h]) => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return { name: `${w}x${h}`, box: b.box };
});

// ---- fights ---------------------------------------------------------------------------------------------------------------

/** The uid of the hand's first card of a key. */
const handUid = (_g: unknown, s: GameState, k: CardKey): number => uidInHand(s, k);

/** Act 1's boss while she owes a debt of the Carver's: the Pay Wagon and his Bailiff, three Ollies in the line. */
function bossWithABailiff(): GameState {
  const s = fightOf(game, fight("a1-boss"), STARTER, { seed: seedsOf("dev", 1)[0]!, act: 1, debt: (r) => owing(r, [blessingOfGod("spin")]) });
  return lay(s, ["ollie", "ollie", "ollie", "brace", "brace"], ["ollie", "ollie", "ollie"], 3);
}

/** Three troopers of the Levy on the stairs: the hand dealt, and the same with two Ollies in the line. */
const troopers = (): GameState => fightOf(game, fight("a1-first-boots"), STARTER);
const troopersWithALine = (): GameState => lay(troopers(), ["ollie", "ollie", "brace", "brace", "boneless"], ["ollie", "ollie"], 3);
/** The same with the first trooper at 1 health, so the landing on him fells him and carries on to the next. */
const troopersFelled = (): GameState =>
  edit(game, troopersWithALine(), (es) => {
    es.enc.enemies[0]!.hp = 1;
  });
/** The troopers with four spins on the bar: a landing of four of a kind, an Ultimate (LN509). */
const troopersFourSpins = (): GameState => {
  const spin = tricksOf("spin")[0]!;
  let s = troopers();
  for (let i = 0; i < 4 && read(game, s).enc.mech!["line"] !== undefined && (read(game, s).enc.mech!["line"] as { bar: { spin: number } }).bar.spin < 4; i++) s = lay(s, [spin, spin, spin, spin, spin], [spin]);
  return s;
};

/** A Greedygut on his second turn: she is Grabbed; three Ollies in the line. */
function grabbed(): GameState {
  const s = endTurn(game, fightOf(game, fight("a2-first-scouts"), STARTER, { act: 2 }), "ride").state;
  return lay(s, ["ollie", "ollie", "ollie", "brace", "brace"], ["ollie", "ollie", "ollie"], 3);
}

/** The page a state draws, at a window's size, settled, as markup; `then` acts on the page's store before it is drawn. */
function page(state: GameState, size: readonly [number, number] = [1024, 768], then?: (store: Store<Shape>) => void): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  then?.(store);
  const b = boxFor({ w: size[0], h: size[1] });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** Whether markup draws an element a selector of `[attr="value"]` parts names (the gesture table's selectors). */
function drawn(markup: string, selector: string): boolean {
  const want = [...selector.matchAll(/\[([\w-]+)="([^"]*)"\]/g)].map((m) => ` ${m[1]}="${m[2]!.replaceAll("&", "&amp;")}"`);
  if (want.length === 0) throw new Error(`a selector with no attribute: ${selector}`);
  return [...markup.matchAll(/<[a-zA-Z][^>]*>/g)].some((t) => want.every((a) => t[0].includes(a)));
}

/** The opening tags of markup that carry an attribute, each with its value. */
const tagsWith = (markup: string, attr: string): { readonly tag: string; readonly value: string }[] => [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${attr}="([^"]*)"[^>]*>`, "g"))].map((m) => ({ tag: m[0], value: m[1]! }));

// ---- the tests ------------------------------------------------------------------------------------------------------------

describe("the fight's layout", () => {
  const three = [1, 2, 3].map((uid) => ({ uid, enemy: "trooper" }));

  // The integrator, 2026-12-14: laid out over the foes the replay had folded in, the first foe of a fight stood where
  // one foe stands and jumped aside when the second walked in (gfx/input/start.spec.ts, motion off, a pop).
  it("keeps a foe's place while the next walks in: the first of three stands where it stands once all three are in", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(troopers() as Shape["state"]);
    store.settleNow();
    const whole = store.getSnapshot().model;
    const v = whole.view!;
    const first = { ...whole, view: { ...v, encounter: { ...v.encounter!, enemies: v.encounter!.enemies.slice(0, 1) } } };
    for (const { box } of boxes) {
      const all = client.views.stage(whole, box)!.figures;
      const alone = client.views.stage(first, box)!.figures;
      expect(alone.map((f) => f.id)).toEqual(["hero", "e1"]);
      for (const f of alone) expect(f.feet, f.id).toEqual(all.find((x) => x.id === f.id)!.feet);
    }
  });
  for (const { name, box } of boxes) {
    it(`holds three foes, the line and ten cards inside ${name} with no part over another`, () => {
      const { w, h } = box.size;
      const l = layoutOf(box, three);
      const hand = slotsOf(l, 10).map((r): Rect => ({ x: r.x + l.hand.x, y: r.y + l.hand.y, w: r.w, h: r.h }));
      const parts: [string, Rect][] = [
        ["her plate", l.hero.plate],
        ...l.foes.map((f): [string, Rect] => [`foe ${f.uid}'s plate`, f.plate]),
        ...l.foes.map((f): [string, Rect] => [`foe ${f.uid}'s landing mark`, { x: f.land.x - 26, y: f.land.y - 26, w: 52, h: 52 }]),
        ["the line", l.line],
        ["the piles", l.counters],
        ["the sticker's column", l.endColumn],
        ["the hand", l.hand],
      ];
      for (const [what, r] of [...parts, ...hand.map((r, i): [string, Rect] => [`card ${i + 1}`, r])]) expect(inside(r, w, h), `${what} at ${name}`).toBe(true);
      for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) expect(meet(parts[i]![1], parts[j]![1]), `${parts[i]![0]} and ${parts[j]![0]} at ${name}`).toBe(false);
      // The line and the plates stand on the stage, over the hand's band; every card stands in the hand.
      expect(l.line.y + l.line.h).toBeLessThanOrEqual(l.bandTop);
      for (const r of hand) expect(r.x >= l.hand.x - 0.5 && r.x + r.w <= l.hand.x + l.hand.w + 0.5, `a card in the hand at ${name}`).toBe(true);
      // Each intent's row (a chip's height over its anchor) stands under the run bar.
      for (const f of l.foes) expect(f.intent.y - 36, `foe ${f.uid}'s intent at ${name}`).toBeGreaterThanOrEqual(BAR_H);
      // The sticker's column holds UNDO (a press's least, 44, and its frame) and the sticker, 20 from the edge.
      expect(l.endColumn.w).toBe(END_W);
      expect(END_W).toBeGreaterThanOrEqual(20 + STICKER_W + 12 + 48);
      // The line sits under her feet.
      expect(l.line.x).toBeLessThan(l.hero.feet.x);
      expect(l.line.x + l.line.w).toBeGreaterThan(l.hero.feet.x);
    });

    it(`stands the tallest figure of every fight over half the figure band at ${name}`, () => {
      const least = FIGURE_LEAST * box.size.h;
      const fights = [three, [1, 2, 3, 4, 5, 6].map((uid) => ({ uid, enemy: "crawler" })), [{ uid: 1, enemy: "pay_wagon" }], [{ uid: 1, enemy: "knight_captain" }]];
      for (const foes of fights) {
        const l = layoutOf(box, foes);
        const tallest = Math.max(l.hero.height, ...l.foes.map((f) => f.height));
        expect(tallest, `${foes.map((f) => f.enemy).join(", ")} at ${name}`).toBeGreaterThanOrEqual(least);
        // Every head and its intent stands on the stage; the plates and landing marks stand apart, inside the box.
        for (const f of l.foes) expect(f.feet.y - f.height).toBeGreaterThanOrEqual(l.stage.y);
        for (const [i, f] of l.foes.entries()) {
          expect(inside(f.plate, box.size.w, box.size.h)).toBe(true);
          if (i > 0) expect(meet(l.foes[i - 1]!.plate, f.plate)).toBe(false);
          expect(f.land.x - 26).toBeGreaterThanOrEqual(f.plate.x - 1);
          expect(f.land.x + 26).toBeLessThanOrEqual(f.plate.x + f.plate.w + 1);
        }
      }
    });
  }

  it("stands a trooper a head over Scuff, and a brute, an Attendant and one of the Unbending half again her height", () => {
    const l = layoutOf(boxes[2]!.box, ["trooper", "brute", "attendant", "knight"].map((enemy, i) => ({ uid: i + 1, enemy })));
    const [trooper, brute, attendant, knight] = l.foes.map((f) => f.height / l.hero.height);
    expect(trooper).toBeCloseTo(1.2, 1);
    for (const x of [brute, attendant, knight]) expect(x).toBeCloseTo(1.5, 1);
    expect(scaleOf("crawler")).toBeLessThan(1);
  });
});

describe("the fight's gestures", () => {
  it("draws the target of every legal action of a boss fight with a Bailiff standing, at two sizes", () => {
    const s = bossWithABailiff();
    const legal = engine.legal(engine.observe(s));
    // The line is open: the wagon and the Bailiff can each be landed on, and she can ride.
    expect(legal.map((l) => l.key)).toEqual(expect.arrayContaining([END.land(uidOf(s, "pay_wagon")), END.land(uidOf(s, "bailiff_spin")), END.ride]));
    for (const size of [[1024, 768], [1440, 900]] as const) {
      const m = page(s, size);
      for (const l of legal) {
        const g = gestures(l, engine.observe(s));
        const at = g.kind === "drag" ? [g.from, g.to] : g.kind === "click" ? [g.at] : [];
        for (const sel of at) expect(drawn(m, sel), `${l.key}: ${sel} at ${size.join("x")}`).toBe(true);
      }
    }
  });

  it("drags a landing from the line onto its foe, drags a card onto the stage, and presses the sticker for a ride", () => {
    const s = troopersWithALine();
    const obs = engine.observe(s);
    for (const l of engine.legal(obs)) {
      const g = gestures(l, obs);
      if (l.key.startsWith("endTurn:land:")) expect(g).toEqual({ kind: "drag", from: SEL.control(CONTROL.line), to: SEL.drop(DROP.foe(Number(l.key.split(":")[2]))) });
      else if (l.key.startsWith("endTurn:")) expect(g).toEqual({ kind: "click", at: SEL.control(CONTROL.endTurn) });
      else if (l.action.t === "play") expect(g.kind).toBe("drag");
    }
  });
});

/** The opening tag of the hand's control that holds a card. */
const controlOf = (markup: string, uid: number): string => {
  const card = [...markup.matchAll(/<[a-zA-Z][^>]*>/g)].find((t) => t[0].includes(` data-card-uid="${uid}"`) && t[0].includes(` data-card-zone="hand"`));
  if (card === undefined) throw new Error(`no hand card ${uid}`);
  const before = markup.slice(0, card.index);
  return before.slice(before.lastIndexOf("<button")).match(/^<button[^>]*>/)![0];
};

// Regression (LN4015, the owner, 2026-12-12: "I need to drag it fully to make it clear that I want to play, instead of
// releasing it back into my hand just because I'm clicking"): a card with no foe took no press at all, so a click on an
// Ollie did nothing and nothing on the page said where it went.
describe("a card with no foe", () => {
  const hand: readonly CardKey[] = ["ollie", "ollie", "brace", "boneless", "brace"];
  for (const [what, first] of [["one foe", "a1-orders"], ["three foes", "a1-first-boots"]] as const) {
    it(`is picked up by a press against ${what}, and played by a press on the stage, which is there only while it is held`, () => {
      const s = lay(fightOf(game, fight(first), [...STARTER]), hand, []);
      const rest = page(s, [1440, 900]);
      const places = (m: string) => tagsWith(m, "data-control").filter((t) => t.value === "play-here");
      expect(places(rest)).toEqual([]);
      expect(rest).not.toContain("where it goes.");
      for (const k of new Set(hand)) {
        const uid = handUid(game, s, k);
        const plays = playsOf(engine.legal(engine.observe(s)), uid);
        expect(plays, k).toHaveLength(1);
        const tag = controlOf(rest, uid);
        expect(tag, k).toContain(' data-control="aim"');
        expect(tag, k).not.toContain(" disabled");
        const m = page(s, [1440, 900], (store) => store.send({ kind: "local", msg: { t: "aim", card: uid } }));
        expect(places(m), k).toHaveLength(1);
        expect(places(m)[0]!.tag, k).toContain(`data-action-key="${plays[0]!.key}"`);
        expect(m, k).toContain("Click where it goes.");
      }
    });
  }
});

// The owner's play, 2026-12-19, on Hard at a desktop's size: "I can't seem to play pressure flip!". In a fight of one foe
// (the Unbending Captain, the Provost) Pressure Flip was drawn as a card with one play: a press on it did nothing and
// rang no foe, so the foe's plate took no press after it; a drag up onto the stage, as every card with no foe is played,
// sprang it back; nothing marked the foe while it was dragged. Only a drop inside the foe's own box played it.
// T4 r4 (2026-12-20): no card of the pool takes a foe (its Pressure Flip puts a flip on the bar and Block, no target),
// so these run on whichever card of the pool takes one (test/pack.tsx `AIMING`), and wait while none does; the line
// dragged onto a foe, the gesture that takes one now, is held under "a landing mark".
describe.skipIf(AIMING === null)("a card with a foe", () => {
  const aiming = AIMING ?? "pressure_flip";
  const hand: readonly CardKey[] = [aiming, "ollie", "ollie", "brace", "boneless"];
  const deck: readonly CardKey[] = [...STARTER, aiming];
  /** The card in hand against one foe (the Unbending Captain), and against three troopers. */
  const fights = { "one foe": () => lay(fightOf(game, fight("a1-orders"), deck), hand, []), "three foes": () => lay(fightOf(game, fight("a1-first-boots"), deck), hand, []) } as const;
  const aimed: readonly CardKey[] = [aiming];
  /** The foes whose plates are ringed as a card's targets. */
  const ringed = (markup: string): string[] => tagsWith(markup, "data-plate-of").filter((t) => t.tag.includes(`outline:${AIMED_LOOK.outline}`)).map((t) => t.value);
  const foesOf = (s: GameState): string[] => read(game, s).enc.enemies.map((e) => DROP.foe(e.uid as number));

  for (const [what, make] of Object.entries(fights)) {
    // Asked 2026-12-19: the keys stay as they were, Enter playing a card with one foe to be for at once.
    it(`picks up Pressure Flip and Carve by a press against ${what}, never a press that does nothing; Enter plays one with one foe at once, and picks up one with several`, () => {
      const s = make();
      const legal = engine.legal(engine.observe(s));
      const m = page(s, [1440, 900]);
      for (const k of aimed) {
        const uid = handUid(game, s, k);
        const plays = playsOf(legal, uid);
        const tag = controlOf(m, uid);
        expect(tag, k).toContain(' data-control="aim"');
        expect(tag, k).not.toContain(" disabled");
        expect(tag, k).toContain("pick it up and then pick them");
        // The key its button sends on Enter (the shell's ActionButton): its one play with one foe, none with several.
        expect(tag.match(/ data-action-key="([^"]*)"/)?.[1] ?? null, k).toBe(plays.length === 1 ? plays[0]!.key : null);
      }
    });

    it(`plays a card picked up by a press on its foe's plate or its figure, against ${what}`, () => {
      const s = make();
      const uid = handUid(game, s, aiming);
      const plays = playsOf(engine.legal(engine.observe(s)), uid);
      expect(plays.map((p) => p.target).sort()).toEqual(read(game, s).enc.enemies.map((e) => e.uid as number).sort());
      const m = page(s, [1440, 900], (store) => store.send({ kind: "local", msg: { t: "aim", card: uid } }));
      expect(ringed(m).sort()).toEqual(foesOf(s).sort());
      for (const p of plays) {
        const plate = tagsWith(m, "data-plate-of").find((t) => t.value === DROP.foe(p.target!))!;
        const plateAt = m.indexOf(plate.tag);
        expect(m.slice(plateAt, m.indexOf("</div>", plateAt + plate.tag.length) + 1), `the plate of ${p.target}`).toContain(`data-action-key="${p.key}"`);
        expect(tagsWith(m, "data-control").filter((t) => t.value === "aim-at" && t.tag.includes(`data-action-key="${p.key}"`)), `the figure of ${p.target}`).toHaveLength(1);
      }
    });

    it(`rings every foe a dragged card can be played on against ${what}, and none for a card with no foe`, () => {
      const s = make();
      const held = (k: CardKey): string[] => {
        drags.set({ uid: handUid(game, s, k), from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 120, h: 170, over: null });
        try {
          return ringed(page(s, [1440, 900]));
        } finally {
          drags.set(null);
        }
      };
      for (const k of aimed) expect(held(k).sort(), k).toEqual(foesOf(s).sort());
      expect(held("ollie")).toEqual([]);
      expect(ringed(page(s, [1440, 900]))).toEqual([]);
    });
  }

  it("plays a card with one foe to be for wherever on the stage it is dropped, and one with several only on its foe", () => {
    for (const [what, make] of Object.entries(fights)) {
      const s = make();
      const plays = playsOf(engine.legal(engine.observe(s)), handUid(game, s, aiming));
      expect(playAt(plays, DROP.stage), what).toBe(plays.length === 1 ? plays[0]!.key : null);
      for (const p of plays) expect(playAt(plays, DROP.foe(p.target!)), what).toBe(p.key);
    }
  });
});

describe("a landing mark", () => {
  it("claims what the engine's own step does, on every foe it takes from and on her health", () => {
    const states = [bossWithABailiff(), troopersWithALine(), grabbed(), troopersFelled()];
    expect(turnOf(troopersFelled())!.ends.some((e) => e.took.some((t) => t.falls))).toBe(true);
    let held = 0;
    for (const s of states) {
      const before = engine.observe(s);
      for (const c of saysIn(page(s))) {
        if ("bad" in c) throw new Error(c.bad);
        for (const key of c.on) {
          if (!key.startsWith("endTurn:")) continue;
          const r = engine.step(s, key as never);
          if (!r.ok) throw new Error(`${key}: ${r.reason}`);
          const v = heldTo(client, c, before, engine.observe(r.state));
          // Every claim is read (the integrator, 2026-12-14): a foe a landing fells leaves the fight, so a `hits` claim on
          // it was left unread by page.says-true (466 claims at the gate's sweep, on 30 felled foes).
          expect(typeof v === "object" && v !== null ? v.unread : null, `${c.what} ${c.n} of ${c.of} on ${key}`).toBeNull();
          expect(v, `${c.what} ${c.n} of ${c.of} on ${key}`).toBeNull();
          held++;
        }
      }
    }
    expect(held).toBeGreaterThanOrEqual(6);
  });

  it("stands on each foe the line can land on, and only on the grabber while she is Grabbed", () => {
    const three = troopersWithALine();
    expect(tagsWith(page(three), "data-land").map((t) => t.value).sort()).toEqual(read(game, three).enc.enemies.map((e) => `e${e.uid}`).sort());
    const s = grabbed();
    const grabber = turnOf(s)!.ends.filter((e) => e.kind === "land").map((e) => `e${e.foe}`);
    expect(grabber).toHaveLength(1);
    expect(tagsWith(page(s), "data-land").map((t) => t.value)).toEqual(grabber);
  });

  it("draws nothing while the line is empty", () => {
    expect(tagsWith(page(troopers()), "data-land")).toEqual([]);
  });

  // LN503 (2026-12-19): the screen shows where a thing held can go. The line held in a drag rings every foe it can land on.
  it("rings every foe the line can land on while the line is dragged, and none at rest", () => {
    const s = troopersWithALine();
    expect(tagsWith(page(s), "data-ringed")).toEqual([]);
    drags.set({ uid: LINE_UID, from: ZONE.line, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 200, h: 40, over: null });
    try {
      const ringed = tagsWith(page(s), "data-land").filter((t) => t.tag.includes('data-ringed="true"')).map((t) => t.value);
      expect(ringed.sort()).toEqual(read(game, s).enc.enemies.map((e) => `e${e.uid}`).sort());
    } finally {
      drags.set(null);
    }
  });

  // LN509 (2026-12-19): a line that lands four tricks of one kind is an Ultimate, a named thing with its own word on screen.
  it("wears the word Ultimate on a landing of four of a kind, and on no other", () => {
    const four = troopersFourSpins();
    expect((read(game, four).enc.mech!["line"] as { bar: { spin: number } }).bar.spin).toBeGreaterThanOrEqual(4);
    const lands = tagsWith(page(four), "data-land");
    expect(lands.length).toBeGreaterThan(0);
    for (const t of lands) expect(t.tag).toContain('data-ultimate="spin"');
    expect(page(four)).toContain(`>${ULTIMATE}<`);
    for (const t of tagsWith(page(troopersWithALine()), "data-land")) expect(t.tag).not.toContain("data-ultimate");
  });
});

// LN621, LN622 (2026-12-19): Skate with her, a second control beside the landing, only while it is listed: Velvet stands
// to be put to 1 by this landing, Scuff holds eight blessings free and clear after it, and the line holds the 8x4.
describe("Skate with her", () => {
  /** The Last Park with eight blessings awake and the 8x4 on the bar, a line that puts Velvet to 1 (planted). */
  const theSecret = (): GameState => {
    const ids = blessingsOf(armOf(game)).slice(0, 8);
    const s = fightOf(game, fight("a4-park"), STARTER, { act: 3, debt: (r) => ({ ...r, blessings: ids.map((b, i) => ({ id: b.id, god: b.god, act: 1 + Math.floor(i / 2), debt: i + 1, awake: true })), nextId: 9 }) });
    return edit(game, s, (es) => {
      const l = es.enc.mech!["line"] as unknown as { bar: Record<string, number>; cards: unknown[]; trickPoints: number };
      l.bar = { spin: 8, grind: 8, hands: 8, flip: 8 };
      l.cards.push({ uid: es.enc.piles.hand[0]!.uid as number, key: "ollie", tier: 0, points: 200, plain: false, put: { spin: 0, grind: 0, hands: 0, flip: 0 } });
      l.trickPoints = 200;
    });
  };

  it("stands beside Velvet's landing, by the bible's words, carrying the skate, while it is listed", () => {
    const s = theSecret();
    const skate = turnOf(s)!.ends.find((e) => e.kind === "skate")!;
    expect(skate).toBeDefined();
    const m = page(s, [1440, 900]);
    const t = tagsWith(m, "data-skate");
    expect(t.map((x) => x.value)).toEqual([`e${skate.foe}`]);
    expect(t[0]!.tag).toContain(`data-action-key="${skate.key}"`);
    const at = m.indexOf(t[0]!.tag);
    expect(m.slice(at, m.indexOf("</button>", at)).replace(/<[^>]*>/g, "")).toContain(SKATE_WITH_HER);
    expect(SKATE_WITH_HER).toBe("Skate with her");
  });

  it("is drawn nowhere else", () => {
    for (const s of [troopersWithALine(), bossWithABailiff(), troopersFourSpins()]) expect(tagsWith(page(s), "data-skate")).toEqual([]);
  });
});

describe("the sticker", () => {
  const sticker = (m: string) => {
    const t = tagsWith(m, "data-control").find((x) => x.value === CONTROL.endTurn);
    if (t === undefined) throw new Error("no sticker drawn");
    const at = m.indexOf(t.tag);
    return { tag: t.tag, words: m.slice(at, m.indexOf("</button>", at)).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() };
  };

  // 2026-12-15 (T7 r1 p1, the rules looker's found 4; L61-dress): it read "Ride on" with a line open, which two of three
  // cold readers did not take for the end of the turn. It keeps its plain words, the ride drawn beside them by its glyph.
  it('says "End turn" with a line open or none, carrying that end, the ride drawn by its glyph', () => {
    const m = page(troopersWithALine());
    const open = sticker(m);
    expect(open.words).toBe("End turn");
    expect(open.tag).toContain(`data-action-key="${END.ride}"`);
    const at = m.indexOf(open.tag);
    expect(m.slice(at, m.indexOf("</button>", at))).toContain('data-glyph="ride"');
    const empty = sticker(page(troopers()));
    expect(empty.words).toBe("End turn");
    // With nothing in the line she can only stay on, which is the ride (2.1).
    expect(empty.tag).toContain(`data-action-key="${END.ride}"`);
    const none = page(troopers());
    const from = none.indexOf(empty.tag);
    expect(none.slice(from, none.indexOf("</button>", from))).not.toContain('data-glyph="ride"');
  });

  it("is drawn off, with why, while she cannot ride with a line open", () => {
    const s = grabbed();
    const t = sticker(page(s));
    expect(t.words).toBe("End turn");
    expect(t.tag).toContain("disabled");
    expect(t.tag).not.toContain("data-action-key");
    expect(t.tag).toContain(`data-tip-line="${turnOf(s)!.noRide!}"`);
  });

  // The integrator, 2026-12-14: while Grabbed or Whistled the sticker was off with its reason only in its tooltip, which
  // screen.pending-choice fails (a disabled control that moves the turn on says why on the screen).
  it("draws why it is off beside it, the words its aria-describedby names", () => {
    const m = page(grabbed());
    const id = /aria-describedby="([^"]+)"/.exec(sticker(m).tag)?.[1];
    expect(id).toBeDefined();
    const said = new RegExp(`<span[^>]*\\sid="${id!.replace(/[:]/g, "\\:")}"[^>]*>([^<]*)<`).exec(m)?.[1];
    expect(said).toBe("Grabbed: land on him");
    expect(sticker(page(troopersWithALine())).tag).not.toContain("aria-describedby");
  });
});

describe("the fight's glyphs", () => {
  it("draws only glyphs the look draws", () => {
    // The closed list, the parties' faces and the shell's own names the look draws beside them (glyphs.tsx `MORE`: a
    // just-in foe's waiting mark, T7 r1 p1 fixer, 2026-12-15).
    const known = new Set<string>([...GLYPHS, ...PARTY_FACES, ...Object.keys(glyphs)]);
    for (const g of known) expect(glyphs[g], `the look draws ${g}`).toBeDefined();
    for (const s of [bossWithABailiff(), troopersWithALine(), grabbed(), troopersFourSpins()]) {
      const used = new Set(tagsWith(page(s), "data-glyph").map((t) => t.value));
      for (const g of used) expect(known.has(g), `the glyph ${g}`).toBe(true);
    }
  });

  it("draws a trooper's hit as the Levy's empty sack and its number", () => {
    const s = troopers();
    const enc = engine.observe(s).screen;
    if (enc.view !== "encounter") throw new Error("not a fight");
    for (const e of enc.enemies) {
      const hits = (e.intent?.parts ?? []).filter((p) => p.part === "hit");
      const chips = intentOf(e, enc)!.chips;
      expect(chips.length).toBe(e.intent!.parts.length);
      for (const [i, p] of hits.entries()) {
        const chip = chips[e.intent!.parts.indexOf(p)]!;
        expect(chip.glyph, `trooper ${e.uid}'s hit ${i + 1}`).toBe("sack");
        expect(chip.n).toBe(p.part === "hit" ? p.perHit : null);
      }
    }
  });
});
