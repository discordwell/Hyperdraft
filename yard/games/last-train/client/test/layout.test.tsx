// The fight's layout (layout.tsx `trainLayout`) holds the contract's invariants (contract.md section 6) at every size
// of the grid, with 3 to 10 flatcars and 0 to 3 foes of each place, on the pictures' own aspects and on aspects past
// them: every part inside the box; the train inside 16 px of each edge; no plate over another, over the band, over a
// chip or over the bar; no chip over another, over an intent or over the bar; every drop at least 8 px each way, and a
// drag to its middle lands on it alone; every wheel on the rail, at round(0.39 H) or higher with a foe ahead; every foe
// on the ground at one height, those ahead at its left, and the Devil riding over it; no figure under the run bar; the tallest figure
// at least half the figure band tall while a blow lands, as the shell's director moves the struck; the same layout for
// the same box and input. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/layout.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Director } from "../../../../packages/shell/src/stage/director.ts";
import type { MotionLevel } from "../../../../packages/shell/src/stage/rig.ts";
import { dropUnder } from "../../../../packages/shell/src/ui/drag.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { art, aspectOf, paintedAtWork, paintedId, risesAtWork, stage } from "../art.tsx";
import { BARE, ALONG_FROM, ALONG_SEEN, BAND, DROP_UNDER, EDGE, FEET_OVER_BAND, FLATCARS_MOST, HERO_HOLD, INTENT, RACK, HOUND, RIDER, captionRoom, chipBox, chipClears, crateRect, feetAlongside, groundOf, intentRect, isRider, spread, trainLayout } from "../layout.tsx";
import { figuresOf } from "../scene.tsx";
import type { Aspect, FoePlace, LayoutInput, TrainLayout } from "../shape.tsx";
import { ART, DROP, FIG, troubleOf } from "../shape.tsx";
import { SIZES } from "../sizes.tsx";
import { dropsOf, layoutInputOf, stageAim } from "../table.tsx";

// Every size of the grid and the owner's window, each as wide as its window (index.tsx `fillsWindow`).
const boxes = [...SIZE_GRID, [1728, 934] as const].map(([w, h]) => {
  const b = boxFor({ w, h }, "desk", true);
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return { name: `${w}x${h}`, box: b.box };
});

const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const EPS = 0.5;
const within = (r: Rect, W: number, H: number): boolean => r.x >= -EPS && r.y >= -EPS && r.x + r.w <= W + EPS && r.y + r.h <= H + EPS;

/** The widest foes of each place, the bosses alongside (the tallest), and each place's regulars. */
const KINDS = {
  ahead: ["town_model", "rail_gang", "yard_bull"],
  alongside: ["devil", "hangman", "hook_car"],
  regulars: ["heeler", "outrider", "committee_man"],
  aboard: ["coyote", "rustler", "repo_man"],
} as const;

/** Aspects past today's pictures: a squat engine, flat and tall cars, very wide and very narrow foes. */
const stretched = (k: number): Aspect => (art) => {
  const a = aspectOf(art);
  if (art === ART.engine) return a * (k > 1 ? 1.2 : 0.8);
  if (art.startsWith("car_")) return k > 1 ? 5 : 1.3;
  if (art.startsWith("enemy/")) return k > 1 ? 3.1 : 0.35;
  return a;
};

/** Every card whose carriage is painted at work too. */
const KINDS_AT_WORK = Object.keys(game.content.cards).filter(paintedAtWork);

type Case = { readonly name: string; readonly box: DesignBox; readonly input: LayoutInput; readonly aspect: Aspect };

function* cases(aspects: readonly { readonly name: string; readonly aspect: Aspect }[]): Generator<Case> {
  for (const { name: size, box } of boxes)
    for (const a of aspects)
      for (let flatcars = 3; flatcars <= FLATCARS_MOST; flatcars++)
        for (const fill of ["empty", "coupled"] as const)
          for (let ahead = 0; ahead <= 3; ahead++)
            for (let along = 0; along <= 3; along++)
              for (let aboard = 0; aboard <= 3; aboard++)
                for (const end of ["front", "rear"] as const) {
                  const cars: Record<string, string> = {};
                  for (let n = 1; n <= flatcars; n++) cars[String(n)] = fill === "empty" ? ART.empty : ART.car(["steam_hammer", "salvage_crew", "coal_shovel"][n % 3]!);
                  let uid = 1;
                  const foe = (kind: string, place: FoePlace) => ({ uid: uid++, kind, place });
                  const foes = [
                    ...KINDS.ahead.slice(0, ahead).map((k) => foe(k, { at: "ahead" })),
                    ...(end === "front" ? KINDS.alongside : KINDS.regulars).slice(0, along).map((k) => foe(k, { at: "alongside" })),
                    ...KINDS.aboard.slice(0, aboard).map((k, i) => foe(k, { at: "aboard", flatcar: end === "front" ? i + 1 : flatcars - i })),
                  ];
                  yield { name: `${size} ${a.name} ${flatcars} carriages ${fill}, ${ahead} ahead, ${along} alongside, ${aboard} aboard at the ${end}`, box, input: { flatcars, cars, foes }, aspect: a.aspect };
                }
}

