// What a player sees, held where the T7 verifier's breaks found the suite blind (T7 r1 fixer, 2026-12-15;
// runs/only-skating/results/T7/r1/p0/verifier.md "The breaks"). Each test names the break it now catches:
//
// - the fight's layout: every foe inside its room and the window, none over another, a boss at a boss's height (found 1, M24);
// - the turn's two gestures: the line lands on the foe it is dropped on, an aimed card plays on the foe it is dropped on (M16, M20);
// - an intent: hidden while hidden, a multi-hit chip by its hit (M29, M30); the debts' chip by its count (M27);
// - a ride's sticker: a bail outranks a Hold spent before it (M10); E presses it (M19); during a landing's replay it
//   stays the newest turn's live control;
// - the landing marks: none while their keys are not legal (M22), each by the engine's own step (M18);
// - nothing dealt is drawn before it is dealt (M21, M31); the coin and the debts as the engine has them (M38, M39, M45, M46);
// - undo only after a play that revealed nothing (M03), and a fight's first play taken back with its opening scene left
//   gone through;
// - the opening stash handed to her by Wheels herself (found 2).
//
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/seen.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EncounterView, EnemyView, GameState, PartView } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { FIGURE_LEAST } from "../../../../packages/shell/gfx/page-reads.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { seedsOf } from "../../../../packages/sim/src/seeds.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { STARTER, fight, foe } from "../../content/keys.ts";
import type { DebtRun } from "../../mechanics/types.ts";
import type { FightOpts } from "../../test/helpers/fight.ts";
import { edit, endTurn, fightOf as fightIn, lineIn, read } from "../../test/helpers/fight.ts";
import { canvasOf, look } from "../art.tsx";
import { script } from "../facts.tsx";
import { Fight, fightKeys, playAt, playsOf } from "../fight.tsx";
import { DebtCount } from "../bar.tsx";
import client from "../index.tsx";
import { landingAt, landings } from "../line.tsx";
import type { Model, Shape } from "../shape.tsx";
import { CONTROL, DROP, END, VALUE } from "../shape.tsx";
import { SPANS } from "../spans.ts";
import { REACHES } from "../reaches.ts";
import { figureId } from "../standins.tsx";
import { HEAPS, intentOf, layoutOf, partyOf, scaleOf } from "../table.tsx";
import { godsOf, turnOf } from "../turn.tsx";
import { blessingOfGod, handUid, lay as layIn, owing } from "./pack.tsx";

const engine = client.engine;
const SEED = seedsOf("dev", 1)[0]!;

const boxes = SIZE_GRID.map(([w, h]) => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return { name: `${w}x${h}`, box: b.box };
});

/** A store settled on a state, at Instant speed. */
function storeOf(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return store;
}

const box1024 = boxes[0]!.box;

/** The page a settled state draws, as markup. */
function page(state: GameState): string {
  const store = storeOf(state);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: box1024 })));
}

/** The fight page drawn from a model of the store's (the snapshot's legal acts are the store's own), as markup. */
function fightWith(store: Store<Shape>, model: Model): string {
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { model, send: () => undefined, box: box1024 } as never)));
}

const tagsWith = (markup: string, attr: string): { readonly tag: string; readonly value: string }[] => [...markup.matchAll(new RegExp(`<[a-zA-Z][^>]*\\s${attr}="([^"]*)"[^>]*>`, "g"))].map((m) => ({ tag: m[0], value: m[1]! }));

