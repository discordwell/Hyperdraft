// The hand as this client lays it (the shell's ui/hand.ts `handRow`, through table.tsx's layout; the client template's
// test, kept on the cage by the T7 fight unit, round 10, 2026-12-15): a hand of the largest size the game can hold (its
// content's `economy.handCap`) stands inside the hand's row at every size of the grid, each card whole and wide enough
// to read its name or a spine wide enough for its glyph, and a spine with a name's room in sight keeps its name (asks
// T7-fan-names, T7-names-width). A slot a played card left draws nothing (ask T7-hand-wells: a dashed well the size of a
// card read as a missing card). From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts test/hand.test.tsx

import type { ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { SPINE_LEAST, WHOLE_LEAST } from "../../../../packages/shell/src/ui/hand.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { PREFIX } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { DRESS } from "../dress.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { ZONE } from "../shape.tsx";
import { PICK_LIFT, Peek, handTipAnchor, keepPlaces, liftOf, nextPlace, peekOf, placesKey, turnOver } from "../fight.tsx";
import { placeTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Card } from "../pictured.tsx";
import { QUIET_LINE, gloss, readsAt } from "../skin.tsx";
import { STUDY_LEAST } from "../study.tsx";
import type { BeastFace } from "../table.tsx";
import { cardFace, upgradesOf } from "../wiki.tsx";
import { SLOT, framedOf, layoutFrom, readAgainst, revealed, slotOf } from "../table.tsx";
import { terms } from "../../wiki/terms.ts";

/** The room of two moths on Regular, its first hand the first `n` cards of the deck as the deck lists them. */
function withHand(n: number, deck: readonly KindKey[]): GameState {
  const s = cloneState(encounterState(game, { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: 70 }, 4));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const p = s.screen.enc.piles;
  const all = [...p.hand.map((h) => h.uid), ...p.unseen];
  p.hand = all.slice(0, n).map((uid) => ({ uid, paired: false }));
  p.unseen = all.slice(n);
  return s;
}

/** A deck long enough for any hand the game holds: the starter and a long run of finds. */
const DECK: readonly KindKey[] = [...STARTER, "found_you", "steel_bars", "take_cover", "jump_scare", "lean_on_it", "selfie", "bump", "creepy_mask", "turn_it_up", "unboxing", "encore", "air_horn"];

function markupOf(s: GameState, w: number, h: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/**
 * The most cards a hand of this game is drawn with, read here: he draws five a turn, a card that draws mostly replaces
 * itself, and those that add read a count of a few (synthesis 2.2: Head Count, Check the Locks), so a hand
 * stays well under it; the frames draw nine. The template reads the content's `economy.handCap`, which this game sets at
 * 40 as "a cap no hand reaches" (content/index.ts), and no row holds forty: 16 is the most the row holds with every
 * spine's glyph in sight at 1024 by 768.
 */
const HAND_MOST = 16;

describe("a hand of the most cards the game holds", () => {
  it("stands inside its row at every size of the grid, each card read by its name or its spine", () => {
    const o = engine.observe(withHand(5, DECK));
    const most = Math.min(game.content.economy.handCap, HAND_MOST);
    for (const [w, h] of SIZE_GRID) {
      const b = boxFor({ w, h });
      if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
      const l = layoutFrom({ box: b.box, framed: framedOf(DRESS, b.box, o), roster: [1], sizes: new Map(), stands: new Map(), fallen: [] });
      const slots = l.slots(most);
      const at = `${most} cards at ${w}x${h}`;
      expect(slots.length, at).toBeGreaterThanOrEqual(most);
      for (const s of slots) {
        expect(s.x, at).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w, at).toBeLessThanOrEqual(l.hand.w + 0.5);
        if (s.spine) expect(s.inSight, at).toBeGreaterThanOrEqual(SPINE_LEAST - 1);
        else expect(s.w, at).toBeGreaterThanOrEqual(Math.min(WHOLE_LEAST, slots.length === 1 ? s.w : WHOLE_LEAST));
      }
      // Whole cards never lie one over another.
      const whole = slots.filter((s) => !s.spine);
      for (let i = 1; i < whole.length; i++) if (!slots[i - 1]!.spine) expect(whole[i]!.x, at).toBeGreaterThanOrEqual(whole[i - 1]!.x + whole[i - 1]!.w - 0.5);
    }
  });

  // Regression (seen on the pages, 2026-12-22): past seven cards every card but the last lost its name, whatever room it
  // had, so at 1728 by 934 a hand of nine was eight blank faces.
  it("names every card where the row leaves a name's room in sight, however many it holds", () => {
    const named = (n: number, w: number, h: number): { readonly spines: number; readonly named: number } => {
      const m = markupOf(withHand(n, DECK), w, h);
      // A spine's face draws its glyph down its edge; its name, where its strip has the room, stands under it.
      const spines = (m.match(/data-card-spine=""/g) ?? []).length;
      const names = (m.match(/data-spine-name=""/g) ?? []).length;
      return { spines, named: names };
    };
    for (const [w, h] of [[1728, 934], [1440, 900], [2560, 1440]] as const) for (const n of [8, 9, 10]) expect(named(n, w, h).spines, `${n} cards at ${w}x${h}`).toBe(0);
    // The narrowest page fans seven, and names each spine whose room holds its name.
    const seven = named(7, 1024, 768);
    expect(seven.spines).toBeGreaterThan(0);
    expect(seven.named).toBeGreaterThan(0);
    // Each card is named once: a whole card by its face, a spine by its own marks, never by the shell's face as well.
    const m = markupOf(withHand(7, DECK), 1024, 768);
    const faces = (m.match(/data-card-name="true"/g) ?? []).length - (m.match(/visibility:hidden"><span data-card-name="true"/g) ?? []).length;
    expect(faces + (m.match(/data-spine-name=""/g) ?? []).length).toBe(7);
  });
});

describe("a slot a played card left", () => {
  it("draws nothing, the cards left keeping their places", () => {
    const s = withHand(5, DECK);
    const o = engine.observe(s);
    const quiet = engine.legal(o).find((l) => l.action.t === "play" && l.action.target === null);
    if (quiet === undefined) throw new Error("no card to play");
    const r = engine.step(s, quiet.key as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    const m = markupOf(r.state, 1440, 900);
    expect(m).not.toContain("data-slot=");
    expect(m).toContain('data-card-zone="hand"');
  });
});

// Regression (screen.hand-veiled, T7 r10, 2026-12-15): at 1024 by 768 the hand's row keeps the six places the turn was
// dealt to, so each card is drawn narrower than a card's size, and A Hundred Days picked to aim was drawn under its own
// peek: none of it in sight on a play turn at rest. A narrow card picked stays in sight in its slot; its whole face shows
// while it is pointed at, and a picked card drawn by its spine alone shows it.
describe("the peek over the hand", () => {
  const box = boxFor({ w: 1024, h: 768 });
  if (!box.ok) throw new Error("no box at 1024 by 768");
  const o = engine.observe(withHand(3, DECK));
  const l = layoutFrom({ box: box.box, framed: framedOf(DRESS, box.box, o), roster: [], sizes: new Map(), stands: new Map(), fallen: [] });
  const inSlot = [{ uid: 11 }, undefined, { uid: 12 }, undefined, { uid: 13 }, undefined];
  const narrow = revealed(l.slots(6), inSlot.map((x) => x !== undefined));

  it("never covers a narrow card picked to aim, and shows it while pointed at", () => {
    expect(narrow[2]!.spine).toBe(false);
    expect(narrow[2]!.w).toBeLessThan(SLOT.w);
    expect(peekOf(null, 12, narrow, inSlot)).toBe(-1);
    expect(peekOf(12, 12, narrow, inSlot)).toBe(2);
    expect(peekOf(13, 12, narrow, inSlot)).toBe(4);
  });

  it("shows a card drawn by its spine while pointed at, and no card drawn whole", () => {
    const fanned = l.slots(9);
    const nine = Array.from({ length: 9 }, (_, i) => ({ uid: 20 + i }));
    expect(fanned[0]!.spine).toBe(true);
    expect(peekOf(20, null, fanned, nine)).toBe(0);
    expect(peekOf(20, 20, fanned, nine)).toBe(0);
    const whole = l.slots(3);
    expect(whole[0]!.w).toBeGreaterThanOrEqual(SLOT.w);
    expect(peekOf(null, 20, whole, nine.slice(0, 3))).toBe(-1);
    expect(peekOf(20, null, whole, nine.slice(0, 3))).toBe(-1);
  });

  // Regression (LN400, screen.hand-veiled, G2 r1, 2026-12-17): a spine picked to aim lay under its own peek at rest, and
  // the peek covered the spines beside it (Duck 7% in sight). Picked, it rises in its own slot and draws no peek.
  it("draws no peek over a spine picked to aim, which rises in its own slot instead", () => {
    const fanned = l.slots(9);
    const nine = Array.from({ length: 9 }, (_, i) => ({ uid: 20 + i }));
    expect(peekOf(null, 22, fanned, nine)).toBe(-1);
    expect(liftOf(22, fanned, nine)).toBe(2);
    expect(liftOf(null, fanned, nine)).toBe(-1);
    expect(liftOf(20, l.slots(3), nine.slice(0, 3))).toBe(-1);
    // Risen, it stays under the row of lines under the figures' feet at every size, where the pick's mark stands.
    for (const [w, h] of SIZE_GRID) {
      const b = boxFor({ w, h });
      if (!b.ok) continue;
      const at = layoutFrom({ box: b.box, framed: framedOf(DRESS, b.box, o), roster: [1, 2, 3], sizes: new Map(), stands: new Map(), fallen: [] });
      const row = [at.heroPlate, at.plate, ...at.lines.values()];
      expect(at.hand.y - PICK_LIFT, `${w}x${h}`).toBeGreaterThanOrEqual(Math.max(...row.map((r) => r.y + r.h)));
    }
  });

  it("draws the fight's hand of nine at 1024 by 768 with a spine picked and no peek over the hand", () => {
    const s = withHand(9, DECK);
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s as Shape["state"]);
    store.settleNow();
    const hand = engine.observe(s).screen;
    if (hand.view !== "encounter") throw new Error("no fight");
    const picked = hand.hand[2]!.uid as unknown as number;
    const draw = (): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: box.box })));
    const before = draw();
    store.send({ kind: "local", msg: { t: "aim", card: picked } });
    const markup = draw();
    expect(markup).toContain(`data-card-uid="${picked}"`);
    expect(markup).not.toContain("data-peek=");
    // Regression (the G2 verifier's break pick-lift-zero, 2026-12-17): with PICK_LIFT at 0 every test and check passed,
    // and the spine picked no longer rose. It rises out of the fan by PICK_LIFT, at least a title's line, and the rest
    // keep their places.
    const tops = (m: string): number[] => {
      const zone = m.slice(m.indexOf(`data-zone="${ZONE.hand}"`));
      return [...zone.matchAll(/<div style="position:absolute;left:[\d.-]+(?:px)?;top:([\d.-]+)(?:px)?;width:[\d.]+px;height:[\d.]+px;z-index:(\d+)[;"]/g)].slice(0, 9).map((x) => Number(x[1]));
    };
    const [was, now] = [tops(before), tops(markup)];
    expect(now.length).toBe(9);
    expect(was[2]! - now[2]!).toBe(PICK_LIFT);
    expect(PICK_LIFT).toBeGreaterThanOrEqual(16);
    expect(now.filter((_, i) => i !== 2)).toEqual(was.filter((_, i) => i !== 2));
  });

  // Regression (T7 r10 p1, looker-screen 4, 2026-12-15): at 1024 a narrow card's own tooltip opened over its peek's words.
  it("keeps the card's own tooltip off its peek", () => {
    const card = { ...o.run.deck[0]!, uid: o.run.deck[0]!.uid as unknown as number, playable: true } as unknown as Parameters<typeof Peek>[0]["card"];
    const slot = narrow[2]!;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Peek, { card, slot, room: l.hand.w, o })));
    expect(markup).toMatch(/<div data-peek="" data-tip-clear=""/);
    // The card's tooltip stands by the peek while one is drawn, else by the card.
    const peekEl = { tag: "peek" } as unknown as HTMLElement;
    expect(handTipAnchor({ querySelector: (q: string) => (q === "[data-peek]" ? peekEl : null) } as Pick<Document, "querySelector">)).toBe(peekEl);
    expect(handTipAnchor({ querySelector: () => null } as Pick<Document, "querySelector">)).toBeNull();
    // Where the shell stands a tooltip (Tip.tsx `placeTip`) by the peek, in the page's px (the slot and the peek stand in
    // the hand's row): off the peek; by the narrow slot under it, it stood on the peek's words.
    const peek = { x: l.hand.x + Math.max(0, Math.min(l.hand.w - SLOT.w, slot.x)), y: l.hand.y + slot.y - 44, w: SLOT.w, h: SLOT.h };
    const tip = { w: 300, h: 64 };
    const meets = (at: { readonly x: number; readonly y: number }) => at.x < peek.x + peek.w && peek.x < at.x + tip.w && at.y < peek.y + peek.h && peek.y < at.y + tip.h;
    expect(meets(placeTip(peek, tip, { w: 1024, h: 768 }, [peek]))).toBe(false);
    expect(meets(placeTip({ x: l.hand.x + slot.x, y: l.hand.y + slot.y, w: slot.w, h: slot.h }, tip, { w: 1024, h: 768 }))).toBe(true);
  });
});