/** Every invariant the layout breaks, in words. */
function faults(l: TrainLayout, box: DesignBox): string[] {
  const { w: W, h: H } = box.size;
  const out: string[] = [];
  const intents = l.foes.map((f) => ({ id: f.id, rect: intentRect(f.intent) }));
  const plates = [{ id: "hero", rect: l.hero.plate }, ...l.foes.map((f) => ({ id: f.id, rect: f.plate }))];
  const chips = l.cars.map((c) => ({ id: c.id, rect: c.chip }));
  const drops = dropsOf(l);
  const parts: { readonly id: string; readonly rect: Rect }[] = [
    { id: "bar", rect: l.bar },
    { id: "engine", rect: l.engine.box },
    { id: "caboose", rect: l.caboose.box },
    { id: "hero", rect: l.hero.box },
    { id: "heat", rect: l.heat },
    { id: "drag", rect: l.drag },
    { id: "hand", rect: l.hand },
    { id: "counters", rect: l.counters },
    { id: "end column", rect: l.endColumn },
    ...l.cars.map((c) => ({ id: c.id, rect: c.box })),
    ...l.foes.map((f) => ({ id: `${f.id} figure`, rect: f.box })),
    ...plates.map((p) => ({ id: `${p.id} plate`, rect: p.rect })),
    ...intents.map((p) => ({ id: `${p.id} intent`, rect: p.rect })),
    ...chips.map((p) => ({ id: `${p.id} chip`, rect: p.rect })),
    ...drops.map((d) => ({ id: `drop ${d.name}`, rect: d.rect })),
  ];
  for (const p of parts) if (!within(p.rect, W, H)) out.push(`${p.id} leaves the box: ${JSON.stringify(p.rect)}`);
  if (l.engine.box.x < EDGE - EPS) out.push(`the engine stands ${l.engine.box.x} from the left edge`);
  if (l.caboose.box.x + l.caboose.box.w > W - EDGE + EPS) out.push(`the caboose ends ${W - l.caboose.box.x - l.caboose.box.w} from the right edge`);
  const ahead = l.foes.filter((f) => f.place.at === "ahead");
  for (const f of ahead) for (const g of l.foes) if (g.place.at === "alongside" && g.feet.x <= f.feet.x) out.push(`${f.id} ahead stands behind ${g.id}`);
  for (let i = 0; i < plates.length; i++) {
    const p = plates[i]!;
    for (const q of plates.slice(i + 1)) if (meet(p.rect, q.rect)) out.push(`${p.id}'s plate meets ${q.id}'s`);
    if (p.rect.y + p.rect.h > l.bandTop + EPS) out.push(`${p.id}'s plate stands over the band`);
    if (meet(p.rect, l.bar)) out.push(`${p.id}'s plate stands over the bar`);
    for (const c of chips) if (meet(p.rect, c.rect)) out.push(`${p.id}'s plate meets ${c.id}'s chip`);
  }
  for (let i = 0; i < chips.length; i++) {
    const c = chips[i]!;
    for (const d of chips.slice(i + 1)) if (meet(c.rect, d.rect)) out.push(`${c.id}'s chip meets ${d.id}'s`);
    // T6 referee finding 6: a foe's intent stood over a car's number, which stands past its chip's corner.
    for (const t of intents) if (meet(chipBox(c.rect), t.rect)) out.push(`${c.id}'s chip or its number meets ${t.id}'s intent`);
    if (meet(c.rect, l.bar)) out.push(`${c.id}'s chip stands over the bar`);
  }
  for (const t of intents) if (meet(t.rect, l.bar)) out.push(`${t.id}'s intent stands over the bar`);
  // The early slice's players: a boss's intent under the rail stood on the flatcars' wheels and read as the train's.
  for (const f of l.foes) if (f.intent.y - INTENT.h > l.rail - EPS && f.intent.y - INTENT.h < l.rail + INTENT.rail - EPS) out.push(`${f.id}'s intent stands ${f.intent.y - INTENT.h - l.rail} px under the rail, on the wheels`);
  for (const f of l.foes) if (f.box.y < l.bar.h - EPS) out.push(`${f.id} stands under the run bar`);
  // Early slice, verifier r4 finding 4: at 1024 by 768 a Heeler's intent stood over flatcar 2's car. A foe alongside's
  // intent never stands over the train.
  for (const f of l.foes)
    if (f.place.at !== "aboard") for (const v of [l.engine, l.caboose, ...l.cars]) if (meet(intentRect(f.intent), v.box)) out.push(`${f.id}'s intent stands over ${v.id}`);
  for (const d of drops) {
    if (d.rect.w < 8 || d.rect.h < 8) out.push(`drop ${d.name} is ${d.rect.w} by ${d.rect.h}`);
    // The stage takes a card dropped where nothing else does: its open ground at the left, over the band.
    const at = d.name === DROP.stage ? { x: d.rect.x + 8, y: d.rect.y + d.rect.h - 8 } : { x: d.rect.x + d.rect.w / 2, y: d.rect.y + d.rect.h / 2 };
    const lands = dropUnder(drops, at.x, at.y);
    if (lands !== d.name) out.push(`a drag to ${d.name === DROP.stage ? "the open ground" : "the middle"} of drop ${d.name} lands on ${lands}`);
  }
  // T7 r1 integrator: a card with no target is played by a drag to the stage's aim (the gesture table's `to`); its
  // middle lands on the stage or a foe's place, which both play it, never on a flatcar, where a drop lays it.
  const aim = stageAim(l);
  const aimLands = dropUnder(drops, aim.x + aim.w / 2, aim.y + aim.h / 2);
  if (aimLands === null || aimLands.startsWith("flatcar:")) out.push(`a drag to the stage's aim lands on ${aimLands}`);
  const rail = l.rail;
  const usual = groundOf(H).rail;
  if (ahead.length === 0 ? rail !== usual : rail > usual) out.push(`the rail is at ${rail}, not ${usual}${ahead.length === 0 ? "" : " or over it"}`);
  for (const v of [l.engine, l.caboose, ...l.cars]) if (Math.abs(v.feet.y - rail) > EPS || Math.abs(v.box.y + v.box.h - rail) > EPS) out.push(`${v.id}'s wheels are off the rail`);
  for (const f of l.foes) if (f.height < groundOf(H).foe * (f.art === "enemy/hound" ? HOUND : 1) - EPS) out.push(`${f.id} stands ${f.height} px, under half the figure band`);
  // One height for every foe; the Devil riding breaks it (T6 referee finding 3), and a hound stands lower.
  for (const f of l.foes) {
    const kind = f.art.slice("enemy/".length);
    const tall = f.place.at === "aboard" || ahead.length === 0 ? 1 : ahead[0]!.height / groundOf(H).foe;
    const want = tall * groundOf(H).foe * (isRider(kind) ? RIDER : kind === "hound" ? HOUND : 1);
    if (Math.abs(f.height - want) > EPS || tall < 1 - 0.001) out.push(`${f.id} (${kind}) stands ${f.height} px, not ${want}`);
  }
  for (const f of l.foes) if (f.place.at !== "aboard" && Math.abs(f.feet.y - feetAlongside(l.rail, l.bandTop, f.height)) > EPS) out.push(`${f.id} alongside stands off the ground's row`);
  for (const f of l.foes) if (f.place.at !== "aboard" && f.feet.y < l.bandTop - FEET_OVER_BAND - EPS) out.push(`${f.id} alongside stands over the ground's row`);
  // Regression (a look at three frames, 2026-12-23): the ponies' legs and the dogs' paws stood behind their plates. The Devil's
  // plate stands before his horse, whose picture has room there.
  for (const f of l.foes) if (f.place.at !== "aboard" && !isRider(f.art.slice("enemy/".length)) && f.plate.y < f.feet.y) out.push(`${f.id}'s feet stand behind its plate`);
  if (l.bandTop !== H - BAND) out.push(`the band starts at ${l.bandTop}`);
  const deck = l.engine.box;
  if (l.hero.feet.x < deck.x || l.hero.feet.x > deck.x + deck.w || l.hero.feet.y < deck.y || l.hero.feet.y > deck.y + deck.h) out.push("Daisy stands off the engine");
  if (l.cars.some((c, i) => c.id !== FIG.car(i + 1) || c.flatcar !== i + 1)) out.push("the carriages are not 1 to the last, left to right");
  // T7 r1 verifier finding 3 (LN290): at ten flatcars Daisy stood 15 px in the cab and the cow was not seen.
  if (l.hero.height < HERO_SEEN - EPS) out.push(`Daisy stands ${l.hero.height} px, under ${HERO_SEEN}`);
  // T7 r1 verifier finding 1: the line said as a fight opens stands clear of everything the fight shows.
  const room = captionRoom(l);
  if (room !== null) {
    if (!within(room, W, H)) out.push(`the caption's room leaves the box: ${JSON.stringify(room)}`);
    if (room.y + room.h > l.bandTop + EPS) out.push("the caption's room stands over the band");
    if (room.w < 200) out.push(`the caption's room is ${room.w} wide`);
    const shown = [
      ...plates.map((p) => ({ id: `${p.id} plate`, rect: p.rect })),
      ...intents.map((p) => ({ id: `${p.id} intent`, rect: p.rect })),
      ...chips.map((p) => ({ id: `${p.id} chip`, rect: chipBox(p.rect) })),
      ...l.foes.map((f) => ({ id: `${f.id} figure`, rect: f.box })),
      { id: "heat", rect: l.heat },
      { id: "drag", rect: l.drag },
    ];
    for (const p of shown) if (meet(room, p.rect)) out.push(`the caption's room meets ${p.id}`);
  }
  return out;
}

