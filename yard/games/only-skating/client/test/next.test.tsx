// The order the game's pictures are fetched in behind the page (next.ts), on this tree's own finals: the introduction,
// the kerb and the starting cards before anything else, the act she skates before a later one, and every picture a page draws at last.

import { describe, expect, it } from "vitest";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { CUT_OUTS, FINAL_NAMES, art } from "../art.tsx";
import client from "../index.tsx";
import { INTRO } from "../intro.ts";
import { KERB_PIECES } from "../kerb.tsx";
import { storyFrom } from "../newcomer.ts";
import { firstPictures, nextPictures } from "../next.ts";
import type { SkateObs } from "../shape.tsx";
import { ART } from "../shape.tsx";

/** A run on an act with a deck, as the order reads one. */
const runOn = (act: number, deck: readonly string[], relics: readonly string[] = []) => ({ screen: { view: "board" }, run: { act, relics, deck: deck.map((card) => ({ card })) } }) as unknown as SkateObs;
/** What the client asks for before it draws a page, with no page drawn yet. */
const asks = (page: string, obs: SkateObs) => client.needs!(page, obs, { model: {} as never, box: null });
const at = (list: readonly (string | null)[], key: string): number => {
  const url = art.picture(key);
  expect(url, key).not.toBeNull();
  const i = list.indexOf(url);
  expect(i, key).toBeGreaterThanOrEqual(0);
  return i;
};

