import type { ReactElement } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { StageProps } from "../../../../packages/shell/src/game.ts";
import { STAND_IN_BOX } from "../../../../packages/shell/src/stage/drawing.ts";
import { foeId } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, hunterOf } from "../../content/keys.ts";
import { cardOf, idOf } from "../../mechanics/fall/data.ts";
import { UNKNOWN_WAYS } from "../../mechanics/fall/gang.ts";
import { subjectOf } from "../../skin/cast.ts";
import { eitherOf, marks } from "../../skin/marks.ts";
import { p } from "../../skin/palette.ts";
import { figureOf } from "../../skin/roster.ts";
import { whale } from "../../skin/story/whale.ts";
import { art, stage } from "../art.tsx";
import { coloursOf, headOfFace, pipsOf, printedFaceOf } from "../cards.tsx";
import { glyphs } from "../glyphs.tsx";
import { ART, DEPTH_OF_ACT, GLYPHS } from "../shape.tsx";
import { skins } from "../skin.tsx";

const cards = Object.values(game.content.cards);
const mat = skins.skins[0];
const slots = mat.card!;
const paths = (svg: string) => Array.from(svg.matchAll(/ d="([^"]+)"/g), m => m[1]!);
const names = (svg: string) => Array.from(svg.matchAll(/data-glyph="([^"]+)"/g), m => m[1]!);

/** The pearls that have colours of their own: one for each colour, and those parted between two or all three. */
const MANA: readonly string[] = ["glow", "drift", "heat", "glow-drift", "glow-heat", "drift-heat", "any-colour"];

