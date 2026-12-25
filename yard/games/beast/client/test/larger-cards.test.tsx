// A card's words and its name for a player who has the text larger than normal (Settings, TEXT), as asked, 2026-12-25: at the
// normal size nothing moves; larger, the words of cards that stand together are as much larger as he asks for as long as each
// one's stand whole and its picture keeps half of its height, all at one size, and every name on its one line.

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { CardFace, GameShape } from "../../../../packages/shell/src/game.ts";
import { textFactor } from "../../../../packages/shell/src/theme/text.ts";
import { ART_STEPS, PICTURE_LEAST, tallWindow, windowHeight } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { TALL_STEPS } from "../../../../packages/shell/src/ui/card/tall.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { inLocker } from "../in-locker.ts";
import client from "../index.tsx";
import { tabName, tabNamePx } from "../phone/fight.tsx";
import { Card, Together } from "../pictured.tsx";
import type { HandRead, Said } from "../reads.ts";
import { LOUD_ROOM, NAME, nameIn, pictureHigh, readTogether, setW, sizesAt, throughTurn } from "../reads.ts";
import { saidBy } from "../skin.tsx";
import type { Shape } from "../shape.tsx";
import { trophyFace } from "../trays.tsx";
import { cardFace } from "../wiki.tsx";

const FACES = Object.keys(game.content.cards).map((id) => cardFace(id)!);
const SAID: readonly Said[] = FACES.flatMap((f) => [{ name: f.title, text: f.text, better: false }, { name: `${f.title}+`, text: f.text, better: true }]);
const LARGER = [textFactor("large"), textFactor("largest")] as const;

/** Faces `w` by `h` in design px, and what they had their names and words at before TEXT reached them: alone or in a hand of five, and in a hand of seven. */
const BEFORE = [
  [115, 163, 13, 13, 13], [120, 170, 13.5, 13, 13], [136, 193, 16, 13.5, 13], [142, 201, 16.5, 16, 16], [150, 213, 17.5, 16, 16], [152, 212, 18, 16, 16], [160, 208, 19, 16.5, 16], [165, 218, 19.5, 17, 16],
  [170, 218, 20.5, 17.5, 16], [177, 254, 21.5, 19, 18.5], [184, 261, 22.5, 19.5, 19], [197, 253, 24, 20.5, 19.5], [200, 283, 24.5, 22, 21], [224, 317, 28, 25, 24], [264, 374, 30, 25, 25], [300, 425, 30, 25, 25],
] as const;

describe("the cards of a player with the text at normal", () => {
  it.each(BEFORE)("%i by %i are read at what they were", (w, h, name, words, seven) => {
    expect([sizesAt(w, h, 5), sizesAt(w, h, 7), readTogether(SAID.slice(0, 3), w, h, 1)]).toEqual([{ name, words }, { name, words: seven }, { name, words }]);
  });
});

describe("the cards of a player with the text larger", () => {
  /** Whether each of `cards` stands whole at these sizes with half of the picture it has at normal. */
  const stands = (cards: readonly Said[], w: number, h: number, at: { readonly name: number; readonly words: number }, normal: { readonly name: number; readonly words: number }): boolean =>
    cards.every((c) => (pictureHigh(c, w, h, at.words, at.name) ?? -1) >= (pictureHigh(c, w, h, normal.words, normal.name) ?? 0) / 2);

  it("have their words as much larger as he asks for, or as the wordiest one lets them", () => {
    for (const [w, h] of BEFORE) for (const larger of LARGER) {
      const normal = sizesAt(w, h);
      for (let i = 0; i < SAID.length; i += 7) {
        const row = [SAID[i]!, SAID[(i + 31) % SAID.length]!, SAID[(i + 77) % SAID.length]!], at = readTogether(row, w, h, larger), what = `${row.map((c) => c.name).join(", ")} on ${w}x${h}`;
        expect(at.words, what).toBeGreaterThanOrEqual(normal.words);
        expect(at.words, what).toBeLessThanOrEqual(normal.words * larger);
        if (at.words > normal.words) expect(stands(row, w, h, at, normal), what).toBe(true);
        // Each name on its line, at the row's one size unless it is one of the few that are too long at normal too.
        for (const c of row) {
          const set = nameIn(c.name, w - NAME.sides, at.name);
          expect(setW(set), `${c.name}: ${what}`).toBeLessThanOrEqual(w - NAME.sides);
          if (nameIn(c.name, w - NAME.sides, normal.name).px === normal.name) expect(set.px, `${c.name}: ${what}`).toBe(at.name);
        }
      }
    }
  });

  // Regression (looked at in a window of 1440 by 900, 2026-12-25): over Star Power's words, larger, the picture had no room for
  // its Loud mark, so they said "Loud 1." themselves, a line more, and it had no picture at all.
  it("have the mark on their picture that says how loud they are, where it stands there at normal", () => {
    const loud = saidBy(FACES.find((f) => f.title === "Star Power")!), [w, h] = [120, 170];
    expect(loud.whole).toMatch(/Loud 1\.$/);
    expect(loud.text).not.toMatch(/Loud/);
    const drawn = (c: Said, larger: number) => { const { name, words } = readTogether([c], w, h, larger); return pictureHigh(c, w, h, words, name)!; };
    const all = FACES.map(saidBy).filter((c) => c.whole !== undefined);
    expect(all.length).toBeGreaterThan(20);
    for (const larger of LARGER) for (const c of all) if (drawn(c, 1) - 3 >= LOUD_ROOM) expect(drawn(c, larger) - 3, c.name).toBeGreaterThanOrEqual(LOUD_ROOM);
  });

  it("have a hand at one size through a turn, by its own wordiest card, whichever of them are played", () => {
    const [w, h] = [170, 218], larger = LARGER[1], wordy = [...SAID].sort((a, b) => b.text.length - a.text.length), short = wordy.slice(-4);
    const read = (was: HandRead | null, turn: string, cards: readonly Said[]) => throughTurn(was, turn, readTogether(cards, w, h, larger, 5));
    const dealt = read(null, "1", [...short, wordy[30]!]), played = read(dealt, "1", short), next = read(played, "2", short);
    expect(played.sizes).toEqual(dealt.sizes);
    expect(next.sizes.words).toBeGreaterThan(dealt.sizes.words);
    expect(next.sizes.words).toBeGreaterThan(1.15 * sizesAt(w, h, 5).words);
    // One drawn with more to say than any of them makes them all as small as it needs.
    expect(read(next, "2", [...short, wordy[0]!]).sizes.words).toBeLessThan(next.sizes.words);
  });

  it("have a card held up to be read larger than one that must fit every other", () => {
    const [w, h] = [197, 253], alone = SAID.map((c) => readTogether([c], w, h, LARGER[1]).words).sort((a, b) => a - b);
    expect(alone[Math.floor(alone.length / 2)]!).toBeGreaterThanOrEqual(1.15 * sizesAt(w, h).words);
    expect(alone.at(-1)).toBe(Math.floor(2 * 1.3 * sizesAt(w, h).words) / 2);
  });
});