/** The words of the sticker in markup. */
function stickerWords(m: string): string {
  const t = tagsWith(m, "data-control").find((x) => x.value === CONTROL.endTurn);
  if (t === undefined) throw new Error("no sticker drawn");
  const at = m.indexOf(t.tag);
  return m.slice(at, m.indexOf("</button>", at)).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

/** A turn: the hand planted, the cards played in order, with a turn's energy. */
const lay = (s0: GameState, hand: readonly CardKey[], plays: readonly CardKey[]): GameState => layIn(s0, hand, plays, 3);

/** A fight of the pack on the dev seed, with this deck. */
const fightOf = (key: string, deck: readonly CardKey[], opts: FightOpts = {}): GameState => fightIn(game, key, deck, { seed: SEED, ...opts });
const troopers = (deck: readonly CardKey[] = STARTER): GameState => fightOf(fight("a1-first-boots"), deck);

// ---- the fight's layout -----------------------------------------------------------------------------------------------

/** Each foe's drawing as the stage stands it: its left and right edge, by its span about its feet. */
function drawnBoxes(l: ReturnType<typeof layoutOf>, foes: readonly { readonly enemy: string }[]): { readonly lo: number; readonly hi: number }[] {
  return l.foes.map((f, i) => {
    // What its body out of a file takes (reaches.ts) or its drawing (spans.ts), as measured: not the ground a layout gives it (bodies.ts `reach`), which a neighbour may stand on where nobody is.
    const art = look.figureArt(foes[i]!.enemy), s = REACHES[figureId(art) ?? ""] ?? SPANS[figureId(art) ?? ""]!;
    return { lo: f.feet.x - s.left * f.height, hi: f.feet.x + s.right * f.height };
  });
}

/** Every room of the pack, as its foes. */
const rooms = Object.values(game.content.cases).map((c) => ({ name: String(c.id), foes: c.enemies.map((e, i) => ({ uid: i + 1, enemy: String(e.enemy) })) }));
const swarm = (foes: readonly { readonly enemy: string }[]): boolean => foes.every((f) => partyOf(f.enemy) === "swarm");
const BOSSES = Object.entries(game.content.enemies as Readonly<Record<string, { readonly role: string }>>).filter(([, e]) => e.role === "boss").map(([id]) => id);

describe("the fight's layout, by what each figure's drawing takes", () => {
  // The verifier's found 1 (2026-12-15): two Greedyguts, 480 px wide each in rooms of 395, ran past the window's edge at
  // 1440 by 900, and the Bailiff stood over the Pay Wagon's wheel: the layout placed foes by height alone.
  it("stands every foe of every fight of the pack, and each boss beside a Bailiff come for a debt, inside its part of the stage with none over another", () => {
    const fights = [...rooms, ...BOSSES.map((b) => ({ name: `${b} and a Bailiff`, foes: [{ uid: 1, enemy: b }, { uid: 2, enemy: String(foe("bailiff_spin")) }] })), { name: "two Greedyguts", foes: [1, 2].map((uid) => ({ uid, enemy: "brute" })) }];
    for (const { name: size, box } of boxes)
      for (const f of fights) {
        const l = layoutOf(box, f.foes);
        const drawn = drawnBoxes(l, f.foes);
        // A crowd too wide for the window at the least a figure reads at stands closer than its rooms, each two fifths behind the next at the most (table.tsx `LEAST_TALLEST`): three of the largest men at 1024 wide.
        const crowd = Math.max(l.hero.height, ...l.foes.map((x) => x.height)) <= Math.ceil(0.23 * box.size.h);
        for (const [i, d] of drawn.entries()) {
          expect(d.lo, `${f.name}: foe ${i + 1}'s left at ${size}`).toBeGreaterThanOrEqual(l.hero.feet.x);
          expect(d.hi, `${f.name}: foe ${i + 1}'s right at ${size}`).toBeLessThanOrEqual(box.size.w);
          // A swarm is a heap: its heaps, and the brood it calls in, stand close; one of it lies over whoever stands before it by its head and no more.
          // Each stands on a whole px and is as many high: rooms that touch may lie 2 px over each other.
          const over = Math.max(2, crowd ? 0.4 * (d.hi - d.lo) : 0, partyOf(f.foes[i]!.enemy) === "swarm" ? HEAPS * l.foes[i]!.height : 0);
          if (i > 0 && !swarm(f.foes)) expect(d.lo, `${f.name}: foe ${i + 1} over foe ${i} at ${size}`).toBeGreaterThanOrEqual(drawn[i - 1]!.hi - over);
        }
      }
  });

  it("keeps a crowd too wide for its room inside the window, its tallest over half the figure band", () => {
    const crowds = [[{ uid: 1, enemy: "pay_wagon" }, ...[2, 3, 4].map((uid) => ({ uid, enemy: String(foe("bailiff_spin")) }))], [{ uid: 1, enemy: "swarm_mother" }, ...[2, 3, 4, 5, 6, 7].map((uid) => ({ uid, enemy: "crawler" }))]];
    for (const crowd of crowds)
      for (const { name, box } of boxes) {
        const l = layoutOf(box, crowd);
        for (const d of drawnBoxes(l, crowd)) expect(d.hi, name).toBeLessThanOrEqual(box.size.w);
        expect(Math.max(l.hero.height, ...l.foes.map((f) => f.height)), name).toBeGreaterThanOrEqual(FIGURE_LEAST * box.size.h);
      }
  });

  it("measures every figure the pack can stand, and each painted one off its file as it stands now", () => {
    const ids = [...Object.keys(game.content.enemies).map((e) => figureId(look.figureArt(e))), figureId("hero")];
    for (const id of ids) expect(id !== null && SPANS[id] !== undefined, `a span for ${id}`).toBe(true);
    // A final painted again since spans.ts was written: run games/only-skating/art/spans/measure.mjs.
    for (const [id, s] of Object.entries(SPANS)) expect(s.canvas ?? null, `${id}'s canvas`).toEqual(canvasOf(id));
  });

  // The verifier's break M24: a boss standing Scuff's height passed the suite. T7 r5: each stands at its size of the
  // composed screens (packet-vigil.md section 4), every one far taller than she is (Velvet, the slightest, 1.46 of her).
  it("stands each boss at its size of Scuff's, alone, far taller than she is", () => {
    for (const b of BOSSES) {
      expect(scaleOf(b), b).toBeGreaterThan(1.4);
      const l = layoutOf(boxes[2]!.box, [{ uid: 1, enemy: b }]);
      expect(l.foes[0]!.height / l.hero.height, b).toBeCloseTo(scaleOf(b), 1);
    }
  });

  // Regression (2026-12-24): the row over a head as high as the stage ran 4 px off the page, which `layoutOf` took for a row
  // under the signs at the corner: the Town Clock, the Prizefighter and five more stood a fifth smaller, 80 px of nothing over them.
  it("draws whoever is as high as the stage as large as it gives, where no sign hangs over him", () => {
    for (const { name, box } of boxes.slice(2))
      for (const b of ["town_clock", "prizefighter", "giant"]) {
        const [f] = layoutOf(box, [{ uid: 1, enemy: b }]).foes;
        expect(f!.intent.y, `${b}'s row at ${name}`).toBeLessThan(80);
      }
  });
});

// ---- the turn's two gestures --------------------------------------------------------------------------------------------

describe("a drop", () => {
  // M16: the line landed on the first foe wherever it was dropped, and the suite dragged only onto the first.
  it("of the line lands on the foe it is dropped on, and on no one off a foe", () => {
    const s = lay(troopers(), ["ollie", "ollie", "brace", "brace", "boneless"], ["ollie", "ollie"]);
    const ends = landings(turnOf(s));
    const uids = read(game, s).enc.enemies.map((e) => e.uid);
    expect(uids.length).toBe(3);
    for (const uid of uids) expect(landingAt(ends, DROP.foe(uid))?.foe).toBe(uid);
    expect(landingAt(ends, DROP.stage)).toBeUndefined();
    expect(landingAt(ends, null)).toBeUndefined();
  });

  // M20: an aimed card played on its first foe wherever it was dropped. The plays of a card that takes a foe are the
  // engine's keys `play:<uid>:e<foe>` (the T4 r4 pool has no such card: test/pack.tsx `AIMING`).
  it("of a card with a foe plays on the foe it is dropped on; one with none plays anywhere on the stage", () => {
    const s = lay(troopers(), ["ollie", "ollie", "brace", "brace", "boneless"], []);
    const legal = engine.legal(engine.observe(s));
    const aimed = read(game, s).enc.enemies.map((e) => ({ key: `play:99:e${e.uid}` as never, target: e.uid as number }));
    expect(aimed.length).toBe(3);
    for (const p of aimed) expect(playAt(aimed, DROP.foe(p.target!))).toBe(p.key);
    expect(playAt(aimed, DROP.stage)).toBeNull();
    const plain = playsOf(legal, handUid(s, "ollie"));
    expect(playAt(plain, DROP.stage)).toBe(plain[0]!.key);
    expect(playAt(plain, DROP.foe(aimed[1]!.target!))).toBe(plain[0]!.key);
    expect(playAt(plain, null)).toBeNull();
  });
});

// ---- intents and chips -----------------------------------------------------------------------------------------------------

describe("a foe's intent", () => {
  const enc = (): EncounterView => {
    const o = engine.observe(troopers()).screen;
    if (o.view !== "encounter") throw new Error("not a fight");
    return o;
  };

  // M29: intentOf drawing the Forewarned's hidden move passed the suite and every check.
  it("is the unread stamp alone while it is hidden, its move drawn by no chip", () => {
    const e = enc();
    const one = e.enemies[0]!;
    expect(intentOf(one, e)?.unread).toBe(false);
    expect(intentOf({ ...one, intentHidden: true } as EnemyView, e)).toEqual({ chips: [], unread: true });
    expect(intentOf(one, { intentsHidden: true })).toEqual({ chips: [], unread: true });
  });

  // M30: a multi-hit chip that drew the total as its per-hit number passed.
  it("draws a hit of several by its own hit and how many times", () => {
    const e = enc();
    const one = e.enemies[0]!;
    const twice: PartView = { part: "hit", how: null, hits: 2, perHit: 3, byThen: [] };
    const intent = { ...one.intent!, parts: [twice] };
    const chip = intentOf({ ...one, intent } as EnemyView, e)!.chips[0]!;
    expect(chip.n).toBe(3);
    expect(chip.times).toBe(2);
  });

  // Regression: the chip counted the kinds that come and not how many of each, so three men called in read as one.
  it("counts everybody a call brings in, three of a kind as three", () => {
    const e = enc();
    const one = e.enemies[0]!;
    const three = { part: "call", arrivals: [{ enemy: one.enemy, name: one.name, count: 3 }] } as unknown as PartView;
    expect(intentOf({ ...one, intent: { ...one.intent!, parts: [three] } } as EnemyView, e)!.chips[0]!.n).toBe(3);
  });
});

describe("the Block two Framers would both take", () => {
  // Regression (2026-12-24): the whole of it stood over each of them, and the first leaves the second none.
  it("stands over the one who gets it, as the ride then does it", () => {
    const start = fightOf(fight("a3-bids"), STARTER);
    const s = edit(game, start, (es) => {
      const [one, other] = es.enc.enemies;
      other!.intent = structuredClone(one!.intent);
      es.enc.player.block = 60;
    });
    const o = engine.observe(s).screen;
    if (o.view !== "encounter") throw new Error("not a fight");
    const said = o.enemies.map((e) => intentOf(e, o)?.chips.find((c) => c.glyph === "collect")?.n);
    const after = read(game, endTurn(game, s).state).enc.enemies.map((e) => e.block);
    expect(after[0]).toBeGreaterThan(0);
    expect(after[1]).toBe(0);
    expect(said).toEqual([after[0], null]);
  });
});

describe("the debts' count on the kerb", () => {
  // M27: the chip counting one too many passed.
  it("counts the debts she owes", () => {
    const owed = (n: number) => ({ places: [], owed: Array.from({ length: n }, (_, i) => ({ id: i + 1, god: "spin" as const, blessing: null, stands: null, asks: "Land 4 spins in one line.", ways: [], shut: null })), letGo: 0, seen: [], line: null }) as never;
    const store = storeOf(troopers()) as unknown as Store<GameShape>;
    const drawn = (n: number) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(DebtCount, { gods: owed(n), h: 20 })));
    expect(drawn(0)).toBe("");
    for (const n of [1, 3]) expect(drawn(n)).toContain(`data-value-of="${VALUE.debts}">${n}<`);
  });
});