describe("marks", () => {
  it("gives the shell and every Pelagic term a drawing and a title", () => {
    for (const key of [...GLYPHS, "unread", "left", "waits"]) {
      const glyph = glyphs[key]!;
      expect(glyph.title.trim(), key).toBeTruthy();
      expect(glyph.title, key).toMatch(/^[A-Z]/);
      expect(paths(glyph.svg).length, key).toBeGreaterThan(0);
      if (!MANA.includes(key)) expect(glyph.svg, key).toContain("currentColor");
    }
    const distinct = Object.entries(glyphs).filter(([key]) => key !== "unread" && key !== "gold");
    expect(new Set(distinct.map(([, glyph]) => glyph.svg)).size).toBe(distinct.length);
    expect([glyphs["unread"], glyphs["gold"]]).toEqual([glyphs["dark"], glyphs["catch"]]);
    expect(glyphs["dark"]?.title).toBe("Dark");
    expect(glyphs["dark"]?.svg).not.toBe(glyphs["hidden"]?.svg);
    expect(glyphs["generic"]?.title).toBe("Any mana");
    expect(glyphs["fall"]?.title).toBe("Food");
  });

  it("keeps a glint inside the pearl, a low light for tapped and round, falling flecks for Drift", () => {
    for (const [key, glyph] of Object.entries(glyphs)) {
      expect(glyph.svg, key).not.toMatch(/<(text|circle|polygon|image)\b/);
      const lines = paths(glyph.svg);
      // Check the contents of every full-sized disc and every wide turning arc.
      const round = lines.filter(d => /[Aa](?:[89]|1\d)(?:\.\d+)? /.test(d));
      // Besides mana only a mouth that is open, a window with one in it and the whorl of END TURN are round: none is read as a pearl at 19 px (2026-12-24).
      if (round.length) expect([...MANA, "generic", "eat", "swallow", "round"], key).toContain(key);
      for (const d of lines) {
        expect(d, key).not.toMatch(/M[\d. ]+(L[\d. ]+){3}Z/);
      }
    }
    expect(paths(marks.generic)).toEqual(["M2.5 12a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0ZM6 12Q6 6 13 6Q8 9 9 12Z"]);
    expect(paths(marks.tapped)).toEqual(["M2 13Q12 20 22 13Q20 22 12 22Q4 22 2 13ZM9 10a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z"]);
  });

  it("asks one whole pearl for each coloured mana, and has one parted pearl for what gives either", () => {
    // Regression (a stranger, 2026-12-24): Numb's two signs were read as "either", and Enough for All's two of Drift as one.
    const cost = (key: string) => render(slots.cost!(printedFaceOf(idOf(key), 0)!));
    const [both, twice] = [cost("numb"), cost("what-falls")];
    expect(names(both)).toEqual(["glow", "heat"]);
    expect(names(twice)).toEqual(["generic", "drift", "drift"]);
    for (const c of ["glow", "drift", "heat"] as const) {
      const other = (["glow", "drift", "heat"] as const).filter((x) => x !== c);
      expect(marks[c]).toContain(`fill="${p[c === "glow" ? "leaf" : c]}"`);
      for (const x of other) expect(marks[c]).not.toContain(p[x === "glow" ? "leaf" : x]);
    }
    const either = cards.filter((c) => headOfFace(printedFaceOf(c.id, 0)!)?.kind === "source" && coloursOf(c.id).length > 1);
    expect(either.length).toBeGreaterThan(0);
    for (const { id } of either) expect(names(render(slots.band!(printedFaceOf(id, 0)!))), id).toHaveLength(1);
  });

  it("has every price in one row on a card of a hand of seven on a desk", () => {
    // Regression (a third measuring, 2026-12-24): in two rows Giant Oarfish's pushed its name down, and its picture was a slit.
    for (const { id } of cards) for (const tier of [0, 1]) {
      const face = printedFaceOf(id, tier)!;
      const cost = slots.cost!(face, { form: "desk", w: 171 });
      if (cost !== null) expect(render(cost), id).toContain('data-rows="1"');
      // In a hand of nine too, but for the few with a second price; there the longest words left no picture at all (2026-12-24).
      const nine = slots.cost!(face, { form: "desk", w: 132 });
      if (nine !== null && headOfFace(face)?.young === undefined) expect(render(nine), id).toContain('data-rows="1"');
    }
  });

  it("places the amount beside the bead and reads the cost in words", () => {
    const face = printedFaceOf("grouper", 0)!;
    const cost = render(slots.cost!(face));
    expect(cost).toContain('aria-label="costs 1 mana and 1 Drift"');
    expect(names(cost)).toEqual(["generic", "drift"]);
    expect(cost).toMatch(/<\/svg>1<\/span>/);
  });

  it("prints each tier's pips and generic amount, a follower's body in the corner over its name, and a source alone in the band", () => {
    const seen = new Set<string>();
    for (const { id } of cards) for (const tier of [0, 1]) {
      const face = printedFaceOf(id, tier)!;
      const head = headOfFace(face);
      const cost = render(slots.cost!(face));
      const band = render(slots.band!(face));
      const expected: string[] = [];
      if (head?.cost && head.kind !== "source") {
        if (head.cost.generic) {
          expected.push("generic");
          expect(cost).toContain(`</svg>${head.cost.generic}</span>`);
        }
        expected.push(...pipsOf(head.cost));
      }
      expect(names(cost), face.title).toEqual(expected);
      if (expected.length) expect(cost).toContain('aria-label="costs ');
      else expect(cost).toBe("");
      expect(paths(cost), face.title).toEqual(expected.flatMap(key => paths(glyphs[key]!.svg)));
      for (const key of expected) seen.add(key);
      if (head?.kind === "source") {
        expect(cost).toBe("");
        expect(paths(band)).toEqual(paths(glyphs[eitherOf(coloursOf(id))]!.svg));
      } else if (head?.body) {
        // A body is its power and toughness, "2/3", as on the board (body.tsx). A brief face has no corner, so its band has them.
        // The card asks for its strip as a whole one first, and a brief one asks again for the same place (skin.tsx `band`).
        const place = { form: "desk", w: 180 } as const;
        expect(render(slots.band!(face, false, place)), face.title).toBe("");
        for (const drawn of [render(slots.rarity!(face)), render(slots.band!(face, true)), render(slots.band!(face, false, place))]) {
          expect(drawn).toContain(`data-body="${head.body.power}/${head.body.toughness}"`);
          expect(drawn).toContain(`${head.body.power} power, ${head.body.toughness} toughness`);
        }
        expect(band).toBe("");
      } else expect(band).toBe("");
      const pearls = { starter: 1, common: 1, uncommon: 2, rare: 3, special: 3 }[face.rarity];
      expect(names(render(slots.rarity!(face)))).toEqual(Array(pearls).fill("rarity"));
    }
    expect([...seen].sort()).toEqual(["drift", "generic", "glow", "heat"]);
  });
});

function luminance(hex: string) {
  const linear = (at: number) => {
    const c = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  };
  return .2126 * linear(1) + .7152 * linear(3) + .0722 * linear(5);
}