/** The least Daisy stands on her footplate, in design px, for the cow to be seen: the test's own number. */
const HERO_SEEN = 32;

describe("the train's layout", () => {
  it("holds every invariant at every size of the grid, 3 to 11 carriages and 0 to 3 foes of each place", () => {
    const seen: string[] = [];
    let n = 0;
    for (const c of cases([
      { name: "on the pictures", aspect: aspectOf },
      { name: "stretched wide", aspect: stretched(2) },
      { name: "stretched narrow", aspect: stretched(0.5) },
    ])) {
      n++;
      const f = faults(trainLayout(c.box, c.input, c.aspect), c.box);
      if (f.length > 0 && seen.length < 12) seen.push(`${c.name}: ${f.slice(0, 3).join("; ")}`);
    }
    expect(n).toBe(boxes.length * 3 * (FLATCARS_MOST - 2) * 2 * 4 * 4 * 4 * 2);
    expect(seen).toEqual([]);
  });

  it("is the same for the same box and input", () => {
    for (const { box } of boxes) {
      const input: LayoutInput = { flatcars: 6, cars: { "2": ART.car("coal_shovel") }, foes: [{ uid: 3, kind: "rustler", place: { at: "aboard", flatcar: 2 } }, { uid: 4, kind: "yard_bull", place: { at: "ahead" } }, { uid: 5, kind: "heeler", place: { at: "alongside" } }] };
      const a = trainLayout(box, input, aspectOf);
      const b = trainLayout(box, structuredClone(input), aspectOf);
      expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    }
  });

  it("keeps its largest size for a short train and shrinks every vehicle by one share for a long one", () => {
    // A box past the grid's (the packet's 2560 by 1440), where a short train stands at its largest.
    const big: DesignBox = { size: { w: 2560, h: 1440 }, scale: 1, offset: { x: 0, y: 0 }, fx: 1, fy: 1 };
    const short = trainLayout(big, { flatcars: 3, cars: {}, foes: [] }, aspectOf);
    expect(short.scale).toBeCloseTo(1, 6);
    expect(short.engine.height).toBeCloseTo(0.2 * big.size.h, 6);
    const long = trainLayout(big, { flatcars: 10, cars: {}, foes: [] }, aspectOf);
    expect(long.scale).toBeLessThan(1);
    // Every loaded car and the caboose one length, 0.42 of the engine and tender's, coupler to coupler; a bare flatcar
    // short, so the more of the train is bare the larger the rest is drawn.
    const some = trainLayout(big, { flatcars: 10, cars: { "2": ART.car("coal_shovel"), "3": ART.car("steam_hammer") }, foes: [] }, aspectOf);
    for (const c of [some.cars[1]!, some.cars[2]!, some.caboose]) expect(c.box.w).toBeCloseTo(0.42 * some.engine.box.w, 6);
    for (const c of [...long.cars, some.cars[0]!]) expect(c.box.w).toBeCloseTo(0.42 * BARE * (c === some.cars[0] ? some : long).engine.box.w, 6);
    expect(long.engine.box.w).toBeGreaterThan(some.engine.box.w);
    // A foe alongside never shrinks with the train.
    const withFoe = (flatcars: number) => trainLayout(big, { flatcars, cars: {}, foes: [{ uid: 1, kind: "heeler", place: { at: "alongside" } }] }, aspectOf).foes[0]!.height;
    expect(withFoe(10)).toBe(withFoe(3));
  });

  // The land runs out to the window's sides where the window is wider than the box (DesignBox.bleed), and the line with it.
  it("gives a long train the window's whole width, never past its sides, and leaves the hand where it was", () => {
    const { box } = boxes.find((b) => b.box.size.w === 1440)!;
    const wide: DesignBox = { ...box, bleed: { left: 113, right: 113 } };
    const input: LayoutInput = { flatcars: 10, cars: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [String(i + 1), ART.car("coal_shovel")])), foes: [{ uid: 1, kind: "yard_bull", place: { at: "ahead" } }] };
    const a = trainLayout(box, input, aspectOf);
    const b = trainLayout(wide, input, aspectOf);
    expect(b.engine.box.w / a.engine.box.w).toBeGreaterThan(1.15);
    expect(b.foes[0]!.box.x).toBeGreaterThanOrEqual(-113);
    expect(b.caboose.box.x + b.caboose.box.w).toBeLessThanOrEqual(1440 + 113);
    expect(b.hand).toEqual(a.hand);
    expect(b.bandTop).toBe(a.bandTop);
  });

  // Regression (played, 2026-12-21): the train grew as a card coupled on, the ground beside it moved 30 px, and the first
  // Heeler's number went out while he walked to his new place, just as the train began to run.
  it("moves no foe alongside, nor his plate, as cards couple on", () => {
    for (const { name, box } of boxes)
      for (const kinds of [["heeler", "heeler"], ["heeler", "heeler", "heeler"], ["heeler", "rustler"]])
        for (const flatcars of [3, 6]) {
          const at = (coupled: number) => trainLayout(box, { flatcars, cars: Object.fromEntries(Array.from({ length: coupled }, (_, i) => [String(i + 1), ART.car("coal_shovel")])), foes: kinds.map((kind, i) => ({ uid: i + 1, kind, place: { at: "alongside" } as FoePlace })) }, aspectOf).foes.map((f) => [f.feet, f.plate, f.intent]);
          for (let n = 1; n <= flatcars; n++) expect(at(n), `${name}, ${kinds.join(", ")}, ${n} of ${flatcars} coupled`).toEqual(at(0));
        }
  });

  it("stands the Devil's plate on the ground before his horse, off its legs", () => {
    const { box } = boxes.at(-1)!;
    const l = trainLayout(box, { flatcars: 3, cars: {}, foes: [{ uid: 1, kind: "devil", place: { at: "alongside" } }] }, aspectOf);
    const f = l.foes[0]!;
    // His idle drawing's own left edge in its picture (sizes.tsx).
    const s = SIZES["char.devil.idle"]!;
    expect(f.plate.x + f.plate.w).toBeLessThanOrEqual(f.box.x + (s.box[0] / s.w) * f.box.w);
  });

  // Regression (a player's look, 2026-12-22): with one Rustler aboard, his plate stood over the other's head, whose intent
  // went down across his legs.
  it("keeps what a foe alongside means to do off its body where a plate stands over its head", () => {
    const { box } = boxes.at(-1)!;
    for (let flatcar = 1; flatcar <= 4; flatcar++) {
      const l = trainLayout(box, { flatcars: 4, cars: {}, foes: [{ uid: 1, kind: "rustler", place: { at: "aboard", flatcar } }, { uid: 2, kind: "rustler", place: { at: "alongside" } }] }, aspectOf);
      const [up, on] = [l.foes[0]!, l.foes[1]!];
      const at = intentRect(on.intent);
      // Over its head, or beside it no lower than its shoulders.
      expect(at.y + at.h <= on.box.y + 1 || (at.y + at.h < on.box.y + on.box.h / 3 && at.x + at.w < on.box.x + on.box.w / 4), `aboard ${flatcar}`).toBe(true);
      expect(meet(intentRect(on.intent), up.plate), `aboard ${flatcar}`).toBe(false);
    }
  });

  it("stands a foe aboard on its own carriage's roof and a boarder past the train's carriages alongside", () => {
    const box = boxes[0]!.box;
    const l = trainLayout(box, { flatcars: 4, cars: {}, foes: [{ uid: 1, kind: "rustler", place: { at: "aboard", flatcar: 3 } }, { uid: 2, kind: "coyote", place: { at: "aboard", flatcar: 9 } }] }, aspectOf);
    const car = l.cars[2]!;
    expect(l.foes[0]!.feet.y).toBeCloseTo(car.box.y, 6);
    expect(l.foes[0]!.feet.x).toBeGreaterThan(car.box.x - 1);
    expect(l.foes[1]!.place).toEqual({ at: "alongside" });
  });

  // Early slice, verifier r3 finding 6: two Heelers alongside stood one plate's step apart and showed little more than
  // one dog. Each foe alongside stands clear of the one before by ALONG_SEEN of its width, or by as much as the ground
  // holds: from ALONG_FROM of the width, or Daisy's plate where that is nearer, to the right edge. Verifier r4 finding
  // 4: at 1024 by 768 the ground stopped at the engine's end and two Heelers overlapped by half; Daisy's plate stands
  // as far left as keeps it under her, so the ground reaches it.
  it("stands foes alongside apart, each as clear of the one before as the ground lets it", () => {
    for (const { name, box } of boxes)
      for (const kinds of [["heeler", "heeler"], ["heeler", "heeler", "heeler"], ["outrider", "committee_man"]]) {
        const foes = kinds.map((kind, i) => ({ uid: i + 1, kind, place: { at: "alongside" } as FoePlace }));
        const l = trainLayout(box, { flatcars: 3, cars: {}, foes }, aspectOf);
        const along = l.foes.filter((f) => f.place.at === "alongside").sort((a, b) => a.feet.x - b.feet.x);
        const W = box.size.w;
        expect(l.hero.feet.x, `${name}: Daisy's plate stands under her`).toBeGreaterThanOrEqual(l.hero.plate.x);
        expect(l.hero.feet.x, `${name}: Daisy's plate stands under her`).toBeLessThanOrEqual(l.hero.plate.x + l.hero.plate.w);
        const plate = Math.max(EDGE, l.hero.feet.x + HERO_HOLD - l.hero.plate.w);
        const ground = W - EDGE - Math.min(ALONG_FROM * W, plate + l.hero.plate.w + 8);
        const widest = Math.max(...along.map((f) => f.box.w));
        const room = (ground - widest) / (along.length - 1);
        for (let i = 1; i < along.length; i++) {
          const step = along[i]!.feet.x - along[i - 1]!.feet.x;
          expect(step, `${name} ${kinds.join(", ")}: foe ${i + 1}`).toBeGreaterThanOrEqual(Math.min(ALONG_SEEN * along[i]!.box.w, 0.8 * room) - 1);
        }
      }
  });
});

