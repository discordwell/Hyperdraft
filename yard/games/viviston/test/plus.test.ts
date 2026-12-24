// The owner, 2026-12-24: "cards should show if they have an upgrade or not. Little + next to the card title!" Wherever the name of a part stands.

import { join } from "node:path";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";
import { portals, readsStores } from "../../../packages/shell/node/marked.ts";
import { cardName } from "../client/engine.ts";
import { faceOf } from "../client/face.ts";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { highIn } from "../client/fit.ts";
import { CARDS } from "../content/cards.ts";
import { listed, NAMED } from "../look/list-lay.ts";
import type { Observation } from "../rules/observe.ts";
import { signed } from "../rules/plus.ts";
import type { CardOffer } from "../rules/types.ts";
import { board } from "./board.ts";
import { begin, quick, wander } from "./quick.ts";

const ids = Object.keys(CARDS), bare = (id: string): string => CARDS[id as keyof typeof CARDS]!.name;
/** As it was taken, one way made better, the other, and both. */
const GROWN = [[{ way: null }, ""], [{ way: "own" }, "+"], [{ way: "metal" }, "+"], [{ way: "own", both: true }, "++"], [{ way: "metal", both: true }, "++"]] as const;

it("a page and what is said of a choice name a part with its sign, and one as it was taken without", () => {
  expect(ids.length).toBeGreaterThan(70);
  for (const id of ids) for (const [how, sign] of GROWN) { expect(faceOf({ id, ...how }).name).toBe(`${bare(id)}${sign}`); expect(cardName({ id, ...how })).toBe(`${bare(id)}${sign}`); }
});

it("in words the sign stands alone with the word before it, and a number that is gained has none", () => {
  expect(signed("No cubicle is free for Ram Plate++. +9 blood")).toEqual([{ text: "No cubicle is free for Ram ", plus: "" }, { text: "Plate", plus: "++" }, { text: ". +9 blood", plus: "" }]);
  for (const id of ids) expect(signed(bare(id)), id).toEqual([{ text: bare(id), plus: "" }]);
});

it("in a fight the card of a hand, what it is refused, and the list of the deck do so too, the sign before how many there are", () => {
  const f = board({ hand: ["palm", "palm+own", "palm+metal", "palm+both"], deck: ["palm+own", "palm", "palm+own", "palm+both"], foes: ["picket"], on: { a3: "f1" } }) as unknown as Fight, palm = bare("palm");
  ["", "+", "+", "++"].forEach((sign, i) => { const a = f.arms[i]!; expect(rules.name(a)).toBe(`${palm}${sign}`); expect(rules.tell(f, a.id)?.title.split(", ")[0]).toBe(`${palm}${sign}`); expect(rules.took(f, a.id)).toBe(`${palm}${sign}`); });
  expect(rules.tell(f, "d")?.words).toBe(`${palm}, ${palm}+ ×2, ${palm}++`);
  const tired = board({ hand: ["palm+own"], foes: ["picket"] }); tired.arms[0]!.limp = true;
  expect(rules.refuses(tired as unknown as Fight, "a0", "f1")?.text).toContain(`${palm}+ is limp`);
});

it.each([["a phone", "phone", 844, 390, 40, 5], ["1440x900", "desk", 1440, 900, 54, 8]] as const)("on the narrowest card of a list the longest name has room for both signs: %s", (_, form, w, h, top, pad) => {
  // By the last word, which the sign may not leave.
  const longest = [...ids].sort((a, b) => bare(b).split(" ").at(-1)!.length - bare(a).split(" ").at(-1)!.length).slice(0, 24), says = longest.map((id) => ({ ...faceOf({ id, way: "own", both: true }), broad: 0.8 }));
  const at = listed({ form, size: { w, h } }, [{ cells: says }], top); expect(at.cells).toHaveLength(says.length);
  at.cells.forEach((c, i) => expect(highIn(says[i]!, c.w - 2 * pad, at.letters, NAMED[form]), says[i]!.name).toBeLessThanOrEqual(c.words));
});

describe("on the page", () => {
  let look: typeof import("./drawn.tsx");
  beforeAll(async () => { readsStores(); ({ other: look } = await loadClientWith<typeof look>(readManifest("viviston"), join(import.meta.dirname, "drawn.tsx"), undefined, [portals()])); }, 120_000);
  afterEach(() => void vi.unstubAllGlobals());

  it("the sign has an element of its own that stays on the line of the last word", async () => {
    vi.stubGlobal("innerWidth", 1728); vi.stubGlobal("innerHeight", 934); vi.stubGlobal("location", { search: "" }); vi.stubGlobal("matchMedia", () => ({ matches: false })); vi.stubGlobal("Image", class { src = ""; decode = async (): Promise<void> => undefined; });
    const paper = (): object => new Proxy({ style: {}, dataset: {}, children: [], isConnected: true }, { get: (own, k) => (k in own ? own[k as keyof typeof own] : () => null) }); vi.stubGlobal("document", { createElement: paper, getElementById: () => null, body: paper(), head: paper(), documentElement: paper() });
    let obs: Observation | null = null; for (let seed = 1; seed < 60 && obs === null; seed++) wander(seed, (s) => { const o = quick.observe(s); if (!("ask" in o.page) || o.page.ask !== "parts") return undefined; obs = o; return "stop"; }, begin(seed));
    const { page } = obs!, cards = (page as Extract<Observation["page"], { ask: "parts" }>).cards.map((c, i): CardOffer => ({ ...c, level: i === 0 ? 1 : 0, way: i === 0 ? "own" : null })); await look.sent(cards);
    const html = look.grow({ ...obs!, page: { ...page, cards } as Observation["page"] }), last = bare(cards[0]!.id).split(" ").at(-1)!;
    expect(cards.length).toBeGreaterThan(1);
    expect(html).toContain(`<span class="hf-signed">${last}<span class="hf-plus">+</span></span>`); expect(html.split("hf-plus").length - 1).toBe(1);
  });
});
