// The order the game's pictures are fetched in behind the page (next.ts), on this tree's own finals: the first fight and
// the starting cards before anything else, the act the run stands in before another, and every final in the end.

import { describe, expect, it, vi } from "vitest";
import { awaited, forgetComing, toCome } from "../../../../packages/shell/src/art/coming.ts";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import { EVENTS, EVENT_KEYS } from "../../content/events/index.ts";
import { game } from "../../content/index.ts";
import { FINAL_NAMES, art, figureUrl, finalUrl, pagePicture } from "../art.tsx";
import { INTRO } from "../intro.ts";
import { fightFirst, nextPictures } from "../next.ts";
import { AFTER, STILLS, expects, fetchNow } from "../telling.ts";
import type { LtObs } from "../shape.tsx";
import { ART } from "../shape.tsx";
import { backdropOf } from "../scene.tsx";

/** A run on an act with a deck, as the order reads one. */
const runOn = (act: number, deck: readonly string[], more: object = {}) => ({ seam: [], inner: { screen: { view: "board" }, legal: [], run: { act, deck: deck.map((card) => ({ card })), ...more } } }) as unknown as LtObs;
const at = (list: readonly (string | null)[], url: string | null): number => {
  expect(url).not.toBeNull();
  const i = list.indexOf(url);
  expect(i, String(url)).toBeGreaterThanOrEqual(0);
  return i;
};

