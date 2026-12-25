// The dress unit's tests (T7 r10, unit "dress"; round 1's, kept on the cage): beast's video dress (dress.tsx) is never a
// control nor drawn as one, each count on its bar anchors a tooltip (LN230), its lines said over a fight stand in twelve
// words, the end-turn control keeps its plain words, no ink of it is red or orange (LN24: nobody's site, no red; packet
// section 2), the Route has a part for each act of the run and the chapter names its place, on each of the three acts
// (the unit run, G2, 2026-12-17), and the cover (cover.tsx) keeps the shell's title controls, each with
// its tooltip. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/dress.test.tsx
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { View } from "../../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { KEY, storageKey } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { COVER_LINE, Cover } from "../cover.tsx";
import { CARRIED, CAPTION_LINES, beatsOf } from "../dress.tsx";
import type { BeastObs, Shape } from "../shape.tsx";
import { CHALK } from "../skin.tsx";

/** A model on that page with the presented view at a turn (0: the fight's start not folded in yet). */
const at = (o: BeastObs, turn: number) => ({ obs: o, shown: o, view: { encounter: { turn } } as unknown as View });

const textOf = (html: string): string => html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");

describe("the lines said over a fight", () => {
  // Regression (the G2 fixer, 2026-12-17): the meeting room's way in and the gate's are one sentence of four captions,
  // which stood four at once over the stage.
  it("say a sentence too long for the captions that stand at once in runs of its whole clauses, a run a turn", () => {
    const gate = "The Doorman's standing in the open gate with the town's lights behind him, and everything still loose in the Site is coming across the yard.";
    const beats = beatsOf("The Beast", gate);
    expect(beats.length).toBe(2);
    for (const b of beats) expect(b.length).toBeLessThanOrEqual(CAPTION_LINES);
    expect(beats.flat().map((l) => l.text).join(" ").replaceAll(`${CARRIED} ${CARRIED}`, ", ")).toBe(gate);
    expect(beats.map((b) => b[0]!.by)).toEqual(["The Beast", "The Beast"]);
    // Regression (G2 r1 p1, the looker-screen, 2026-12-17): the first run stood at rest ending on a bare comma ("with the
    // town's lights behind him,"), which read as cut text. It ends on a subtitle's "…", and the next begins on one.
    expect(beats[0]!.at(-1)!.text).not.toMatch(/,$/);
    expect(beats[0]!.at(-1)!.text).toMatch(new RegExp(`${CARRIED}$`));
    expect(beats[1]![0]!.text.startsWith(CARRIED)).toBe(true);
  });
});

// ---- the cover ------------------------------------------------------------------------------------------------------------

/** A key-value store in memory, as a browser's storage holds a saved run. */
function memory(): KeyValueStore {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
}

/**
 * The client, with its words' credits as given (the words unit wires the game's own; the cover reads whatever the client
 * holds). Loaded when a test of the cover runs, so the dress's tests above never wait on the whole client.
 */
async function clientWith(credits: NonNullable<GameClient<Shape>["words"]["credits"]>): Promise<GameClient<Shape>> {
  const client = (await import("../index.tsx")).default;
  return { ...client, words: { ...client.words, credits } };
}

/** A store on the title page; with `saved`, one whose slot holds a run this build loads. */
function titleStore(client: GameClient<Shape>, saved: boolean | "won" = false): Store<Shape> {
  const storage = saved ? memory() : null;
  const deps = { randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), replayer: fakeReplayer } as const;
  if (saved) {
    const first = new Store<Shape>({ ...deps, storage });
    first.setSettings({ speed: "instant" });
    first.newRun("regular", { seed: 7 });
    first.settleNow();
    const slot = storageKey(client.ns, KEY.save);
    if (saved === "won") storage!.setItem(slot, JSON.stringify({ ...JSON.parse(storage!.getItem(slot)!), won: true }));
  }
  const store = new Store<Shape>({ ...deps, storage });
  store.toTitle();
  store.settleNow();
  return store;
}

/** The cover, drawn on a store at a size of the grid. */
function cover(store: Store<Shape>, w = 1440, h = 900): string {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const send = sendOf(store as unknown as Store<GameShape>);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Cover, { box: b.box, model: store.getSnapshot().model, send })));
}

/** Each control the cover draws (as the tips test reads one): its name and whether it anchors a tooltip with words. */
function controls(html: string): { readonly name: string; readonly tip: string }[] {
  return [...html.matchAll(/<button\b([^>]*)>/g)].map((m) => ({ name: /data-control="([^"]*)"/.exec(m[1]!)?.[1] ?? "", tip: /data-tip="([^"]*)"/.exec(m[1]!)?.[1] ?? "" }));
}

const CREDITS = [{ title: "Story", lines: [{ line: "A line of credit.", page: null }] }] as const;

/** One of the title's videos, whole. */
const video = (html: string, control: string): string => new RegExp(`<button\\b[^>]*data-control="${control}"[^>]*>[\\s\\S]*?</button>`).exec(html)![0];

describe("the cover", () => {
  const lit = (html: string): string[] => [...html.matchAll(/<button[^>]*data-lit[^>]*>/g)].map((m) => /data-control="([^"]*)"/.exec(m[0])![1]!);
  it("says its tagline in his chalk, and the game's title and hook", async () => {
    const client = await clientWith(CREDITS);
    const html = cover(titleStore(client));
    expect(html).toContain(`color:${CHALK}`);
    expect(textOf(html)).toContain(COVER_LINE);
    // 2026-12-10, beast LN17 (the owner's example, built as given): the cover's line word for word. Regression (the
    // verifier, T7 r10, 2026-12-15): emptied, it passed every test, which read it through its own constant.
    expect(textOf(html)).toContain("Like & shut the door");
    expect(textOf(html)).toContain(client.words.title);
  });
  // Regression (the looker-screen, T7 r1 p1, 2026-12-11): with a run saved, the big disc said NEW RUN and CONTINUE was
  // the small button, so the plain press threw the run away for a new one.
  it("takes up a saved run from the first and lit of its videos, and says where it stands", async () => {
    const store = titleStore(await clientWith(CREDITS), true);
    expect(store.getSnapshot().shell.save.kind).toBe("ok");
    const html = cover(store);
    expect(controls(html).map((c) => c.name)).toEqual(["continue", "new-regular", "new-hard", "lesson", "settings", "credits"]);
    expect(lit(html)).toEqual(["continue"]);
    expect(textOf(video(html, "continue"))).toBe("Continue");
    expect(/data-region="goes-on"[^>]*>(.*?)</.exec(html)?.[1]).toMatch(/^Act 1, stop \d+ of \d+\. \d+ of \d+ health\.$/);
  });
  // Regression (T7 r10, dress): the shell's title reaches the credits (B5.26-licence), and round 1's cover, drawn in its
  // place, did not, so a player on the cover reached them only through the settings.
  it("reaches the credits for a game with credits, and draws no CREDITS control for a game with none", async () => {
    expect(controls(cover(titleStore(await clientWith(CREDITS)))).map((c) => c.name)).toContain("credits");
    expect(controls(cover(titleStore(await clientWith([])))).map((c) => c.name)).not.toContain("credits");
  });
});
