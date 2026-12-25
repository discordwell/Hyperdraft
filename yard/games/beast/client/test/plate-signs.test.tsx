// How much a thing's plate and hover say (plate-signs.ts, table.tsx `hoverSays`): four signs beside its nerve bar and the
// rest behind "+3", and a hover of ten lines at 1728. Regression (two first-time players at the front gate, 2026-12-22): by
// their tenth turn the Doorman's plate held eight small signs, and pointing at him opened some 24 lines.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EnemyDef } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { BAG, COUNTED, CORNERED, STARSTRUCK } from "../../content/keys.ts";
import { keyOf, staysIn } from "../../mechanics/cage/foes/index.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { FoldedRows, STATUS_GLYPH, ThingLine, asksOf } from "../cage.tsx";
import { engine } from "../engine.tsx";
import { glyphs } from "../glyphs.tsx";
import { figureLine } from "../fight.tsx";
import { lineChips } from "../phone/marks.tsx";
import { wrap } from "../phone/rect.tsx";
import { movesAhead } from "../../../../packages/wiki/src/behaviour.ts";
import type { PlateSign } from "../plate-signs.ts";
import { PLATE_MOST, SIGN_ORDER, foldSigns, ownSign, plateUp, wornBy } from "../plate-signs.ts";
import { PALETTE } from "../skin.tsx";
import type { BeastObs, CageThing, FamilyMark, PlayPreview } from "../shape.tsx";
import { FAMILY_GLYPH, MARK_GLYPH } from "../shape.tsx";
import { encounterOf, hoverSays } from "../table.tsx";
import client from "../index.tsx";

const store = new Store({ randomSeed: () => 1, strict: true, game: { ...tiny, glyphs }, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
const BOX = { x: 0, y: 0, w: 220, h: 60 };

/** A thing of the pack alone in a room, as the page is given it. */
function alone(d: Pick<EnemyDef, "id">) {
  const { s } = foeFight([{ key: d.id }]);
  const o = engine.observe(s) as BeastObs;
  return { enemy: encounterOf(o)!.enemies[0]!, thing: o.turn!.cage.things[0] };
}

const doorman = Object.values(game.content.enemies).find((d) => d.name === "The Doorman Unlocked")!;
const family = (id: FamilyMark["id"], n: number): FamilyMark => ({ id, title: id, n, tip: `${id} says this.` });
/** The Doorman late in his fight: the doors in his coat and behind it, what his bag check and two bursts gave him, and three marks of the player's cards. */
function lateDoorman() {
  const { enemy, thing } = alone(doorman);
  const mark = (id: keyof typeof MARK_GLYPH, n: number) => ({ id, name: id, n, tip: `${id} says this.` });
  const x: CageThing = { ...thing!, out: 2, marks: [mark("doors", 2), mark("keys", 3), mark("spooked", 2)], family: [family("creeped", 2), family("jittery", 3)] };
  return { thing: x, enemy: { ...enemy, statuses: { ...enemy.statuses, [BAG]: 4, [CORNERED]: 2 } } };
}

/** The glyph signs a desk's plate draws and those it holds folded, by what each says it is. */
function desk(props: Partial<Parameters<typeof ThingLine>[0]> = {}) {
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(ThingLine, { ...lateDoorman(), box: BOX, preview: null, pick: null, ...props } as Parameters<typeof ThingLine>[0])));
  const [plate, tray = ""] = markup.split("data-more-signs=");
  const ids = (html: string) => [...html.matchAll(/data-(?:mark|status)="([^"]+)"/g)].map((m) => m[1]);
  return { shown: ids(plate!), folded: ids(tray), more: />\+(\d+)</.exec(tray)?.[1] ?? null };
}