// T7 r1 p1, first-timer 2: at 1024 by 768 two Heelers stood with their heads over the flatcars' wheels, and a card
// dropped on a dog's head was laid on flatcar 1. T7 r2, looker-screen 1 and first-timer 2: the dogs' drop then reached
// up over the flatcars' deck, so a press or a drop on a drawn flatcar played the card at the Heeler.
describe("a foe alongside", () => {
  it("stands clear of the train, and every point of a drawn carriage takes a drop to that carriage, at every size", () => {
    const fights: readonly (readonly string[])[] = [["heeler", "heeler"], ["hangman", "hook_car"], ["heeler", "rustler"], ["yard_bull"]];
    for (const { name, box } of boxes)
      for (const kinds of fights) {
        const foes = kinds.map((kind, i) => ({ uid: i + 1, kind, place: { at: "alongside" } as FoePlace }));
        const l = trainLayout(box, { flatcars: 3, cars: {}, foes }, aspectOf);
        const drops = dropsOf(l);
        for (const f of l.foes) expect(f.box.y, `${name} ${kinds.join(", ")}: ${f.id}'s head`).toBeGreaterThan(l.rail + DROP_UNDER);
        for (const car of l.cars)
          for (let i = 1; i < 8; i++)
            for (let j = 1; j < 4; j++) {
              const x = car.box.x + (car.box.w * i) / 8;
              const y = car.box.y + (car.box.h * j) / 4;
              expect(dropUnder(drops, x, y), `${name} ${kinds.join(", ")}: ${car.id} at (${Math.round(x)}, ${Math.round(y)})`).toBe(DROP.flatcar(car.flatcar));
            }
      }
  });

  it("stands as low as its plate lets it, the foot of the chips under it where the hand's tickets begin", () => {
    for (const { name, box } of boxes) {
      const l = trainLayout(box, { flatcars: 3, cars: {}, foes: [{ uid: 1, kind: "heeler", place: { at: "alongside" } }] }, aspectOf);
      expect(l.foes[0]!.plate.y + l.foes[0]!.plate.h, name).toBeCloseTo(l.bandTop - RACK.up, 6);
    }
  });
});