describe("the pictures that come next", () => {
  it("before a run: the introduction, the first day's fight, the starting cards, then the offers, then the act's other foes", () => {
    const list = nextPictures(null);
    const intro = INTRO.screens!.flatMap((s) => filesOf(art, s.picture));
    expect(intro).toEqual(["panel.bbq", "panel.losertown", "panel.devil_rides_up"].map((f) => finalUrl(f)));
    expect(list.filter((u) => u !== null).slice(0, intro.length)).toEqual(intro);
    const starter = game.content.starterDeck.map((c) => at(list, art.picture(`card/${String(c)}`)));
    const scene = [art.picture(backdropOf(1)), figureUrl(ART.hero, "idle"), figureUrl(ART.engine, "idle"), figureUrl(ART.foe("heeler"), "idle")].map((u) => at(list, u));
    expect(Math.max(...scene)).toBeLessThan(Math.min(...starter));
    // The land is drawn over the place's own picture, which stands without it: the foes have nothing but themselves.
    expect(Math.max(...scene)).toBeLessThan(list.findIndex((u) => u?.includes("/land/")));
    const offer = at(list, art.picture("card/coal_shovel"));
    expect(Math.max(...starter)).toBeLessThan(offer);
    expect(offer).toBeLessThan(at(list, figureUrl(ART.foe("hangman"), "idle")));
    expect(at(list, figureUrl(ART.foe("yard_bull"), "idle"))).toBeLessThan(at(list, figureUrl(ART.foe("hangman"), "idle")));
  });

  it("in a run: its own act's place and foes, and the deck it carries, before any other act's; no introduction first", () => {
    const list = nextPictures(runOn(2, ["ram", "brace"]));
    expect(list[0]).toBe(art.picture(backdropOf(2)));
    const ram = at(list, art.picture("card/ram"));
    expect(ram).toBeLessThan(at(list, art.picture("card/headbutt")));
    expect(at(list, figureUrl(ART.foe("rail_gang"), "idle"))).toBeLessThan(ram);
    expect(at(list, figureUrl(ART.foe("company_town"), "idle"))).toBeLessThan(at(list, art.picture(backdropOf(1))));
  });

  it("fetches the opening's paintings before anything else before a run, and not before one that has none", () => {
    const paintings = INTRO.screens!.map((s) => art.picture(s.picture));
    const first = (o: LtObs | null) => nextPictures(o).slice(0, paintings.length);
    expect(first(null)).toEqual(paintings);
    // Regression (2026-12-23, filmed on a slow line): the story was here and the cab after it stood as a toy drawing for 7 s.
    expect(nextPictures(null)[paintings.length]).toBe(art.picture(AFTER));
    expect(first(runOn(1, ["ram"]))).not.toEqual(paintings);
    // Once a run is behind the player the next does not open with it.
    expects(false);
    expect(nextPictures(null)[0]).toBe(art.picture(AFTER));
    expects(true);
    // A page turned before its painting is here has a small copy to show.
    for (const s of INTRO.screens!) expect(Object.keys(STILLS)).toContain(s.picture);
  });

  // Regression (2026-12-23, filmed on a slow line): START ended the fetching of the opening's paintings, and a toy drawing stood in their frame on every page but the first.
  it("fetches them one after another while the opening stands, everything behind the page waiting for the last, until it is left", () => {
    const img = { src: "", complete: false, onload: () => {}, onerror: () => {}, removeAttribute: vi.fn() };
    vi.stubGlobal("Image", function () {
      return img;
    });
    const files = ["1", "2", "3", "4"].map((n) => `painting-${n}.webp`);
    const left = fetchNow(files.slice(0, 1), files.slice(1));
    expect(img.src).toBe(files[0]);
    expect(awaited()).toEqual(files);
    // The title stands until the first is here, and no longer.
    expect(toCome()).toEqual(files.slice(0, 1));
    img.onload();
    expect(toCome()).toEqual([]);
    expect(img.src).toBe(files[1]);
    // One that does not come holds up none of the others: its page asks for it again.
    img.onerror();
    expect(img.src).toBe(files[2]);
    expect(awaited()).toEqual(files.slice(2));
    left();
    expect(img.removeAttribute).toHaveBeenCalledWith("src");
    expect(awaited()).toEqual([]);
    // Left for a page that wants them, the one on its way comes, and no more after it.
    img.removeAttribute.mockClear();
    forgetComing();
    fetchNow([], files)(true);
    expect([img.src, awaited()]).toEqual([files[0], files.slice(0, 1)]);
    img.onload();
    expect([img.src, awaited()]).toEqual([files[0], []]);
    expect(img.removeAttribute).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
    forgetComing();
  });

  /** Where the file whose name has `part` in it stands. */
  const file = (list: readonly (string | null)[], part: string): number => {
    const i = list.findIndex((u) => u?.includes(part) === true);
    expect(i, part).toBeGreaterThanOrEqual(0);
    return i;
  };

  // Regression (2026-12-22, the two lines joined): the land and the wheels were in no list, so on a slow line a fight
  // opened on a train with no wheels in front of an empty night.
  it("counts the train's wheels with its place, and the act's land before any of the fight's blows and carriages", () => {
    const list = nextPictures(runOn(2, ["ram"]));
    expect(file(list, "gear/running")).toBeLessThan(at(list, art.picture("card/ram")));
    for (const part of ["land/2-near", "land/2-floor"]) for (const later of [figureUrl(ART.hero, "attack"), figureUrl(ART.foe("rail_gang"), "attack"), figureUrl(ART.car("ram"), "idle")]) expect(file(list, part), part).toBeLessThan(at(list, later));
    expect(file(list, "land/3-near")).toBeGreaterThan(at(list, art.picture("card/ram")));
  });

  // Regression (a first visit filmed on the owner's line, 2026-12-24): the first fight stood on a still painting for 25 s,
  // its dogs glided in one picture for 19 s and the first hand was dealt blurred, all of it behind poses not yet struck,
  // carriages not yet laid and 240 KB of horses nobody in the act rides but its last.
  it("a fight's first seconds before all it needs later: who stands there, the hand, the land, the drawings they run in", () => {
    const inFight = (enemy: string) => ({ ...runOn(1, ["ram", "brace"]), inner: { ...runOn(1, ["ram", "brace"]).inner, screen: { view: "encounter", enemies: [{ enemy }, { enemy }], hand: [] } } }) as unknown as LtObs;
    for (const o of [null, inFight("heeler")]) {
      const list = nextPictures(o);
      const hand = o === null ? game.content.starterDeck.map(String) : ["ram", "brace"];
      const order = [
        [at(list, figureUrl(ART.foe("heeler"), "idle"))],
        hand.map((c) => at(list, art.picture(`card/${c}`))),
        ["land/1-sky", "land/1-near", "land/1-floor", "land/1-sheet"].map((part) => file(list, part)),
        [file(list, "stride-heeler")],
        [at(list, figureUrl(ART.foe("heeler"), "attack")), at(list, figureUrl(ART.hero, "attack")), at(list, figureUrl(ART.car(hand[0]!), "idle")), file(list, "gear/horses")],
      ];
      for (const [n, group] of order.slice(1).entries()) expect(Math.min(...group), `${o === null ? "before a run" : "in it"}: ${n + 1}`).toBeGreaterThan(Math.max(...order[n]!));
    }
    // One who rides has them as the others have the drawings they run in.
    const devil = nextPictures(inFight("devil"));
    expect(file(devil, "gear/horses")).toBeLessThan(at(devil, figureUrl(ART.foe("devil"), "attack")));
  });

  // Regression (the same film): the stage asked for each blow's picture as the first fight stood, and each took the line from the land.
  it("has a fight's page come with its foes and its hand, and the land and the drawings they run in before anything else, until it is left", () => {
    const asked: { src: string; complete: boolean; onload: (() => void) | null; removeAttribute(): void }[] = [];
    vi.stubGlobal("Image", function (this: unknown) {
      const img = { src: "", complete: false, onload: null, removeAttribute: () => {} };
      asked.push(img);
      return img;
    });
    const run = runOn(1, ["ram", "brace"]);
    const left = fightFirst({ ...run, inner: { ...run.inner, screen: { view: "encounter", enemies: [{ enemy: "heeler" }, { enemy: "heeler" }], hand: [{ card: "brace" }, { card: "brace" }] } } } as unknown as LtObs);
    const shown = [figureUrl(ART.foe("heeler"), "idle"), art.picture("card/brace")];
    expect(toCome(), "the page is held back for these").toEqual(shown);
    expect(awaited().slice(0, 2)).toEqual(shown);
    expect(file(awaited(), "land/1-sheet")).toBeLessThan(file(awaited(), "stride-heeler"));
    expect(file(awaited(), "stride-heeler"), "and no blow, no carriage").toBe(awaited().length - 1);
    // The land is asked for as soon as the line has room, and no more at once than the shell fetches ahead.
    expect(asked.map((i) => i.src)).toEqual(awaited().slice(0, 3));
    for (const img of asked) img.onload!();
    expect(toCome()).toEqual([]);
    expect(asked.map((i) => i.src)).toEqual(awaited().slice(0, 3));
    left();
    expect(awaited()).toEqual([]);
    vi.unstubAllGlobals();
    forgetComing();
  });

  it("names every final in the end", () => {
    const all = new Set(nextPictures(null));
    expect(FINAL_NAMES.filter((n) => !all.has(finalUrl(n)))).toEqual([]);
  });

  /** A run at the first stop of act 1's chart, with stops of these kinds open from there and one of each other kind after them. */
  const chartWith = (open: readonly (string | { readonly kind: string; readonly name: string })[], row = 1) => {
    const stops = open.map((k, col) => ({ id: `${row + 1}${"abcd"[col]!}`, row, col, ...(typeof k === "string" ? { kind: k } : k) }));
    return runOn(1, ["ram"], { map: { stops: [{ id: "1a", kind: "open", row: 0, col: 0, been: "taken" }, ...stops, { id: "9a", kind: "pickup", row: 8, col: 0 }], paths: [], kinds: {}, at: "1a", next: stops.map((s) => s.id), rows: 11, hidden: 0 } });
  };
  const panel = (id: string): string | null => finalUrl(`panel.${id}`);

  // Regression (a film on a line of 80 KB a second, 2026-12-23): the event The Bum Steer, reached in the first minute, stood
  // as a flat grey train on bare green for more than 12 seconds in three of three tries: its painting was the last of all.
  it("on a chart: what every stop open from there opens on, before the deck, the offers and the later foes", () => {
    const list = nextPictures(chartWith(["unknown", "shop", "find", "water", "pickup", "fight"]));
    const soon = [panel("a1_points"), panel("a1_form"), figureUrl("trader", "idle"), figureUrl(ART.empty, "idle"), figureUrl(ART.caboose, "idle"), pagePicture("shed") ?? null, figureUrl("mabel", "idle"), figureUrl(ART.foe("rustler"), "idle")].map((u) => at(list, u));
    for (const later of [art.picture("card/ram"), art.picture("card/coal_shovel"), figureUrl(ART.foe("hangman"), "idle")]) expect(Math.max(...soon)).toBeLessThan(at(list, later));
    // The act's place and its train are what every one of them stands on.
    expect(at(list, art.picture(backdropOf(1)))).toBeLessThan(Math.min(...soon.filter((i) => list[i] !== figureUrl(ART.empty, "idle") && list[i] !== figureUrl(ART.caboose, "idle"))));
    // A stop further on comes after the deck, and still before the offers.
    expect(at(nextPictures(chartWith(["fight"])), panel("a1_points"))).toBeGreaterThan(at(nextPictures(chartWith(["fight"])), art.picture("card/ram")));
  });

  // Regression (a first visit measured, 2026-12-24): the first fight asked for ten panels of stories, 1.4 MB, ahead of the land it rides through.
  it("in a fight: all it is drawn with before the stories of the stops after it", () => {
    const chart = chartWith(["unknown", "water"]);
    const list = nextPictures({ ...chart, inner: { ...chart.inner, screen: { view: "encounter", enemies: [{ enemy: "heeler" }], hand: [] } } } as unknown as LtObs);
    const land = ["land/1-near", "land/1-floor", "gear/running"].map((part) => file(list, part));
    const fight = [...land, ...[figureUrl(ART.foe("heeler"), "attack"), figureUrl(ART.hero, "attack"), art.picture("card/ram")].map((u) => at(list, u))];
    expect(Math.max(...fight)).toBeLessThan(Math.min(...["a1_points", "a1_form"].map((p) => at(list, panel(p)))));
  });

  it("fetches for an Unknown stop all that may stand there, so nothing it asks for says which, and the one alone where the chart names it", () => {
    const near = (o: LtObs): readonly string[] => FINAL_NAMES.filter((n) => /^panel\.a1_(?!mid|late|close)/.test(n) && at(nextPictures(o), finalUrl(n)) < at(nextPictures(o), art.picture("card/ram"))).map((n) => n.slice("panel.".length));
    const hidden = near(chartWith(["unknown"]));
    for (const key of EVENT_KEYS.filter((k) => EVENTS[k].act === 1)) expect(hidden).toContain(key.replace("-", "_"));
    // Those the story has had by her row first: two of them, on the first row that has any.
    const order = nextPictures(chartWith(["unknown"]));
    for (const first of ["a1_form", "a1_points"]) for (const then of ["a1_desk", "a1_trough", "a1_yard", "a1_deal"]) expect(at(order, panel(first))).toBeLessThan(at(order, panel(then)));
    expect(near(chartWith([{ kind: "unknown", name: "The Bum Steer" }]))).toEqual(["a1_points"]);
    // The act's story on the row she comes to next is as near.
    expect(at(nextPictures(chartWith(["fight"], 5)), panel("a1_mid"))).toBeLessThan(at(nextPictures(chartWith(["fight"], 5)), art.picture("card/ram")));
  });
});