// ---- the sticker and the landing marks ---------------------------------------------------------------------------------------

describe("a ride", () => {
  // LN501 (2026-12-19): riding on never loses the line. One Grip covers the whole of their turn however many hits get
  // through (synthesis 2.4), so a ride with one Grip into three troopers spends one, and keeps every card.
  it("that meets more hits than Grip is priced as one Grip spent, and keeps the line", () => {
    const s = edit(game, lay(troopers(), ["ollie", "ollie", "brace", "brace", "boneless"], ["ollie", "ollie"]), (es) => {
      lineIn(game, es.state).grip = 1;
    });
    const ride = turnOf(s)!.ends.find((x) => x.kind === "ride")!;
    expect(ride.after).toMatchObject({ grip: 1, wipeOut: false });
    const r = engine.step(s, ride.key);
    if (!r.ok) throw new Error(r.reason);
    expect(lineIn(game, r.state).cards).toHaveLength(lineIn(game, s).cards.length);
  });

  // M19: E no longer pressing the sticker passed.
  it("is taken by E, the sticker's key, while it is legal", () => {
    const s = lay(troopers(), ["ollie", "ollie", "brace", "brace", "boneless"], ["ollie", "ollie"]);
    const m = storeOf(s).getSnapshot().model;
    const sent: unknown[] = [];
    const pressed = fightKeys({ key: "e" } as KeyboardEvent, m, (x) => void sent.push(x));
    expect(pressed).toBe(true);
    expect(sent).toEqual([{ kind: "act", key: END.ride }]);
    expect(fightKeys({ key: "e" } as KeyboardEvent, { ...m, legal: [] }, (x) => void sent.push(x))).toBe(false);
  });
});