// T7 r1 p1, looker-screen 5: at ten flatcars the caboose's Drag count covered most of the caboose.
describe("the caboose's Drag count", () => {
  it("stands over the caboose's roof, never on its side, at every size and length of train", () => {
    for (const { name, box } of boxes)
      for (let flatcars = 3; flatcars <= FLATCARS_MOST; flatcars++) {
        const l = trainLayout(box, { flatcars, cars: {}, foes: [] }, aspectOf);
        expect(l.drag.y + l.drag.h, `${name}, ${flatcars} carriages`).toBeLessThanOrEqual(l.caboose.box.y + 0.5);
      }
  });
});

// T7 r1 verifier finding 5: the Devil riding is the tallest figure of his fight, by the test's own numbers (story 13: a
// man's size on foot, as tall as the engine when he rides). The layout's own RIDER and isRider, read here, would hold
// any value: RIDER at 1, or isRider never true, passed.
describe("the Devil riding", () => {
  it("stands at least 1.3 times every other foe of his fight and at least as tall as the engine, at every size", () => {
    for (const { name, box } of boxes)
      for (const flatcars of [3, 6, FLATCARS_MOST]) {
        const foes = [
          { uid: 1, kind: "devil", place: { at: "alongside" } as FoePlace },
          { uid: 2, kind: "outrider", place: { at: "alongside" } as FoePlace },
          { uid: 3, kind: "coyote", place: { at: "aboard", flatcar: 1 } as FoePlace },
          { uid: 4, kind: "yard_bull", place: { at: "ahead" } as FoePlace },
        ];
        const l = trainLayout(box, { flatcars, cars: {}, foes }, aspectOf);
        const devil = l.foes.find((f) => f.uid === 1)!;
        for (const f of l.foes) if (f.uid !== 1) expect(devil.height, `${name}, ${flatcars} carriages: beside ${f.id}`).toBeGreaterThanOrEqual(1.3 * f.height);
        expect(devil.height, `${name}, ${flatcars} carriages: beside the engine`).toBeGreaterThanOrEqual(l.engine.height);
      }
  });
});

// T7 r1 verifier finding 1: the first fight of every run (one foe ahead, three flatcars) and a fight of two foes
// alongside say their opening line at every size of the grid.
describe("the line said as a fight opens", () => {
  it("has room in the open ground at every size, with a foe ahead or two alongside", () => {
    for (const { name, box } of boxes)
      for (const foes of [[{ uid: 1, kind: "yard_bull", place: { at: "ahead" } as FoePlace }], [1, 2].map((uid) => ({ uid, kind: "heeler", place: { at: "alongside" } as FoePlace }))]) {
        const l = trainLayout(box, { flatcars: 3, cars: {}, foes }, aspectOf);
        expect(captionRoom(l), `${name}, ${foes.length} foes`).not.toBeNull();
      }
  });
});

describe("a row of plates", () => {
  it("keeps every plate inside the row, none over another, in the order of their wishes", () => {
    const row = spread([{ centre: 10, w: 200 }, { centre: 30, w: 200 }, { centre: 990, w: 200 }, { centre: 500, w: 200 }], 16, 1008, 8);
    for (const r of row) expect(r.x).toBeGreaterThanOrEqual(16 - EPS);
    for (const r of row) expect(r.x + r.w).toBeLessThanOrEqual(1008 + EPS);
    const sorted = [...row].sort((a, b) => a.x - b.x);
    for (let i = 1; i < sorted.length; i++) expect(sorted[i]!.x).toBeGreaterThanOrEqual(sorted[i - 1]!.x + sorted[i - 1]!.w + 8 - EPS);
    expect(row[0]!.x).toBeLessThan(row[1]!.x);
  });
});

// ---- the struck figure (screen.figure-size) --------------------------------------------------------------------------

/**
 * A figure's drawn size in a pose as a share of its idle's: the stage draws every pose at its idle's scale
 * (packages/shell/src/stage/actors.ts `scaleOf`), and a pose it has no picture of as its idle. One doubled up by a blow
 * (the Cow Tipper, a Gandy Dancer) is as large as it was, and only lower: its size is its height, or the side of the square
 * it fills where that is more.
 */
function poseShare(artKey: string, pose: string): number {
  const id = paintedId(artKey);
  const idle = id === null ? undefined : SIZES[`char.${id}.idle`];
  const own = id === null ? undefined : SIZES[`char.${id}.${pose}`];
  return idle === undefined || own === undefined ? 1 : Math.max((own.box[3] - own.box[1]) / (idle.box[3] - idle.box[1]), Math.sqrt(filled(own) / filled(idle)));
}

const filled = ({ box: [x0, y0, x1, y1] }: { readonly box: readonly [number, number, number, number] }): number => (x1 - x0) * (y1 - y0);

const LEVELS: readonly MotionLevel[] = ["off", "light", "lively"];

/**
 * The least the tallest figure stands while a blow lands on every foe at once (a blow at one foe leaves the others
 * standing at rest), as a share of the box's height: the shell's own director plays the hits, and each figure is read as
 * the walker reads the stage's probe (actors.ts `box`: its pose's alpha height at its idle's scale, times its squash),
 * where it is half opaque or more.
 */
function leastTallest(box: DesignBox, input: LayoutInput, level: MotionLevel): { readonly share: number; readonly who: string } {
  const l = trainLayout(box, input, aspectOf);
  const figures = figuresOf(l, input.foes);
  const d = new Director({ poses: stage.poses, looks: stage.looks, pictured: (a, p) => art.figure(a, p) !== null });
  d.reduced = level === "off";
  d.level = level === "lively" ? "lively" : "light";
  d.place({ rect: l.stage, backdrop: "bg/low_country/line", figures, acting: null, bandTop: l.bandTop }, 0);
  const T = 1000;
  const DUR = 600;
  for (const f of l.foes) d.beat({ beat: "hit", who: f.id, amount: 6, blocked: false, by: "medium" }, T, DUR);
  let least = { share: Infinity, who: "" };
  for (let t = T; t <= T + DUR; t += 10) {
    let top = { h: 0, who: "" };
    for (const f of figures) {
      const s = d.sampleOf(d.rigs.get(f.id)!, t, { now: t, reduced: level === "off", idles: false, level, scale: box.size.w / 1440 });
      const h = s.alpha >= 0.5 ? f.height * poseShare(f.art, s.pose) * s.sy : 0;
      if (h > top.h) top = { h, who: `${f.id} (${f.art}, ${s.pose}) at ${t - T} ms` };
    }
    if (top.h / box.size.h < least.share) least = { share: top.h / box.size.h, who: top.who };
  }
  return least;
}