// `pictureHigh` says beforehand what the shell draws: by its own steps of a picture's window, the taller ones of a card with
// few words among them. Regression (the deck looked at, 2026-12-25): without those a Duck+ of 129 px kept 56 of them.
it("the heights a picture is drawn at are the shell's", () => {
  for (const [w, h, pad] of [[120, 170, 5], [170, 218, 7], [241, 342, 7]] as const) {
    const artW = w - 2 * pad, whole = ART_STEPS.map((_, i) => windowHeight(artW, h, pad, i, PICTURE_LEAST)), all = new Set([...whole, ...TALL_STEPS.map((_, i) => tallWindow(artW, h, pad, i)), 0]);
    const at = (lines: number): number | null => pictureHigh({ name: "", text: Array.from({ length: lines }, () => "Mmmmmmmm").join(" "), better: false }, w, h, w / 9, 0), seen = [1, 2, 3, 4, 5, 6, 7, 8].map(at);
    for (const x of seen) if (x !== null) expect(all.has(x), `${x} on ${w} by ${h}`).toBe(true);
    expect(seen[0], `${w} by ${h}`).toBeGreaterThan(whole[0]!);
    const drawn = seen.filter((x) => x !== null);
    expect(drawn).toEqual([...drawn].sort((a, b) => b - a));
  }
});

describe("on the page", () => {
  const drawn = (text: "normal" | "large" | "largest", what: ReactNode): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }) as unknown as Store<GameShape>;
    store.setSettings({ text });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, what));
  };
  const words = (html: string): readonly number[] => [...html.matchAll(/data-words="rules"[^>]*?font-size:([\d.]+)px/g)].map((x) => Number(x[1]));
  const three: readonly CardFace[] = [FACES[0]!, FACES[40]!, FACES[90]!];
  const card = (face: CardFace, among?: readonly CardFace[]) => createElement(Card, { key: face.title, face, w: 264, h: 374, zone: "test", ...(among === undefined ? {} : { among }) });

  it("a row's cards are read at one size, and one by itself at its own", () => {
    const row = (text: "normal" | "large" | "largest") => words(drawn(text, createElement(Together, { cards: three, children: three.map((f) => card(f)) })));
    const { words: normal } = sizesAt(264, 374);
    expect(row("normal")).toEqual([normal, normal, normal]);
    for (const text of ["large", "largest"] as const) {
      const sizes = row(text);
      expect(new Set(sizes).size, text).toBe(1);
      expect(sizes[0], text).toBeGreaterThan(normal);
      for (const f of three) expect(words(drawn(text, card(f, [f])))[0], `${f.title}, ${text}`).toBeGreaterThanOrEqual(sizes[0]!);
    }
  });
});

describe("what stands beside a card", () => {
  const t = { name: "Cold Pizza", text: "Heal 5 health as each fight ends." };
  it("a trophy on its tray is read at the size of the cards there, and at its own at normal", () => {
    const now = trophyFace(t, 177, 254, 15.5), row = { name: 24, words: 22 }, larger = trophyFace(t, 177, 254, 15.5, row);
    expect(trophyFace(t, 177, 254, 15.5, null)).toEqual(now);
    expect(larger.text).toBe(22);
    expect(larger.pic).toBeGreaterThanOrEqual(now.pic / 2);
  });

  it("a trophy's name in a locker, and a card's on a phone's tab, grow as far as their line is long", () => {
    const at = (by: number) => inLocker(t, { w: 260, h: 420 }, "desk", (px) => px * by);
    expect(at(1.3).name).toBeGreaterThan(at(1).name);
    expect(at(1.3).words).toBeGreaterThanOrEqual(at(1).words);
    expect(tabNamePx(130, 1.3)).toBeGreaterThan(tabNamePx(130));
    for (const f of FACES) expect(setW(tabName(f.title, 130, 1.3)), f.title).toBeLessThanOrEqual(130 - 5);
  });
});