describe("the sticker during a landing's replay", () => {
  // The fixer, 2026-12-15: drawn from the page's turn while a landing replayed (the verifier's found 11), the sticker
  // stood disabled with no reason on the screen, 110 faults of screen.pending-choice. It stays the newest turn's live
  // control, as legal now.
  it("stays the newest turn's control, pressable, while the page still shows the line open", () => {
    const before = lay(troopers(), ["ollie", "ollie", "ollie", "brace", "brace"], ["ollie", "ollie"]);
    const shown = storeOf(before).getSnapshot().model;
    const land = turnOf(before)!.ends.find((x) => x.kind === "land")!;
    const r = engine.step(before, land.key);
    if (!r.ok) throw new Error(r.reason);
    const after = storeOf(r.state);
    const newest = after.getSnapshot().model;
    const m = fightWith(after, { ...newest, shown: shown.obs, view: shown.view });
    const tag = tagsWith(m, "data-control").find((x) => x.value === CONTROL.endTurn)!.tag;
    expect(tag).toContain(`data-action-key="${newest.obs!.turn!.sticker}"`);
    expect(tag).not.toContain("disabled");
    expect(stickerWords(m)).toContain("Ride on");
  });
});

describe("the landing marks", () => {
  // M22: marks drawn while their key was not legal (as during a replay) passed.
  it("are drawn only while their keys are legal", () => {
    const s = lay(troopers(), ["ollie", "ollie", "brace", "brace", "boneless"], ["ollie", "ollie"]);
    const store = storeOf(s);
    const m = store.getSnapshot().model;
    expect(tagsWith(fightWith(store, m), "data-land")).toHaveLength(3);
    expect(tagsWith(fightWith(store, { ...m, legal: m.legal.filter((l) => !l.key.startsWith("endTurn:land:")) }), "data-land")).toEqual([]);
  });

  // M18: a mark one higher than the landing deals.
  it("leave each foe what the engine's own step of it does, on his bar", () => {
    const s = lay(troopers(), ["ollie", "ollie", "brace", "brace", "boneless"], ["ollie", "ollie"]);
    const m = page(s);
    const ends = turnOf(s)!.ends.filter((x) => x.kind === "land");
    expect(ends.length).toBe(3);
    const hp = new Map(s.screen.screen === "encounter" ? s.screen.enc.enemies.map((e) => [e.uid as number, e.hp]) : []);
    for (const e of ends) {
      const at = m.indexOf(`data-drop="${DROP.foe(e.foe!)}"`);
      expect(at, `foe ${e.foe}'s mark`).toBeGreaterThan(0);
      expect(Number(/data-scrape="([0-9]+)"/.exec(m.slice(at))![1]), `foe ${e.foe}`).toBe(Math.max(0, hp.get(e.foe!)! - e.deals!));
    }
  });
});