/** Every case of the pack as its first wave stands (each foe where its trouble comes from), and every foe kind alone in each place. */
function struckInputs(): readonly { readonly name: string; readonly input: LayoutInput }[] {
  const cars = { "1": ART.car("steam_hammer"), "2": ART.car("salvage_crew"), "3": ART.car("coal_shovel") };
  const place = (kind: string): FoePlace => (troubleOf(kind) === "ahead" ? { at: "ahead" } : { at: "alongside" });
  const cases = Object.values(game.content.cases).map((c) => ({
    name: `case ${c.id}`,
    input: { flatcars: 3, cars, foes: c.enemies.map((e, i) => ({ uid: i + 1, kind: String(e.enemy), place: place(String(e.enemy)) })) },
  }));
  const places: readonly FoePlace[] = [{ at: "ahead" }, { at: "alongside" }, { at: "aboard", flatcar: 2 }];
  // The house the Company Town throws stands nowhere but before the train.
  const alone = Object.keys(game.content.enemies).flatMap((kind) => places.filter((p) => kind !== "company_house" || p.at === "ahead").map((p) => ({ name: `${kind} ${p.at}`, input: { flatcars: 3, cars, foes: [{ uid: 1, kind, place: p }] } })));
  return [...cases, ...alone];
}

/** The least the tallest figure stands while a blow lands, as a share of the height. */
const STRUCK_LEAST = 0.18;
describe("the struck figure", () => {
  // The tallest figure of a fight page stands at least this share of it, the frames where the blow lands included.
  // Regression (T7 r1): the shell's hit squash (6%) and hit pictures of 91% of their idles left it at 18.2%. Its line was
  // 20.8% until the feet and the chips under the plates were given their room (the frame as drawn, 2026-12-23).
  for (const { name, box } of boxes)
    it(`stands the tallest at least ${Math.round(STRUCK_LEAST * 1000) / 10}% of the height while a blow lands, every case and every foe in each place, at each motion level, at ${name}`, () => {
      const under: string[] = [];
      for (const c of struckInputs())
        for (const level of LEVELS) {
          const t = leastTallest(box, c.input, level);
          if (t.share < STRUCK_LEAST) under.push(`${c.name} at ${level}: ${t.who} stands ${Math.round(t.share * 1000) / 10}%`);
        }
      expect(under).toEqual([]);
    });
});

// T7 r2 looker-screen 2: a Cinder coupled on (a card with no car painted) stood its crate up into its chip's place, two
// copies of its picture a few pixels apart.
describe("a card's crate on a bare carriage", () => {
  it("stands under its chip, the chip and its number clear of it, at every size and length of train", () => {
    for (const { name, box } of boxes)
      for (const flatcars of [3, 5, FLATCARS_MOST]) {
        const cars: Record<string, string> = Object.fromEntries(Array.from({ length: flatcars }, (_, i) => [String(i + 1), ART.empty]));
        const laden = Array.from({ length: flatcars }, (_, i) => i + 1);
        const l = trainLayout(box, { flatcars, cars, foes: [], laden }, aspectOf);
        for (const c of l.cars) {
          const crate = crateRect(c.box);
          const chip = chipBox(c.chip);
          const clear = chip.y + chip.h <= crate.y + 0.5 || c.chip.y <= l.bar.h + 2 + 0.5;
          expect(clear, `${name}, ${flatcars} carriages: ${c.id}'s chip ends at ${chip.y + chip.h}, its crate starts at ${crate.y}`).toBe(true);
        }
      }
  });
});

// A look at films, 2026-12-24: the bowl of Handful of Coal tipped at work, and its fire was behind its own card.
describe("the card over a carriage at work", () => {
  it("goes up clear of a picture taller than the one at rest, at every size and length of train, and stays where it is over one no taller", () => {
    const rises = Object.fromEntries(KINDS_AT_WORK.map((k) => [k, risesAtWork(k)]));
    expect(rises["handful_of_coal"]).toBeGreaterThan(0.3);
    expect(rises["rivet_gun"]).toBe(0);
    for (const { name, box } of boxes)
      for (const flatcars of [3, 6, FLATCARS_MOST])
        for (const [kind, rise] of Object.entries(rises)) {
          const l = trainLayout(box, { flatcars, cars: { "1": ART.car(kind) }, foes: [] }, aspectOf), c = l.cars[0]!;
          const up = chipClears(c.chip, c.box, rise, l.bar.h);
          const foot = c.chip.y - up + c.chip.h;
          expect(foot <= c.box.y - rise * c.box.h || c.chip.y - up <= l.bar.h + 2 + EPS, `${name}, ${flatcars} carriages, ${kind}: ${foot}`).toBe(true);
          expect(up === 0, `${name}, ${flatcars} carriages, ${kind}`).toBe(rise === 0 || c.chip.y <= l.bar.h + 2 + EPS);
        }
  });
});

// T7 r2 looker-screen 8, first-timer 3: when a Heeler fell the Rustler moved about 300 px in one step, when the Hook Car
// fell the Hangman's plate jumped 148 px, and when the Yard Bull (ahead) fell the whole train moved left.
describe("a carriage burning up", () => {
  it("leaves every other carriage, its card over it and the engine where they were, until the step has played", () => {
    for (const { box } of boxes) {
      const cars = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [String(i + 1), ART.car("headbutt")]));
      const foes = [{ uid: 1, kind: "yard_bull", place: { at: "alongside" } as const }];
      const before = trainLayout(box, { flatcars: 8, cars, foes }, aspectOf);
      const during = trainLayout(box, { flatcars: 8, cars: { ...cars, "1": ART.empty, "2": ART.empty }, foes, held: [1, 2] }, aspectOf);
      expect(during.engine.box).toEqual(before.engine.box);
      expect(during.cars.slice(2)).toEqual(before.cars.slice(2));
      expect(during.cars.map((c) => [c.box.x, c.box.w])).toEqual(before.cars.map((c) => [c.box.x, c.box.w]));
      expect(during.foes).toEqual(before.foes);
    }
  });
});

