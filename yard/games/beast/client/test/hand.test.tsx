// The hand as this client lays it (the shell's ui/hand/lay.ts and row.ts, through table.tsx's layout): a hand of the
// most cards the game holds stands inside its row at every size of the grid. Up to seven stand side by side with their
// words; more lie one over the other, and every one that is covered shows its name, its picture and its noise. The card
// that is up is larger and stands in the hand's band. From yard/:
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
import { against } from "../../../../packages/shell/src/ui/Tip.tsx";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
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
import { inRow, keepPlaces, nextPlace, placesKey, turnOver } from "../fight.tsx";
import { Card } from "../pictured.tsx";
import { gloss, readsAt } from "../skin.tsx";
import { LIST } from "../list.tsx";
import { faceInSight } from "../skin/pictures.ts";
import type { BeastFace } from "../table.tsx";
import { cardFace, upgradesOf } from "../wiki.tsx";
import { SLOT, framedOf, layoutFrom, readAgainst, slotOf, upIn } from "../table.tsx";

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

/** The fight's page at `w` by `h`, a card of the hand taken up where `aim` names one. */
function markupOf(s: GameState, w: number, h: number, aim: number | null = null): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  if (aim !== null) store.send({ kind: "local", msg: { t: "aim", card: aim } });
  const b = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** More than any hand of this game holds (it draws five a turn, and the cards that add to them add a few). */
const HAND_MOST = 16;
const layoutAt = (w: number, h: number) => {
  const b = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return layoutFrom({ box: b.box, framed: framedOf(DRESS, b.box), roster: [1, 2, 3], sizes: new Map(), stands: new Map(), fallen: [] });
};

describe("the hand's row", () => {
  // Asked for so, 2026-12-23: up to seven side by side with their words, and more laid one over the other evenly.
  it("lies evenly inside its room, side by side with its words or the same of each card in sight, at every size of the grid", () => {
    for (const [w, h] of [...SIZE_GRID, [1728, 934]] as const) {
      const l = layoutAt(w, h);
      for (let n = 1; n <= HAND_MOST; n++) {
        const slots = l.slots(n), whole = slots.every((s) => s.inSight === s.w);
        const at = `${n} cards at ${w}x${h}`;
        expect(slots.length, at).toBe(n);
        if (n <= (w === 1024 ? 5 : 7)) expect(whole, at).toBe(true);
        expect(slots.map((s) => s.narrow), at).toEqual(slots.map(() => !whole));
        if (whole) expect(slots[0]!.w, at).toBeGreaterThanOrEqual(96);
        expect(new Set(slots.slice(0, -1).map((s) => s.inSight)).size, at).toBeLessThanOrEqual(1);
        expect(slots.at(-1)!.inSight, at).toBe(slots.at(-1)!.w);
        expect([slots[0]!.x >= 0, slots.at(-1)!.x + slots.at(-1)!.w <= l.hand.w], at).toEqual([true, true]);
      }
    }
  });

  // Asked for so, 2026-12-23: the card that is up is larger, and never over the plates above it.
  it("has the card that is up larger, all of it in the hand's band, at every size of the grid", () => {
    for (const [w, h] of [...SIZE_GRID, [1728, 934]] as const) {
      const l = layoutAt(w, h), up = upIn(l), card = slotOf(l.size);
      const top = l.hand.y + up.y, foot = top + card.h * up.by;
      expect(up.by, `${w}x${h}`).toBeGreaterThanOrEqual(1.12);
      expect(top, `${w}x${h}`).toBeGreaterThanOrEqual(Math.max(l.bandTop, ...[l.heroPlate, l.plate, ...l.lines.values()].map((r) => r.y + r.h)));
      expect(foot, `${w}x${h}`).toBeLessThanOrEqual(l.window.y + l.window.h);
    }
  });
});