// ---- numbers -----------------------------------------------------------------------------------------------------------------

describe("the fight's numbers", () => {
  // M21, M31: Energy and the piles drawn as 0 before the fight's first turn is dealt.
  it("leave Energy and the piles blank before the first turn is dealt, and draw them once it is", () => {
    const s = troopers();
    const store = storeOf(s);
    const m = store.getSnapshot().model;
    const dealt = fightWith(store, m);
    for (const f of [VALUE.energy, VALUE.draw, VALUE.discard]) expect(dealt, f).toContain(`data-value-of="${f}"`);
    const v = m.view!;
    const early = fightWith(store, { ...m, view: { ...v, encounter: { ...v.encounter!, turn: 0 } } });
    for (const f of [VALUE.energy, VALUE.draw, VALUE.discard]) expect(early, f).not.toContain(`data-value-of="${f}"`);
  });

  // M38, M39, M45, M46: the coin unmarked or one off on the bar, and the facts' coin and debts one off.
  it("draw the run's coin as the engine has it, and the facts hold the coin and the debts the engine holds", () => {
    const s = fightOf(fight("a1-boss"), STARTER, { gold: 37, debt: (r: DebtRun): DebtRun => owing(r, [blessingOfGod("spin"), blessingOfGod("grind")]) });
    const m = page(s);
    const coin = tagsWith(m, "data-value-of").filter((t) => t.value === VALUE.gold);
    expect(coin).toHaveLength(1);
    const at = m.indexOf(coin[0]!.tag);
    expect(Number(/>([0-9]+)</.exec(m.slice(at))![1])).toBe(37);
    const truth = client.facts!.truth!(engine.observe(s) as never);
    expect(truth[VALUE.gold]).toBe(37);
    expect(truth[VALUE.debts]).toBe(godsOf(s).owed.length);
    expect(godsOf(s).owed.length).toBe(2);
    expect(truth[VALUE.blessings]).toBe(2);
  });
});