describe("a foe felled this fight", () => {
  it("keeps its place, so the train and every foe still standing stay where they stood, and draws nothing of it", () => {
    const fights: readonly (readonly { readonly kind: string; readonly at: FoePlace["at"] }[])[] = [
      [{ kind: "heeler", at: "alongside" }, { kind: "rustler", at: "alongside" }],
      [{ kind: "hangman", at: "alongside" }, { kind: "hook_car", at: "alongside" }],
      [{ kind: "yard_bull", at: "ahead" }, { kind: "heeler", at: "alongside" }],
    ];
    for (const { name, box } of boxes)
      for (const kinds of fights) {
        const foes = kinds.map((k, i) => ({ uid: i + 1, kind: k.kind, place: { at: k.at } as FoePlace }));
        const before = trainLayout(box, { flatcars: 3, cars: {}, foes }, aspectOf);
        const after = trainLayout(box, { flatcars: 3, cars: {}, foes: foes.map((f) => (f.uid === 1 ? { ...f, gone: true as const } : f)) }, aspectOf);
        const at = `${name} ${kinds.map((k) => k.kind).join(", ")}`;
        expect(after.foes.map((f) => f.uid), at).toEqual([2]);
        const was = before.foes.find((f) => f.uid === 2)!;
        const is = after.foes[0]!;
        expect([is.feet, is.plate, is.intent], at).toEqual([was.feet, was.plate, was.intent]);
        expect(after.engine.box, at).toEqual(before.engine.box);
        expect(after.hero.plate, at).toEqual(before.hero.plate);
      }
  });

  it("is kept from the step that fells it to the fight's end, unless it may have stood aboard", async () => {
    const { fallenBy } = await import("../slice.tsx");
    const enc = (enemies: readonly { uid: number; enemy: string }[], id = "a1_rustlers") => ({ inner: { screen: { view: "encounter", case: { id }, enemies } } }) as unknown as Parameters<typeof fallenBy>[0];
    const both = enc([{ uid: 1, enemy: "heeler" }, { uid: 2, enemy: "rustler" }]);
    const felled = (uid: number) => [{ e: "defeated", enemy: uid, how: "killed" }] as never;
    expect(fallenBy(both, both, felled(1), [])).toEqual([{ uid: 1, kind: "heeler" }]);
    // A foe that boards may have stood on a car when it fell: its place is not kept.
    expect(fallenBy(both, both, felled(2), [])).toEqual([]);
    expect(fallenBy(both, both, [] as never, [{ uid: 1, kind: "heeler" }])).toEqual([{ uid: 1, kind: "heeler" }]);
    expect(fallenBy(both, enc([], "a1_heelers"), [] as never, [{ uid: 1, kind: "heeler" }])).toEqual([]);
    // Through the step that wins it, and not past it.
    const reward = { inner: { screen: { view: "reward" } } } as never;
    expect(fallenBy(both, reward, [] as never, [{ uid: 1, kind: "heeler" }])).toEqual([{ uid: 1, kind: "heeler" }]);
    expect(fallenBy(reward, reward, [] as never, [{ uid: 1, kind: "heeler" }])).toEqual([]);
    // Regression (2026-12-22): of two foes that burned in one END TURN, the second ran to the first one's place as it fell.
    const heelers = enc([{ uid: 1, enemy: "heeler" }, { uid: 2, enemy: "heeler" }]);
    expect(fallenBy(heelers, reward, [{ e: "defeated", enemy: 1, how: "killed" }, { e: "defeated", enemy: 2, how: "killed" }] as never, []).map((f) => f.uid)).toEqual([1, 2]);
  });

  // Regression (played, 2026-12-21): the Company Town's felled models each kept a place for the rest of the fight, and by the
  // sixth the one standing was three plates from its own, Daisy's pushed under the carriages.
  it("gives its place to the next that comes on in its line", async () => {
    const { fallenBy } = await import("../slice.tsx");
    const enc = { inner: { screen: { view: "encounter", case: { id: "a2_town" }, enemies: [1, 2, 3, 4].map((uid) => ({ uid, enemy: uid === 1 ? "company_town" : "town_model" })) } } } as unknown as Parameters<typeof fallenBy>[0];
    const fell = (uid: number) => ({ e: "defeated", enemy: uid, how: "killed" });
    const comes = (uid: number) => ({ e: "arrived", enemy: uid, def: "town_model", hp: 20 });
    const one = fallenBy(enc, enc, [fell(2)] as never, []);
    const two = fallenBy(enc, enc, [comes(3), fell(3), comes(4)] as never, one);
    expect(two).toEqual([{ uid: 2, kind: "town_model", by: 3 }, { uid: 3, kind: "town_model", by: 4 }]);
    // Its own plate stands under it, and Daisy's under her engine, as with the first.
    const obs = { inner: { run: { deck: [] }, screen: { view: "encounter", case: { id: "a2_town" }, enemies: [{ uid: 1, enemy: "company_town" }, { uid: 4, enemy: "town_model" }] } }, fight: { train: { flatcars: [{}, {}, {}] } } };
    const view = { cars: {}, boarders: {}, inner: { encounter: { turn: 3, enemies: [{ uid: 1 }, { uid: 4 }] } } };
    const { box } = boxes.at(-1)!;
    const input = layoutInputOf({ obs, shown: null, view, fallen: two } as never)!;
    expect(input.foes.map((f) => [f.uid, f.gone ?? false])).toEqual([[1, false], [4, false]]);
    const l = trainLayout(box, input, aspectOf);
    const model = l.foes.find((f) => f.uid === 4)!;
    expect(Math.abs(model.plate.x + model.plate.w / 2 - model.feet.x)).toBeLessThan(40);
  });

  // Regression (2026-12-25): of a pack in which one after another falls in one step, each in the place of the one before it,
  // those yet to come had a place each beside the three on the board, and the pack stood closer together until they came.
  it("is one place, however many fall in it in a step", async () => {
    const { fallenBy } = await import("../slice.tsx");
    const pack = (...uids: readonly number[]) => uids.map((uid) => ({ uid, enemy: "hound" }));
    const obs = (...uids: readonly number[]) => ({ inner: { run: { deck: [] }, screen: { view: "encounter", case: { id: "a3_hounds" }, enemies: pack(...uids) } }, fight: { train: { flatcars: [{}, {}, {}] } } });
    const fell = (uid: number) => ({ e: "defeated", enemy: uid, how: "killed" });
    const comes = (uid: number) => ({ e: "arrived", enemy: uid, def: "hound", hp: 60 });
    const fallen = fallenBy(obs(1, 2, 3) as never, obs(5, 2, 3) as never, [fell(1), comes(4), fell(4), comes(5)] as never, [], pack(4) as never);
    const places = (...uids: readonly number[]) => layoutInputOf({ obs: obs(5, 2, 3), shown: null, view: { cars: {}, boarders: {}, inner: { encounter: { turn: 1, enemies: pack(...uids) } } }, fallen } as never)!.foes.length;
    // As the step plays: the three, two while the next is on its way, and three again.
    expect([[1, 2, 3], [2, 3], [4, 2, 3], [2, 3], [5, 2, 3]].map((up) => places(...up))).toEqual([3, 3, 3, 3, 3]);
  });
});