it("keeps the text on each fill at WCAG AA contrast", () => {
  const t = mat.tokens;
  const owners = Object.values(t.plate.health);
  expect(new Set([...owners, p.leaf, p.heat, p.drift]).size).toBe(owners.length + 3);
  const pairs = [t.button, t.tip, t.chip, t.plate, t.hot, t.card, t.card.back, t.frame!.caption,
    { fill: t.paper, text: t.onPaper }, { fill: t.ground, text: t.paper },
    { fill: t.frame!.page, text: t.paper }, { fill: t.ink, text: t.paper },
    ...Object.values(t.plate.health).map(text => ({ fill: t.plate.fill, text })),
    ...Object.values(t.card.rarity).map(text => ({ fill: t.card.fill, text }))];
  for (const { fill, text } of pairs) {
    const a = luminance(fill), b = luminance(text);
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    expect(ratio, text + " on " + fill).toBeGreaterThanOrEqual(4.5);
  }
});

// Stamps share their original 24-unit path data with glyphs on the card frame.
const stampPaths = new Set(Object.values(marks).flatMap(paths));
// The story's dead whale, which draws one shape again on purpose, sinks through each act's slope too.
const whalePaths = new Set(paths(whale(0, 0, 1, 0)));

// A kin that comes back in each act is one animal (kin_squid, kin_squid_2, kin_squid_3): it keeps its picture and figure.
const SAME_KIN = /^kin_.*_\d$/;