// Regression (asked for, 2026-12-23): the Loud mark stood beside the name on one card and over the picture on the next, so
// it had to be looked for on each.
describe("a card's Loud mark", () => {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  const drawn = (el: ReactElement): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, el));
  const wide = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow);
  if (!wide.ok) throw new Error("no box");
  const hand = slotOf(wide.box.size);

  it("stands over the picture's corner on every card of the pack, in the hand and as a card is offered, and never by its name", () => {
    const faces = Object.keys(game.content.cards).flatMap((id) => [cardFace(id) as BeastFace, ...(upgradesOf(id, false) as BeastFace[])]);
    expect(faces.filter((f) => f.loud !== null).length).toBeGreaterThan(100);
    expect(faces.filter((f) => f.quiet === true).length).toBeGreaterThan(50);
    for (const { w, h } of [hand, SLOT, { w: 200, h: 279 }])
      for (const face of faces) {
        const [bar, rest] = drawn(createElement(Card, { face, w, h })).split('class="card-window"') as [string, string];
        const [picture, words] = rest.split('class="card-text"') as [string, string];
        const at = [bar, picture, words].map((x) => /data-loud="(\d+)"/.exec(x)?.[1]);
        expect(at, `${face.title}, tier ${face.tier}, ${w} wide`).toEqual([undefined, face.loud !== null ? String(face.loud) : face.quiet === true ? "0" : undefined, undefined]);
      }
  });

  it("stands at the top of a spine, in the strip a fan leaves in sight", () => {
    const face = Object.keys(game.content.cards).map((id) => cardFace(id) as BeastFace).find((f) => f.loud !== null)!;
    const [bar, rest] = drawn(createElement(Card, { face, w: SLOT.w, h: SLOT.h, spine: true })).split('class="card-window"') as [string, string];
    expect([bar.includes("data-loud="), rest.includes("data-loud=")]).toEqual([true, false]);
  });

  // Asked for, 2026-12-23: the sentence "Loud 2." or "Quiet." goes from the face, since the mark says it.
  it("says what the words leave out, no more and no less, and a card read large says it all in words too", () => {
    let left = 0;
    for (const id of Object.keys(game.content.cards))
      for (const face of [cardFace(id) as BeastFace, ...(upgradesOf(id, false) as BeastFace[])]) {
        const { text } = readsAt(face, hand.w, hand.h)!, mark = face.loud !== null ? `Loud ${face.loud}.` : "Quiet.";
        if (text !== face.text) left += 1;
        // Lights Out says nothing else, and Free Samples counts its Loud: both keep their words.
        if (text !== face.text) expect(`${text} ${mark}`, face.title).toBe(face.text);
        if (face.text !== "") expect(text, face.title).not.toBe("");
        expect(readsAt(face, STUDY_LEAST, 258)!.text, face.title).toBe(face.text);
      }
    expect(left).toBeGreaterThan(200);
  });

  it("goes with a number that is another now, and leaves a Loud that counts in the words", () => {
    const face = (text: string, loud: number | null, quiet = false): BeastFace => ({ ...(cardFace(kindId("encore")) as BeastFace), text, loud, quiet });
    const said = (f: BeastFace): string => readsAt(f, hand.w, hand.h)!.text;
    expect(said(face("Draw a card. Loud 3 (5 now).", 5))).toBe("Draw a card.");
    expect(said(face("Draw a card. Loud 3 (quiet now).", null, true))).toBe("Draw a card.");
    expect(said(face("Draw a card. Quiet (Loud 2 now).", 2))).toBe("Draw a card.");
    expect(said(face("Use up your hand. Loud 2 for each (6 now).", 6))).toBe("Use up your hand. Loud 2 for each (6 now).");
    expect(said(face("Loud 5.", 5))).toBe("Loud 5.");
    // Junk wears no mark, so it keeps whatever it says.
    expect(said(face("Never played. Quiet.", null))).toBe("Never played. Quiet.");
  });

  it("is new on a better card whose noise alone changed, and on no other", () => {
    const base = { ...(cardFace(kindId("encore")) as BeastFace), text: "Draw a card. Loud 3.", loud: 3 };
    const fresh = (up: Partial<BeastFace>, was: Partial<BeastFace>): boolean => drawn(createElement(Card, { face: readAgainst({ ...base, ...up }, { ...base, ...was }), w: 240, h: 336 })).includes('data-new=""');
    expect(fresh({ text: "Draw a card. Loud 4.", loud: 4 }, {})).toBe(true);
    expect(fresh({ text: "Draw a card. Quiet.", loud: null, quiet: true }, {})).toBe(true);
    expect(fresh({ text: "Draw 2 cards. Quiet.", loud: null, quiet: true }, { text: "Draw a card. Quiet.", loud: null, quiet: true })).toBe(false);
  });

  it("explains itself on a quiet card as the word does, and the words Loud and Quiet show it in their tips", () => {
    const quiet = Object.keys(game.content.cards).map((id) => cardFace(id) as BeastFace).find((f) => f.quiet === true)!;
    const mark = /<span[^>]*data-loud="0"[^>]*>/.exec(drawn(createElement(Card, { face: quiet, ...hand })))![0];
    expect(mark).toContain('aria-label="Quiet"');
    expect(mark).toContain(`data-tip-line="${QUIET_LINE}"`);
    expect(terms.terms.find((t) => t.id === "quiet")!.short).toBe(QUIET_LINE);
    const shown = (id: string): string => drawn((gloss.card!.term!(id) as ReactElement | null) ?? createElement("i"));
    expect(shown("loud")).toMatch(/data-term-mark="loud".*>3</);
    expect(shown("quiet")).toMatch(/data-term-mark="quiet"/);
    expect(shown("panic")).toBe("<i></i>");
  });
});