// ---- undo ----------------------------------------------------------------------------------------------------------------------

describe("undo", () => {
  // M03: undo allowed after a play that drew cards passed.
  it("is offered after a play that revealed nothing, and never after one that drew a card", () => {
    const action = { t: "play", card: 1, target: null } as never;
    const moved = (from: string, to: string) => ({ e: "cardMoved", uid: 1, from, to });
    const log = (...children: unknown[]) => [{ block: "play", label: "", children }] as never, before = { screen: { screen: "encounter" } } as never;
    expect(engine.undoable!(action, log(moved("hand", "discard")), before)).toBe(true);
    expect(engine.undoable!(action, log(moved("unseen", "hand")), before)).toBe(false);
    expect(engine.undoable!(action, log({ e: "shuffled" }), before)).toBe(false);
  });

  // Seen in a browser, 2026-12-19: undoing a fight's first play drew the fight's opening scene over the page again, and
  // no card could be dragged until it was gone through once more. The core keeps a scene until the next action; the
  // shell's undo kept the slice the play left, which counted none of its pictures seen.
  it("takes back a fight's first play with the fight's opening scene left gone through", () => {
    const { frames } = script();
    // The run's roads all wait for her now, so a scene plays on the map; the core may still play one over a fight it
    // walks her into (content `MapRules`), so the fight here is given the scene a map frame of the same act holds.
    const save = (f: (typeof frames)[number] | undefined): GameState => structuredClone(f!.save) as GameState;
    const opening = save(frames.find((f) => f.id === "fight"));
    const played = save(frames.find((f) => f.tags.includes("scene:0") && !f.tags.some((t) => t.startsWith("seam:")) && (f.save as GameState | null)?.run.act === opening.run.act));
    opening.run.map!.scenes = [...played.run.map!.scenes!];
    const store = storeOf(opening);
    const over = () => client.views.over?.(store.getSnapshot().model)?.name ?? null;
    expect(over()).toMatch(/^scene/);
    for (let i = 0; i < 20 && over() !== null; i++) store.send({ kind: "local", msg: { t: "scene" } });
    expect(over()).toBeNull();
    // A play that reveals nothing, so an undo can take it back.
    const quiet = store.getSnapshot().legal.find((l) => /^Play (Brace|Ollie)$/.test(store.nameOf(l.key)));
    if (quiet === undefined) throw new Error("no Brace or Ollie to play");
    expect(store.press(quiet.key)).toBeNull();
    store.settleNow();
    expect(store.getSnapshot().shell.undoDepth).toBe(1);
    expect(store.send({ kind: "undo" })).toBeNull();
    store.settleNow();
    expect(store.getSnapshot().shell.undoDepth).toBe(0);
    expect(over()).toBeNull();
  });
});