describe("a thing's plate", () => {
  it("shows four of its own signs, what changes this turn first, and says how many more there are", () => {
    // His push is the first of the four.
    expect(desk()).toEqual({ shown: ["keys", "deck", "cornered"], folded: ["creeped", "jittery", "spooked", "doors"], more: "4" });
  });

  // As asked, 2026-12-23: the bodies come first, and a plate never rises over the feet it stands under.
  it("folds in a crowded room what does not stand in its one row, and a held card only brings out what it changes", () => {
    const crowded = { ...BOX, w: 130, h: 56 };
    expect(desk({ box: crowded })).toEqual({ shown: ["keys"], folded: ["deck", "cornered", "creeped", "jittery", "spooked", "doors"], more: "6" });
    const preview = { fright: 5, panic: 0, push: 9, inCage: false, marks: { spooked: 5, creeped: 2, jittery: 3 } } as unknown as PlayPreview["things"][string];
    expect(desk({ box: crowded, preview }).shown).toEqual(["keys", "spooked"]);
    // With room for more rows, it takes them.
    expect(desk({ box: { ...crowded, h: 104 } }).more).toBe("4");
  });

  it("leaves out a mark his figure wears", () => {
    const { thing, enemy } = lateDoorman(), netted = { ...thing, marks: [{ id: "net", name: "In the net", n: 1, tip: "It holds Duck." }, ...thing.marks] } as CageThing;
    const signs = (x: ReturnType<typeof desk>) => [...x.shown, ...x.folded];
    expect(signs(desk({ thing: netted, enemy }))).toContain("net");
    expect(signs(desk({ thing: netted, enemy, onBody: wornBy({ inCage: false }) }))).not.toContain("net");
  });

  it("brings the sign the held card changes out of the fold, and folds none for it", () => {
    const { thing } = lateDoorman();
    const preview = { fright: thing.fright, panic: 0, push: thing.push, inCage: false, marks: { spooked: 5, creeped: 2, jittery: 3 } } as unknown as PlayPreview["things"][string];
    expect(desk({ preview })).toEqual({ shown: ["keys", "deck", "cornered", "spooked"], folded: ["creeped", "jittery", "doors"], more: "3" });
  });

  it("folds nothing where four are enough", () => {
    const { thing, enemy } = alone(doorman);
    expect(desk({ thing: { ...thing!, marks: [], family: [family("creeped", 2)] }, enemy })).toEqual({ shown: ["creeped"], folded: [], more: null });
  });

  it("gives every sign there is a place in the order, on the desk and the phone", () => {
    const signs = [...Object.keys(MARK_GLYPH).filter((id) => id !== "moved"), ...Object.keys(FAMILY_GLYPH)].map((id) => `mark-${id}`).concat(Object.keys(STATUS_GLYPH).map((id) => `status-${id}`));
    expect(signs.filter((key) => !SIGN_ORDER.includes(key))).toEqual([]);
    expect(Object.keys(STATUS_GLYPH).toSorted()).toEqual([BAG, CORNERED, COUNTED, STARSTRUCK].toSorted());
    const { thing, enemy } = lateDoorman();
    const own = lineChips(thing, enemy, client.words.block, null, null).filter((c) => ownSign(c.key));
    expect(foldSigns(plateUp(null, "1", own, false), own).shown.map((c) => c.key)).toEqual(["push", "mark-keys", `status-${BAG}`, `status-${CORNERED}`]);
    expect(own.length).toBe(PLATE_MOST + 4);
  });

  it("puts what he must act on this turn first: what a thing's rule does as he ends it, and what lands with his next card", () => {
    const { thing, enemy } = lateDoorman();
    const rams = { key: "sign-rams-9", glyph: "hit" as const, n: 5, tip: { title: "As your turn ends", line: "It rams you for 5." } };
    const soon = { ...thing, family: thing.family.map((m) => (m.id === "creeped" ? { ...m, lands: 2 } : m)) };
    const row = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(ThingLine, { thing: soon, enemy, box: BOX, preview: null, pick: null, signs: [rams] } as Parameters<typeof ThingLine>[0])));
    expect([...row.split("data-more-signs=")[0]!.matchAll(/data-(?:mark|status|sign)="([^"]+)"/g)].map((m) => m[1])).toEqual(["hit", "creeped", "keys"]);
  });

  // The coordinator, 2026-12-22: "The order must not jump while he plays: a sign that is up stays up for the turn, and
  // only the held card's own effect may bring one out of the fold."
  it("keeps every sign where it is until the turn ends", () => {
    const signs = (...keys: readonly string[]): PlateSign[] => keys.map((key) => ({ key }));
    const drawn = (p: ReturnType<typeof plateUp>, s: readonly PlateSign[]) => foldSigns(p, s).shown.map((x) => x.key);
    const five = signs("push", "mark-spooked", "mark-guest", "mark-net", "mark-doors");
    const start = plateUp(null, "3", five, false);
    expect(drawn(start, five)).toEqual(["push", "mark-spooked", "mark-guest", "mark-net"]);
    // A card stops its move: the sign that comes is folded, though it would stand second as a turn begins.
    const six = [...five, { key: "mark-stopped" }];
    const after = plateUp(start, "3", six, false);
    expect(drawn(after, six)).toEqual(["push", "mark-spooked", "mark-guest", "mark-net"]);
    // One that goes leaves its place to the next that comes, not to a folded one.
    const gone = six.filter((x) => x.key !== "mark-guest");
    expect(drawn(plateUp(after, "3", gone, false), gone)).toEqual(["push", "mark-spooked", "mark-net"]);
    const star = [...gone, { key: `status-${STARSTRUCK}` }];
    expect(drawn(plateUp(after, "3", star, false), star)).toEqual(["push", "mark-spooked", "mark-net", `status-${STARSTRUCK}`]);
    // What he must act on now, and the cage it ran into, are never folded.
    const urgent = [...six, { key: "in-cage" }, { key: "sign-rams-9", now: true }];
    expect(drawn(plateUp(after, "3", urgent, false), urgent)).toEqual(["push", "mark-spooked", "mark-guest", "mark-net", "in-cage", "sign-rams-9"]);
    // A held card brings out what it changes and what it puts on, and settles nothing.
    const held = [...six.map((x) => (x.key === "mark-doors" ? { ...x, changed: true } : x)), { key: "mark-creeped" }];
    expect(plateUp(after, "3", held, true)).toBe(after);
    expect(drawn(after, held)).toEqual(["push", "mark-spooked", "mark-guest", "mark-net", "mark-doors", "mark-creeped"]);
    // The next turn begins by the order.
    expect(drawn(plateUp(after, "4", six, false), six)).toEqual(["push", "mark-stopped", "mark-spooked", "mark-guest"]);
  });

  it("lists what it folds by its picture, its number and one line", () => {
    const { thing, enemy } = lateDoorman();
    const own = lineChips(thing, enemy, client.words.block, null, null).filter((c) => ownSign(c.key));
    const { folded } = foldSigns(plateUp(null, "1", own, false), own);
    const rows = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(FoldedRows, { signs: folded }))).split("data-folded-row=").slice(1);
    // Cornered says what it does to him now (he got out twice), not that he got out, and short: at four lines on the phone
    // its list lay over the hand.
    const hard = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(FoldedRows, { signs: own.filter((c) => c.key === `status-${CORNERED}`) })));
    expect(hard).toContain("Hits twice as hard");
    expect(rows.map((r) => /^"([^"]+)"/.exec(r)![1])).toEqual(["mark-creeped", "mark-jittery", "mark-spooked", "mark-doors"]);
    for (const [i, c] of folded.entries()) {
      expect(rows[i]).toContain("<svg");
      expect(rows[i]!.replace(/<svg.*?<\/svg>|<[^>]+>/gs, " ")).toMatch(new RegExp(`${c.n}.*${c.tip.title.replace(/ \d+$/, "")}\\W`));
      expect(rows[i]!.match(/[.!?](?=\s|<|$)/g)!.length, c.tip.line).toBeLessThanOrEqual(2);
    }
  });
});