// Regression (a player's look, 2026-12-22): the Town's second model came on from the left through the first, and stood with
// its back to Daisy.
describe("the Town's models on the line ahead", () => {
  it("leave the house the Town throws the place of the one that makes room for it", async () => {
    const { fallenBy } = await import("../slice.tsx");
    const foes = [{ uid: 1, enemy: "company_town" }, { uid: 2, enemy: "town_model" }, { uid: 3, enemy: "town_model" }];
    const enc = { inner: { screen: { view: "encounter", case: { id: "a2_town" }, enemies: foes } } } as unknown as Parameters<typeof fallenBy>[0];
    const thrown = [{ e: "arrived", enemy: 4, def: "company_house", hp: 44 }, { e: "mech", by: "train", ev: "makeWay", n: 0, about: { foe: 2 } }, { e: "defeated", enemy: 2, how: "fled" }];
    expect(fallenBy(enc, enc, thrown as never, [])).toEqual([{ uid: 2, kind: "town_model", by: 4 }]);
  });

  it("stay where they stand as the house comes down, which lies under the cowcatcher unless one of them is there", () => {
    const town = { uid: 1, kind: "company_town", place: { at: "alongside" } as FoePlace };
    const on = (uid: number, kind = "town_model", gone = false) => ({ uid, kind, place: { at: "ahead" } as FoePlace, ...(gone ? { gone: true as const } : {}) });
    const house = on(9, "company_house");
    for (const { name, box } of boxes) {
      const at = (...foes: Parameters<typeof trainLayout>[1]["foes"]) => {
        const l = trainLayout(box, { flatcars: 3, cars: {}, foes: [town, ...foes] }, aspectOf);
        return { cab: l.engine.feet.x, x: (uid: number) => l.foes.find((f) => f.uid === uid)!.feet.x };
      };
      const alone = at(house);
      expect(alone.x(9), `${name}: alone`).toBeLessThan(alone.cab);
      const one = at(on(2), house);
      expect(one.x(9), `${name}: before the first model`).toBeLessThan(one.x(2));
      expect(Math.abs(one.x(2) - at(on(2)).x(2)), `${name}: the first model stays`).toBeLessThan(1);
      // The first has fallen, and the second stands in the place at the left.
      const second = at(house, on(3));
      expect(second.x(9), `${name}: behind the second model`).toBeGreaterThan(second.x(3));
      expect(Math.abs(second.x(3) - at(on(2, "town_model", true), on(3)).x(3)), `${name}: the second model stays`).toBeLessThan(1);
    }
  });

  it("stand the first built furthest in, the next to its left, each facing Daisy", async () => {
    const { facesOf } = await import("../scene.tsx");
    const town = { uid: 1, kind: "company_town", place: { at: "alongside" } as FoePlace };
    const model = (uid: number) => ({ uid, kind: "town_model", place: { at: "ahead" } as FoePlace });
    for (const { name, box } of boxes) {
      const spot = (foes: Parameters<typeof trainLayout>[1]["foes"], uid: number) => trainLayout(box, { flatcars: 3, cars: {}, foes }, aspectOf).foes.find((f) => f.uid === uid)!;
      const alone = spot([town, model(2)], 2).feet.x;
      expect(spot([town, model(2), model(3)], 2).feet.x, `${name}: the first keeps its place`).toBeCloseTo(alone, 1);
      expect(spot([town, model(2), model(3)], 3).feet.x, `${name}: the second comes up on its left`).toBeLessThan(alone);
    }
    // Daisy's plate hangs between the two, over neither one's arms, in a window tall enough for them to stand over a foe's own height.
    for (const kinds of [["town_model", "town_model"], ["slag_ladle", "slag_ladle"]])
      for (const [w, h] of [[1728, 934], [1440, 900], [1920, 1080]] as const) {
        const l = trainLayout({ size: { w, h } } as Parameters<typeof trainLayout>[0], { flatcars: 4, cars: {}, foes: kinds.map((kind, i) => ({ uid: i + 1, kind, place: { at: "ahead" } })) }, aspectOf);
        for (const f of l.foes) expect(f.box.y, `${w}x${h} ${f.art}`).toBeGreaterThanOrEqual(l.hero.plate.y + l.hero.plate.h - 1);
      }
    expect(facesOf({ place: { at: "ahead" }, feet: { x: 100, y: 0 } }, 300)).toBe("right");
    expect(facesOf({ place: { at: "ahead" }, feet: { x: 500, y: 0 } }, 300)).toBe("left");
    expect(facesOf({ place: { at: "alongside" }, feet: { x: 100, y: 0 } }, 300)).toBe("left");
  });
});

// T7 r2 looker-screen 3: every foe alongside wore its intent across its face or chest, at every size.
describe("a foe alongside's intent", () => {
  it("never stands on the top half of its own figure, at every size", () => {
    const fights: readonly (readonly string[])[] = [["heeler", "heeler"], ["hangman", "hook_car"], ["brand_inspector"], ["heeler", "rustler"]];
    for (const { name, box } of boxes)
      for (const kinds of fights) {
        const foes = kinds.map((kind, i) => ({ uid: i + 1, kind, place: { at: "alongside" } as FoePlace }));
        const l = trainLayout(box, { flatcars: 3, cars: {}, foes }, aspectOf);
        for (const f of l.foes) {
          const intent = intentRect(f.intent);
          const upper = { x: f.box.x, y: f.box.y, w: f.box.w, h: f.box.h / 2 };
          const meets = intent.x < upper.x + upper.w && upper.x < intent.x + intent.w && intent.y < upper.y + upper.h && upper.y < intent.y + intent.h;
          expect(meets, `${name} ${kinds.join(", ")}: ${f.id}'s intent ${JSON.stringify(intent)} on its figure's top half ${JSON.stringify(upper)}`).toBe(false);
        }
      }
  });
});
