// Every card kind of the pack, drawn in the hand, laid or played, and offered (packages/shell/node/sweep.tsx); and the
// pictures the pages ask for.

import { describe, expect, it } from "vitest";
import { atLine, sweep } from "../../../../packages/shell/node/sweep.tsx";
import { game } from "../../content/index.ts";
import { HIRED, drawnAs } from "../../content/keys.ts";
import { ON_THE_LAND } from "../../content/seams.ts";
import { art, figureUrl } from "../art.tsx";
import client from "../index.tsx";
import { panelKey } from "../pages.tsx";

const { engine } = client;
/** The sweep goes the first way a hand has: here onto a carriage. (Its hands are of one card, and to play each copy comes before to lay one; so 26 of the 148 kinds were ever drawn laid.) */
const laysFirst: typeof client = { ...client, engine: { ...engine, legal: (o) => [...engine.legal(o)].sort((a, b) => Number(b.key.startsWith("lay:")) - Number(a.key.startsWith("lay:"))) } };
let swept: ReturnType<typeof sweep> | undefined;
/** Drawn in the first test, so that the file is known for as long as it takes and is begun early. */
const drawn = () => (swept ??= sweep(laysFirst, game, { expand: 1 }));

describe("this client's pages, every card kind", () => {
  // A promise: every card there is can be held, laid and taken.
  it("draws every card in hand, laid and offered: no page throws, is blank or leaves the card out", () => {
    const out = drawn();
    expect([out.blind, out.pages > 0]).toEqual([null, true]);
    expect(out.renders.map((f) => `${atLine(f)}: ${f.fault}: ${f.message}`)).toEqual([]);
  });

  // A promise: a cost, a forecast and a word on what stays are what the engine's own step does.
  it("says only what the engine's step does: each claim it draws is held to the step it names", () => {
    const out = drawn();
    expect(out.says.map((f) => `${atLine(f)}: ${f.message}`)).toEqual([]);
    expect(out.claims.read).toBeGreaterThan(0);
  });

  // 22 December, the live build: a page asked for a picture there is none of. A Boxcar is never painted, and has its stand-in.
  it("have a picture for every card, fitting, foe and scene, and no two cards or scenes the same", () => {
    const scenes = [...new Set([...game.content.acts.flatMap((a) => [...(a.closing ?? []), ...(a.opening ?? [])]), ...(game.content.map?.scenes ?? []).flatMap((x) => x.panels)].flat().map((x) => x.panel))].map((x) => ({ x, url: art.picture(panelKey(x)) }));
    const cards = Object.keys(game.content.cards).map((x) => ({ x, url: art.picture(`card/${x}`) }));
    const all = [...cards, ...scenes, ...Object.keys(game.content.relics).map((x) => ({ x, url: art.picture(`relic/${x}`) })), ...Object.keys(game.content.enemies).map((x) => ({ x, url: figureUrl(drawnAs(x), "idle") }))];
    expect(all.filter(({ url }) => url === null).map(({ x }) => x)).toEqual(["boxcar"]);
    // A foe hired rides with the picture of the card that hired it; over the open land a scene has the land behind it.
    for (const each of [cards.filter(({ x, url }) => x !== HIRED && url !== null), scenes.filter(({ x }) => !x.endsWith(ON_THE_LAND))]) expect(new Set(each.map(({ url }) => url)).size).toBe(each.length);
  });
});