describe("a thing's hover", () => {
  it("is ten lines at most with its name and its last line, whatever the thing and whatever it does next, and says what it does from there", () => {
    let seen = 0;
    // What he asks for, and his slip with it, are his hover's two sentences: his moves are on his page.
    const untold: readonly string[] = ["SCP-049"];
    for (const d of Object.values(game.content.enemies) as EnemyDef[]) {
      const { thing, enemy } = alone(d);
      // A prop (a door, the terminal) has no nerve and no line.
      // One that stays in the cage makes no move, and its hover is the cage's (chained.tsx).
      if (thing === undefined || staysIn(d.id)) continue;
      seen += 1;
      for (const a of d.pattern.actions) {
        const says = hoverSays({ enemy: d.id as string, stands: figureLine("loose", thing), asks: asksOf(thing) !== "", next: { intent: enemy.intent === null ? null : { ...enemy.intent, action: a.id } } });
        expect(wrap(says, 14, 286).lines + 2, `${d.name}, ${a.name}: ${says}`).toBeLessThanOrEqual(10);
      }
      const says = hoverSays({ enemy: d.id as string, stands: figureLine("loose", thing), asks: asksOf(thing) !== "", next: enemy });
      // In the turns it opens with, the sign over its head has its move, and the hover goes on from the one after.
      // One that does nothing on its own turn has none to tell of (SCP-173).
      if (enemy.intent === null) {
        expect(says, d.name).not.toContain("Next: ");
        continue;
      }
      const [now, then] = movesAhead(game, d, enemy.intent.action, 2);
      if (untold.includes(d.name)) expect(says, d.name).not.toMatch(/Next: |After this move|in order/);
      else if (!says.includes("After this move")) expect(says, d.name).toContain(now);
      else if (then !== undefined) expect(says, d.name).toContain(then);
    }
    expect(seen).toBeGreaterThan(40);
  });

  it("is the Doorman's first rule in a sentence, then his next three moves", () => {
    const { enemy, thing } = alone(doorman);
    const says = hoverSays({ enemy: doorman.id as string, stands: figureLine("loose", thing!), asks: asksOf(thing!) !== "", next: enemy });
    const [first] = doorman.traits!;
    expect(says.startsWith(`${first!.name}: `)).toBe(true);
    const [now, second, third] = movesAhead(game, doorman, enemy.intent!.action, 3);
    expect(says).toContain(`Next: ${now}, then ${second}, then ${third}.`);
    // A move that is hidden is hidden here too.
    expect(hoverSays({ enemy: doorman.id as string, stands: "", asks: false, next: { ...enemy, intentHidden: true } })).not.toMatch(/Next: |After this move/);
  });
});

describe("the signs on the bar's green", () => {
  it("draw what stands on a pale sheet in an ink, never in the bar's own pale colour", () => {
    // Regression (2026-12-23): the map's button showed a blank white sheet with a pink dot on every page, since the plan's
    // lines were cream on cream there.
    for (const k of ["map", "videos", "book", "onCamera"] as const) {
      const parts = glyphs[k].svg.match(/<[^>]+>/g)!;
      const sheet = parts.findIndex((p) => new RegExp(`fill="(${PALETTE.sheet}|${PALETTE.paper}|${PALETTE.cream})"`).test(p));
      const on = parts.slice(sheet + 1).filter((p) => p.includes('fill="none"') || !p.includes("stroke="));
      expect(sheet, k).toBeGreaterThanOrEqual(0);
      expect(on.length, k).toBeGreaterThan(0);
      for (const p of on) expect(p, k).not.toContain("currentColor");
    }
  });
});