function check(key: string, size: { w: number; h: number }) {
  const svg = art.standIn(key)(size);
  expect(art.picture(key), key).toBeNull();
  expect(svg, key).toMatch(/^<svg .*<path .+<\/svg>$/s);
  expect(svg, key).not.toMatch(/<text|<image|NaN|Infinity|undefined/);
  expect(art.standIn(key)(size), key).toBe(svg);
  const contours = paths(svg).filter(d => !stampPaths.has(d) && !whalePaths.has(d));
  // A card's, a keepsake's, an Unknown's or the story's picture may draw one shape again on purpose (the warm source's two flames),
  // and works out its curves.
  if (!/^(card|relic|met|panel)\//.test(key)) {
    expect(contours.find(d => /\d\.\d/.test(d)), key).toBeUndefined();
    expect(new Set(contours).size, key).toBe(contours.length);
  }
  const ids = Array.from(svg.matchAll(/ id="([^"]+)"/g), m => m[1]!);
  expect(new Set(ids).size, key).toBe(ids.length);
  for (const ref of svg.matchAll(/(?:href="#|url\(#)([\w-]+)/g)) {
    expect(ids, key).toContain(ref[1]);
  }
  return svg;
}

describe("art made in Node", () => {
  it("draws the whole collection and introduction", () => {
    const pictures = new Set<string>();
    for (const card of cards) {
      const drawing = check(ART.card(card.id), { w: 240, h: 120 });
      if (!SAME_KIN.test(card.id)) expect(pictures.has(drawing), card.id).toBe(false);
      pictures.add(drawing);
    }
    for (const id of Object.keys(game.content.relics)) check(ART.relic(id), { w: 96, h: 96 });
    const screens = game.content.intro?.screens;
    expect(screens).toHaveLength(3);
    for (const s of screens!) check(s.picture, { w: 1440, h: 900 });
    const tile = check("unknown", { w: 200, h: 100 });
    expect(tile).toContain('id="sand"');
    expect(tile).toContain('id="water"');
  });

  it("draws every Unknown a picture of its own", () => {
    const pieces = Object.keys(UNKNOWN_WAYS);
    const size = { w: 1728, h: 897 };
    const drawn = new Set(pieces.map(piece => check(ART.met(piece), size)));
    // A piece nobody drew would show the water every key without a picture shows.
    expect(drawn.add(art.standIn("met/nobody")(size)).size).toBe(pieces.length + 1);
  });

  it("draws each slope and returns the same place for both tables", () => {
    const places = [ART.backdrop("bottom", "ribs"), ART.backdrop("bottom", "nursery"),
      ART.backdrop("bottom", "plain")];
    for (const [n, depth] of Object.entries(DEPTH_OF_ACT)) {
      check(ART.slope(Number(n)), { w: 1024, h: 1400 });
      const boss = figureOf("foe", "hunter_boss_" + n);
      expect(boss).toBe(["broadbill", "glim", "carmine"][Number(n) - 1]);
      for (const place of ["fight", "passage", boss]) places.push(ART.backdrop(depth, place));
    }
    const size = { w: 1440, h: 520 };
    for (const key of places) {
      const plate = stage.backdrop(key);
      expect("drawn" in plate && plate.drawn(size)).toBe(check(key, size));
    }
  });

  it("places the same member of a school more than once from a single definition", () => {
    const kits = ["kit_first", "kit_freed", "kit_pigs", "kit_sparks"];
    function reused(svg: string, id: string) {
      expect(svg.split(` id="${id}"`).length - 1, id).toBe(1);
      expect(svg.split(`<use href="#${id}"`).length - 1, id).toBeGreaterThan(1);
    }
    for (const id of ["krill", ...kits]) reused(art.standIn(figureOf("follower", id))(STAND_IN_BOX), id + "-one");
    for (const id of kits) reused(art.standIn(ART.card(id))({ w: 240, h: 120 }), id + "-one");
    const swarm = art.standIn("panel/intro_3")({ w: 1440, h: 900 });
    reused(swarm, "dart");
  });

  it("shows the same low ridge as the opening fight on the Bottom's map", () => {
    const size = { w: 1024, h: 1400 };
    const slope = art.standIn(ART.slope(3))(size);
    const before = art.standIn(ART.backdrop("bottom", "plain"))(size);
    const after = art.standIn(ART.backdrop("bottom", "ribs"))(size);
    const ridge = before.match(/<g id="ridge".*?<\/g>/)?.[0];
    expect(ridge).toContain(p.pink);
    expect(slope).toContain(ridge);
    expect(slope).not.toContain('id="ribs"');
    expect(after).toContain('id="ribs"');
    expect(after).not.toContain(ridge);
  });

  it("reserves the bosses for their encounters", () => {
    const bosses = new Set(["broadbill", "gloves", "sea_lion", "war_sail", "glim", "holdfast", "flasher", "fire_body", "carmine"]);
    // A boss that is not drawn yet stands there as something else, and is in no deal.
    const undrawn = new Set(FIGHTS.filter((f) => f.undrawn).map((f) => foeId(hunterOf(f.key)) as string));
    for (const [id, enemy] of Object.entries(game.content.enemies)) {
      if (undrawn.has(id)) continue;
      const key = figureOf("foe", id);
      expect(bosses.has(subjectOf(key)!.id), id).toBe(enemy.role === "boss");
    }
  });

  it("gives each follower kind a separate model, including fry", () => {
    const models = new Set([figureOf("follower", "fry")]);
    for (const card of cards) {
      if (cardOf(game, card.id)?.kind !== "follower" || SAME_KIN.test(card.id)) continue;
      const key = figureOf("follower", card.id);
      expect(models.has(key), card.id).toBe(false);
      models.add(key);
    }
  });

  it("faces each follower and foe the right way in the shell's box", () => {
    expect(art.hero).toBe(ART.hero);
    check(ART.hero, STAND_IN_BOX);
    function actor(kind: "follower" | "foe", id: string) {
      const key = figureOf(kind, id);
      expect(subjectOf(key)?.flip, id).toBe(kind === "foe");
      expect(check(key, STAND_IN_BOX)).toContain("xMidYMax meet");
    }
    for (const card of cards) if (cardOf(game, card.id)?.kind === "follower") actor("follower", card.id);
    actor("follower", "fry");
    for (const id of Object.keys(game.content.enemies)) actor("foe", id);
  });
});

describe("the 3D stage where WebGL2 makes no context (the slice's p1 fixer, 2026-12-20)", () => {
  it("is known before the stage is made, so the animals are drawn flat there and no page goes without them (LN2038, LN2049)", async () => {
    // Regression (T7 r2's looker-rules, finding 1): with WebGL switched off the class still stands on the window, the
    // stage was asked for a context it never got, and the fight showed no figure. test/hands.browser.ts plays such a page.
    const { makesWebgl2, forgetWebgl2 } = await import("../../skin/theatre.ts");
    const was = (globalThis as { document?: unknown }).document;
    const withContext = (gl: unknown) => ({ createElement: () => ({ getContext: () => gl }) });
    try {
      for (const [gl, made] of [[null, false], [{ getExtension: () => null }, true]] as const) {
        (globalThis as { document?: unknown }).document = withContext(gl);
        forgetWebgl2();
        expect(makesWebgl2()).toBe(made);
      }
    } finally {
      (globalThis as { document?: unknown }).document = was;
      forgetWebgl2();
    }
  });
});