// Regression (LN400, screen.hand-veiled, G2 r1, 2026-12-17): the frames runner opens each frame on the same page, and the
// hand's places were kept by the room and turn alone, so `pick-hundred` (three cards in the moths' room on turn 1) kept
// the seven slots an earlier frame of that room and turn had laid: drawn as a fan at 1024 and 1280, A Hundred Days
// picked under its own peek. A new session (a run, a save, a frame) lays its hand afresh; an undo keeps the places.
describe("the hand's places", () => {
  it("are laid afresh in a new session on the same room and turn, and kept through the session", () => {
    const seven = keepPlaces(null, placesKey(1, "beast_moths", 1), [1, 2, 3, 4, 5, 6, 7]);
    expect(seven.at.get(6)).toBe(5);
    const fresh = keepPlaces(seven, placesKey(2, "beast_moths", 1), [5, 1, 6]);
    expect([...fresh.at.values()].sort((a, b) => a - b)).toEqual([0, 1, 2]);
    const same = keepPlaces(seven, placesKey(1, "beast_moths", 1), [5, 1, 6]);
    expect(same.at.get(1)).toBe(0);
    expect(same.at.get(6)).toBe(5);
  });

  it("of a hand of one card are two by turns: the next card turns over beside the one played, never under a second click", () => {
    const first = turnOver(null, "t1", [1]);
    expect([first.at.get(1), nextPlace(first)]).toEqual([0, 1]);
    // The card played is on its way, and the page draws the hand without it first.
    const away = turnOver(first, "t1", []);
    expect(nextPlace(away)).toBe(1);
    const second = turnOver(away, "t1", [2]);
    expect([second.at.get(2), nextPlace(second)]).toEqual([1, 0]);
    expect(turnOver(turnOver(second, "t1", [2]), "t1", [3]).at.get(3)).toBe(0);
    expect(turnOver(second, "t2", [4]).at.get(4)).toBe(0);
  });

  // Regression (a first-time player, shot-0250, 2026-12-22): Packed House's draw went to the row's end, behind a hole two
  // cards wide.
  it("let a card drawn in the turn fill a place left earlier, and never the one the card just played left", () => {
    const key = placesKey(1, "beast_rats", 1);
    let at = keepPlaces(null, key, [1, 2, 3, 4, 5]);
    at = keepPlaces(at, key, [1, 2, 4, 5], 3);
    at = keepPlaces(at, key, [1, 2, 5], 4);
    at = keepPlaces(at, key, [1, 2, 5, 9], 4);
    expect([1, 2, 9, 5].map((uid) => at.at.get(uid))).toEqual([0, 1, 2, 4]);
    // With that one place alone empty, the next goes to the end, not under the pointer.
    at = keepPlaces(at, key, [1, 2, 5, 9, 10], 4);
    expect(at.at.get(10)).toBe(5);
    // The one played before it, taken back into the hand, finds its place taken and stands at the first that is free.
    expect(keepPlaces(at, key, [1, 2, 5, 9, 10, 3], null).at.get(3)).toBe(3);
  });
});
