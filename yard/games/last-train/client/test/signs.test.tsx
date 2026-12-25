// A sign on a page: a picture, a number, and its explanation where it is pointed at, on every page of the game (signs.tsx);
// and the game's own words at the largest text there is.

import { describe, expect, it } from "vitest";
import { SIGN_SAYS } from "../foe-signs.ts";
import { client } from "../index.tsx";
import { drawnAt } from "./page-at.tsx";
import type { Sign } from "./signs.tsx";
import { isNumber, pagesOf, sentencesIn, wordsIn } from "./signs.tsx";

let seen: readonly Sign[] | undefined;
/** Every sign there is, drawn in the first test, so that the file is known for as long as it takes and is begun early. */
const all = () => (seen ??= (["desk", "phone"] as const).flatMap((form) => [...pagesOf(form)].flatMap((p) => p.signs)));
/** The skull stamped on a foe felled before it can act lets the pointer through to the foe, whose own words say it falls. */
const THROUGH = "on a foe: it falls";
const MOST = { sentences: 2, words: 26 } as const;

// The owner, 23 December, 5.129: "an icon with numbers is all you need", and what it means where it is pointed at.
describe("a sign on a page", () => {
  it("is explained where it is pointed at, by mouse and by finger, whatever its picture or number", () => {
    const mute = all().filter((s) => s.says === null && (s.glyph !== null || isNumber(s)) && s.place !== THROUGH);
    expect([...new Set(mute.map((s) => `${s.form} ${s.page}: ${s.glyph ?? s.text}, ${s.place}`))]).toEqual([]);
  });

  it("is explained in two sentences at most, each thing it says on a line of its own", () => {
    const long = all().flatMap((s) => (s.says?.line ?? "").split("\n").filter((l) => sentencesIn(l) > MOST.sentences || wordsIn(l) > MOST.words).map((l) => `${s.says!.title}: ${l}`));
    expect([...new Set(long)]).toEqual([]);
  });

  it("is seen for every foe's every move, with a picture that is that move's alone", () => {
    const drawn = new Set(all().map((s) => s.glyph));
    expect(Object.keys(SIGN_SAYS).filter((g) => !drawn.has(g))).toEqual([]);
    const pictures = Object.entries(client.glyphs as Readonly<Record<string, { readonly svg: string; readonly title: string }>>);
    for (const by of ["svg", "title"] as const) expect(pictures.filter(([, g], i) => pictures.findIndex(([, x]) => x[by] === g[by]) !== i).map(([name]) => name), by).toEqual([]);
  });
});

/** Sizes a style sets in px alone, under `least`, each with the things it stands in: a card's own words and a picture's left out. */
function fixed(html: string, least: number): readonly string[] {
  const out: string[] = [], open: { readonly tag: string; readonly own: boolean; readonly name: string | undefined }[] = [];
  for (const [all, end, tag, rest] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    if (end === "/") {
      while (open.length > 0 && open.pop()!.tag !== tag);
      continue;
    }
    const own = (open.at(-1)?.own ?? true) && !/^(svg|style)$/.test(tag!) && !/ class="[^"]*\bcard\b/.test(all) && !/ data-(?:ticket="(?:one|two)|hand-card|tab-|head=|sheet-words|lay-price)/.test(all);
    const px = Number(/font-size:(\d+(?:\.\d+)?)px/.exec(rest!)?.[1] ?? Infinity);
    const name = / data-((?!tip)[\w-]+="[^"]{0,24}")/.exec(rest!)?.[1];
    if (own && px < least) out.push(`${px}px ${[...open.flatMap((x) => x.name ?? []).slice(-2), name ?? tag].join(" < ")}`);
    if (!rest!.endsWith("/") && !/^(img|br|input|hr|path|rect|circle)$/.test(tag!)) open.push({ tag: tag!, own, name });
  }
  return out;
}

// 24 December, a player: with Largest chosen, the game's own words stayed as small as they were.
it("no words of the game's are under 14 px at Largest, on a desk and on a phone", () => {
  const small = ["title", "run-ways", "run-stop", "scene-a1-points", "fight-three-places", "shop", "shed", "ending-lost"].flatMap((id) =>
    ([["phone", { w: 844, h: 390 }], ["desk", { w: 1728, h: 934 }]] as const).flatMap(([form, size]) => fixed(drawnAt(id, size, form, form === "phone" ? "touch" : "mouse", (store) => store.setSettings({ text: "largest" })).markup, 14).map((x) => `${id}, ${form}: ${x}`)));
  expect(small).toEqual([]);
});