// ---- the home -------------------------------------------------------------------------------------------------------------------

// An answer with no picture of its own is one she never gives, and nothing would say so.
it.each(["home", "shop", "shop-glad", "shop-worried", "won", "won-glad"])("Wheels has a picture for %s", (which) => {
  expect(client.art.picture(`person/wheels/${which}`)).not.toBeNull();
});

describe("the opening stash", () => {
  // Found 2: the page was a flat panel, with Wheels drawn by no view.
  it("is handed to her by Wheels, on the wall every gift hangs on, and she stands by no other reward", () => {
    const { frames } = script();
    const save = (id: string): GameState => frames.find((f) => f.id === id)!.save as GameState;
    const gift = page(save("stash"));
    expect(tagsWith(gift, "data-region").map((t) => t.value)).toContain("reward-wall");
    expect(tagsWith(gift, "data-art").map((t) => t.value)).toContain("person/wheels/home");
    const people = tagsWith(gift, "data-art-status").filter((t) => t.tag.includes("person/")).map((t) => t.value);
    expect(people.length).toBeGreaterThanOrEqual(1);
    expect(people.every((v) => v === "real"), people.join(", ")).toBe(true);
    expect(tagsWith(page(save("reward")), "data-art").map((t) => t.value)).not.toContain("person/wheels/home");
  });
});

// ---- the replay's picture ---------------------------------------------------------------------------------------------------

describe("the parts drawn over the stage", () => {
  // The fixer, 2026-12-15: on a fight's first replay the plates and the line changed what they were composited with and
  // kept it, so the replay's picture differed from the next by an edge pixel of a health bar and of the line
  // (packages/shell/gfx/input/stage-contract.spec.ts, "a replay draws the same twice", failed with Playwright's trace on).
  // Each stands on its own layer from the first frame.
  it("stand on their own layers from the first frame: every plate and the line", () => {
    const m = page(lay(troopers(), ["ollie", "ollie", "brace", "brace", "boneless"], ["ollie", "ollie"]));
    const plates = tagsWith(m, "data-plate-of");
    expect(plates.length).toBe(4);
    for (const p of plates) expect(p.tag, p.value).toMatch(/will-change:\s*transform/);
    const line = tagsWith(m, "data-zone").find((t) => t.value === "line")!;
    expect(line.tag).toMatch(/will-change:\s*transform/);
  });
});