describe("the pictures that come next", () => {
  it("before a run: the introduction, the starting cards, then the first act's scenes in the order she comes to them", () => {
    const list = nextPictures(null);
    const intro = INTRO.screens!.map((s) => art.picture(s.picture)).filter((u) => u !== null);
    expect(list.filter((u) => u !== null).slice(0, intro.length)).toEqual(intro);
    const starter = game.content.starterDeck.map((c) => at(list, ART.card(String(c))));
    const story = ["scene.a1-home", "scene.a1-late", "scene.a1-close", "scene.a2-open", "scene.a2-home", "scene.a3-open"].map((k) => at(list, k));
    expect(Math.max(...starter)).toBeLessThan(story[0]!);
    expect(story).toEqual([...story].sort((a, b) => a - b));
  });

  it("leaves out of the introduction what is behind somebody: all of it once it was told here, else what she has gone past", () => {
    const intro = INTRO.screens!.map((s) => art.picture(s.picture));
    const told = (story: boolean, shell: { readonly intro: boolean; readonly introAt: number; readonly screen: string }) => storyFrom({ story, getSnapshot: () => ({ shell }) } as unknown as Parameters<typeof storyFrom>[0]);
    try {
      told(false, { intro: false, introAt: 0, screen: "title" });
      expect(firstPictures().story).toEqual(intro);
      told(true, { intro: false, introAt: 0, screen: "title" });
      expect(firstPictures().story).toEqual([]);
      expect(at(nextPictures(null), ART.card(String(game.content.starterDeck[0])))).toBe(KERB_PIECES.length);
      // One she looks at now is the page's own.
      told(false, { intro: true, introAt: 0, screen: "game" });
      expect(firstPictures().story).toEqual(intro.slice(1));
    } finally {
      storyFrom(null);
    }
  });

  it("has the kerb a first fight stands on before its cards, and its stone and iron before the small things on it", () => {
    storyFrom(null);
    expect(firstPictures().kerb.slice(0, 2)).toEqual([art.picture("thing.kerb_stone"), art.picture("thing.kerb_iron")]);
    expect([...firstPictures().kerb, ...firstPictures().cards]).not.toContain(null);
    expect(firstPictures().cards.at(-1)).toBe(art.picture(ART.card(String([...new Set(game.content.starterDeck)].at(-1)))));
  });

  it("in a run: the kerb, the deck she carries and her own act's scenes before any other act's, and no introduction first", () => {
    const list = nextPictures(runOn(2, ["ollie"]));
    expect(at(list, ART.card("ollie"))).toBe(KERB_PIECES.length);
    expect(at(list, "scene.a2-close")).toBeLessThan(at(list, "scene.a3-open"));
    // A seam plays one act's closing and the next one's opening, page after page: no card a win may offer comes between them.
    const offered = Object.values(game.content.cards).filter((c) => c.rarity === "common" && String(c.id) !== "ollie").map((c) => art.picture(ART.card(String(c.id)))).filter((u) => u !== null);
    expect(at(list, "scene.a3-open")).toBeLessThan(Math.min(...offered.map((u) => list.indexOf(u))));
    expect(at(list, "scene.a3-close")).toBeLessThan(at(list, "scene.a1-home"));
  });

  // Regression (2026-12-24): the 38 heads of the signs, 1 KB each, were letters in the first page's script, 42 KB of it.
  it("has a head for every sign, each a file of its own", () => {
    const heads = CUT_OUTS.filter((n) => n.startsWith("sign/"));
    expect(heads.length).toBeGreaterThan(30);
    for (const head of heads) expect(art.picture(head), head).toMatch(/\.webp$/);
  });

  // Regression (130 KB a second and 350 ms away, 2026-12-24): 45 heads, one way there and back each, had the line all through
  // the first fight, and the reward's board, Wheels with the first parts and the act's map each came in halves after it.
  it("in a run: what the page after a won fight stands on, then the map, before any sign's head, which a fight asks for itself", () => {
    const list = nextPictures(runOn(1, ["ollie"])), heads = CUT_OUTS.filter((n) => n.startsWith("sign/")).map((h) => at(list, h));
    const won = ["thing/her_board", "thing/wall", "person/wheels/home", "thing/bolt", ...game.content.firstChoice!.relics!.map((r) => ART.part(String(r)))].map((k) => at(list, k));
    expect(Math.max(...won)).toBeLessThan(Math.min(...["thing/map_print1", "thing/dome", "person/player"].map((k) => at(list, k))));
    const holds = { screen: { view: "board" }, run: { act: 1, relics: [], deck: [], map: { stops: [{ kind: "fight", holds: "finders_keepers" }] } } } as unknown as SkateObs;
    for (const [on, who] of [[list, "person/player"], [nextPictures(holds), "char/lost/idle"]] as const) expect(at(on, who), who).toBeLessThan(at(on, "scene.a1-home"));
    expect(at(list, "scene.a1-close")).toBeLessThan(Math.min(...heads));
    // Whoever has a part has had the first ones offered.
    expect(at(nextPictures(runOn(1, ["ollie"], ["worn_in_deck"])), "person/wheels/home")).toBeGreaterThan(at(list, "scene.a1-close"));
  });

  // Regression (130 KB a second and 350 ms away, 2026-12-24): the first Rest stood in blurs for three seconds, its pictures
  // behind 45 heads, a megabyte of cards and three acts of scenes.
  it("on the map: her ride and the pages of the stops she may ride to next, behind the map's own pictures and before the act's scenes", () => {
    const run = runOn(1, []), stops = [{ id: "2a", kind: "rest" }, { id: "2b", kind: "shop" }, { id: "3a", kind: "stash" }];
    const list = (map: object) => nextPictures({ screen: { view: "board" }, run: { ...run.run, map: { stops, paths: [], kinds: {}, at: "1a", next: [], ...map } } } as unknown as SkateObs);
    for (const open of [{ next: ["2a", "2b"] }, { after: ["2a", "2b"] }]) {
      const pictures = list(open), scene = at(pictures, "scene.a1-home");
      for (const key of ["char/player/grind", "thing/rest", "thing/hang_rest", "thing/hang_upgrade", "char/villain/sit", "person/wheels/shop"]) {
        expect(at(pictures, key), key).toBeLessThan(scene);
        expect(at(pictures, key), key).toBeGreaterThan(at(pictures, "thing/dome"));
      }
      expect(at(pictures, "thing/hide"), "a stop further on").toBeGreaterThan(scene);
    }
  });

  // Regression (75 KB a second and 350 ms away, 2026-12-24): the cards a won fight offers come lying on their faces, so the page
  // that was to come whole said that nothing was lacking, and they turned over blurred.
  it("as a fight is won: the cards it offers before anything else, and the page they lie on waits for them", () => {
    const options = ["body_varial", "hang_on", "mixtape"].map((card) => ({ card })), pictures = options.map((c) => art.picture(ART.card(c.card)));
    const won = { ...runOn(1, ["ollie"]), screen: { view: "reward", choice: { choice: "card", options } } } as unknown as SkateObs;
    expect(nextPictures(won).slice(0, 3)).toEqual(pictures);
    expect(asks("reward", won)).toEqual(expect.arrayContaining(pictures));
    // With what the page stands on: asked for only once its script was here, the wall came a second and a half after everything else.
    expect(asks("reward", won)).toEqual(expect.arrayContaining([art.picture("thing/wall"), art.picture("thing/her_board")]));
  });

  // Regression (75 KB a second, 2026-12-24): from a reward to the map and into the shop the page she left stood for five seconds
  // as a still picture, on which what she had pressed could not fill.
  it("the map and the shop: what each is drawn with is named, so the page she leaves stays alive for it", () => {
    const run = runOn(1, ["ollie"]).run, map = { stops: [{ id: "1a", kind: "fight", case: "a1_open", been: "taken" }, { id: "2a", kind: "shop" }], paths: [], kinds: {}, at: "1a", next: ["2a"] };
    const at = (page: string, screen: object) => asks(page, { screen, run: { ...run, map } } as unknown as SkateObs);
    expect(at("run", { view: "board" })).toEqual(expect.arrayContaining(["thing/wall", "thing/paper", "thing/dome", "person/mentor", "thing/hang_roped", "person/player"].map((key) => art.picture(key))));
    const shop = { view: "fence", cards: [{ card: { card: "hang_on" } }], relics: [{ relic: "stencil" }] };
    expect(at("service:fence", shop)).toEqual(expect.arrayContaining([ART.card("hang_on"), ART.part("stencil"), "person/wheels/shop", "thing/hide_remove"].map((key) => art.picture(key))));
  });

  it("fetches no scene of a boss who was dealt to another run among her own act's", () => {
    const waits = (kase: string) => ({ screen: { view: "board" }, run: { act: 2, relics: [], deck: [], map: { stops: [{ kind: LAST_STOP, case: kase }] } } }) as unknown as SkateObs;
    const his = nextPictures(waits("a2_boss")), other = nextPictures(waits("a2_another"));
    const home = (list: readonly (string | null)[]) => at(list, "scene.a3-open");
    expect(at(his, "scene.a2-mid")).toBeLessThan(home(his));
    expect(at(his, "scene.a2-mid-any")).toBeGreaterThan(home(his));
    expect(at(other, "scene.a2-mid-any")).toBeLessThan(home(other));
    expect(at(other, "scene.a2-late")).toBeGreaterThan(home(other));
  });

  it("names every picture a page draws in the end, and no pose of the flat stage; the shell is given it", () => {
    const all = new Set(nextPictures(null));
    const pose = (n: string): boolean => n.startsWith("char.") && !n.endsWith(".idle");
    expect(FINAL_NAMES.filter((n) => !pose(n) && !all.has(art.picture(n)))).toEqual([]);
    expect(FINAL_NAMES.filter((n) => pose(n) && all.has(art.picture(n)))).toEqual([]);
    expect(client.nextPictures).toBe(nextPictures);
  });
});