describe("a card another lies over", () => {
  /** Each covered card as drawn, up to the next card's place. */
  const strips = (m: string): readonly string[] => m.split('data-strip=""').slice(1).map((x) => x.split("data-tip-through")[0]!);

  // Regression (seen on the pages, 2026-12-22): past seven cards every card but the last lost its name.
  it("shows its name and its noise, and none of its words; the last one shows its words", () => {
    for (const [w, h] of [[1728, 934], [1440, 900], [1024, 768]] as const)
      for (const n of [8, 10, 12]) {
        const at = `${n} cards at ${w}x${h}`, s = withHand(n, DECK), m = markupOf(s, w, h), o = engine.observe(s).screen;
        if (o.view !== "encounter") throw new Error("no fight");
        const covered = strips(m);
        if (layoutAt(w, h).slots(n)[0]!.narrow) expect(covered.length, at).toBe(n - 1);
        expect([...m.matchAll(/data-strip-name="([^"]*)"/g)].map((x) => x[1]!.replaceAll("&#x27;", "'")), at).toEqual(o.hand.slice(0, covered.length).map((c) => c.name));
        for (const [i, strip] of covered.entries()) {
          const face = cardFace(o.hand[i]!.card as string) as BeastFace;
          expect(strip.includes("data-loud="), `${at}: ${face.title}'s noise`).toBe(face.loud !== null);
          expect(strip.includes("data-card-number="), `${at}: ${face.title}`).toBe(false);
        }
        expect(m.split('class="card-text"').length - 1, at).toBeGreaterThan(0);
      }
  });

  it("is seen in the part in sight with his face in its middle, as far as the picture reaches", () => {
    // A picture 300 wide in a window of 150 by 150 with 90 of it in sight.
    const seen = (at: number): number => at * 300 - (faceInSight(at, 90, 150, 150) / 100) * 150;
    expect(seen(0.5)).toBeCloseTo(45, 0);
    expect(seen(0.3)).toBeCloseTo(45, 0);
    // One at the picture's left edge stands as near the middle as the picture reaches, and in sight.
    expect(seen(0.1)).toBeCloseTo(30, 0);
    expect(faceInSight(0.4, 90, 300, 150)).toBe(50);
  });
});

describe("the card that is up", () => {
  it("is the one taken up by the keys, one alone, with its words, whichever place it has in a row of ten", () => {
    const s = withHand(10, DECK);
    const o = engine.observe(s);
    if (o.screen.view !== "encounter") throw new Error("no fight");
    for (const i of [0, 4, 9]) {
      const card = o.screen.hand[i]!.uid as unknown as number;
      const m = markupOf(s, 1728, 934, card);
      expect(m.split('data-up=""').length - 1).toBe(1);
      const up = m.split('data-up=""')[1]!;
      expect(/data-card-uid="(\d+)"/.exec(up)![1]).toBe(String(card));
      expect(up.slice(0, up.indexOf(`data-card-uid="${card}"`))).not.toContain("data-strip=");
      expect(m.split('data-strip=""').length - 1).toBe(i === 9 ? 9 : 8);
    }
  });
});

describe("the hand after a card is played", () => {
  it("draws nothing where the card was", () => {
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
        expect(at, `${face.title}, tier ${face.tier}, ${w} wide`).toEqual([undefined, face.loud !== null ? String(face.loud) : undefined, undefined]);
      }
  });

  it("stands at the top of a spine, in the strip a fan leaves in sight", () => {
    const face = Object.keys(game.content.cards).map((id) => cardFace(id) as BeastFace).find((f) => f.loud !== null)!;
    const [bar, rest] = drawn(createElement(Card, { face, w: SLOT.w, h: SLOT.h, spine: true })).split('class="card-window"') as [string, string];
    expect([bar.includes("data-loud="), rest.includes("data-loud=")]).toEqual([true, false]);
  });

  // Asked for, 2026-12-23: the sentence "Loud 2." goes from the face, since the mark says it, and "Quiet." since no mark does.
  it("says what the words leave out, no more and no less, on a large card too", () => {
    let left = 0;
    for (const id of Object.keys(game.content.cards))
      for (const face of [cardFace(id) as BeastFace, ...(upgradesOf(id, false) as BeastFace[])]) {
        const { text } = readsAt(face, hand.w, hand.h)!, mark = face.loud !== null ? `Loud ${face.loud}${face.saves === true ? " so far" : ""}.` : "Quiet.";
        if (text !== face.text) left += 1;
        // Scream in the Dark says nothing else, and Free Samples counts its Loud: both keep their words.
        if (text !== face.text) expect(`${text} ${mark}`, face.title).toBe(face.text);
        if (face.text !== "") expect(text, face.title).not.toBe("");
        expect(readsAt(face, LIST.large.most, 374)!.text, face.title).toBe(text);
      }
    expect(left).toBeGreaterThan(200);
  });

  it("goes with a number that is another now, and leaves a Loud that counts in the words", () => {
    const face = (text: string, loud: number | null, quiet = false): BeastFace => ({ ...(cardFace(kindId("encore")) as BeastFace), text, loud, quiet });
    const said = (f: BeastFace): string => readsAt(f, hand.w, hand.h)!.text!;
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
    expect(fresh({ text: "Draw 2 cards. Quiet.", loud: null, quiet: true }, { text: "Draw a card. Quiet.", loud: null, quiet: true })).toBe(false);
  });

  // Regression (seen on Hype Man+ in the wiki, 2026-12-24): the shell reads an upgrade against the card before it by itself
  // (a reward held, the wiki), and every loud card made better wore the ring of a new number, "3" beside "3".
  it("is new on the pack's better cards only where the number is another, as the shell reads them too", () => {
    const ups = Object.keys(game.content.cards).flatMap((id) => {
      const card = cardFace(id) as BeastFace, better = upgradesOf(id, false) as BeastFace[];
      return against(card, better).map((up, i) => ({ up: up as BeastFace, before: (better[i - 1] ?? card).loud }));
    }).filter(({ up }) => up.loud !== null);
    expect(ups.filter(({ up, before }) => up.loud === before).length).toBeGreaterThan(20);
    expect(ups.filter(({ up, before }) => up.loud !== before).length).toBeGreaterThan(0);
    for (const { up, before } of ups) expect(drawn(createElement(Card, { face: up, ...hand })).includes('data-new=""'), up.title).toBe(up.loud !== before);
  });

  // As asked, 2026-12-23: a card without a mark is quiet, and nothing on it says the word instead.
  it("is on no quiet card, nor the word in its place, and is shown in the tip of the word Loud alone", () => {
    const quiet = Object.keys(game.content.cards).map((id) => cardFace(id) as BeastFace).filter((f) => f.quiet === true);
    expect(quiet.length).toBeGreaterThan(20);
    for (const face of quiet) {
      const card = drawn(createElement(Card, { face, ...hand }));
      expect(card, face.title).not.toContain("data-loud=");
      expect(card.replace(/<[^>]+>/g, " "), face.title).not.toMatch(/\bQuiet\.\s*$/);
    }
    const shown = (id: string): string => drawn((gloss.card!.term!(id) as ReactElement | null) ?? createElement("i"));
    expect(shown("loud")).toMatch(/data-term-mark="loud".*>3</);
    for (const id of ["quiet", "panic"]) expect(shown(id)).toBe("<i></i>");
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

  // Asked for so, 2026-12-23: new cards come in at the right end, and nobody else changes places.
  it("stand a card drawn in the turn at the end, and one taken back where it was", () => {
    const key = placesKey(1, "beast_rats", 1);
    let at = keepPlaces(null, key, [1, 2, 3, 4, 5]);
    at = keepPlaces(at, key, [1, 2, 4, 5]);
    expect(inRow(at, [1, 2, 4, 5], null)).toEqual([1, 2, 4, 5]);
    at = keepPlaces(at, key, [1, 2, 4, 5, 9]);
    expect(inRow(at, [9, 1, 2, 4, 5], null)).toEqual([1, 2, 4, 5, 9]);
    at = keepPlaces(at, key, [1, 2, 4, 5, 9, 3]);
    expect(inRow(at, [1, 2, 4, 5, 9, 3], null)).toEqual([1, 2, 3, 4, 5, 9]);
    // As the turn's hand is laid away each goes from where it stood.
    expect(inRow(at, [4, 9], [1, 2, 4, 5, 9])).toEqual([null, null, 4, null, 9]);
  });
});
