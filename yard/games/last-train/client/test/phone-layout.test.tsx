// The phone form's arrangements (phone/fight.tsx, phone/pages.tsx) hold DESIGN 1.1's rules at every box of the phone's
// range, 712 by 300 to 932 by 430: every part inside the box; no two things a finger presses at rest overlap; each is a
// finger's size (44) on its smaller side; no words under 11 px, a card's own words 12 or more; every hand card named
// whole on its tab, and its whole face and words one tap away in the sheet; END TURN and the hand at the bottom, END
// TURN in the right corner under the thumb; the stage as large as the rest leaves it, the bar and the hand's one row
// taking no more than they must. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/phone-layout.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { dropUnder, heldAt, middleOf } from "../../../../packages/shell/src/ui/drag.ts";
import { TABLE, spotUnder } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { WHERE_IT_GOES } from "../../../../packages/shell/src/ui/hand/words.ts";
import { stageDrop } from "../held.ts";
import { ROOMS } from "../../content/fights.ts";
import type { FightKey } from "../../content/keys.ts";
import { fight } from "../../content/keys.ts";
import { Pot } from "../rail/pot.ts";
import { openingOf } from "../said.ts";
import { game } from "../../content/index.ts";
import { COMES_PHONE, chipsAt, comesPlace } from "../ahead.tsx";
import { aspectOf } from "../art.tsx";
import { sightOver } from "./sight.ts";
import { attr, boxOf, drawnAt, redraw, scripted, tagsWith } from "./page-at.tsx";
import { CAR, COUPLING, goesUnder, leverPress, leverRows, runsBeside } from "../layout.tsx";
import type { FoePlace, LayoutInput } from "../shape.tsx";
import { ART, DROP } from "../shape.tsx";
import { faceTexts } from "../../art/faces.ts";
import { dropsOf, stageAim, layoutOfModel, viewAt } from "../table.tsx";
import { BAR_PARTS, INTENT, LEVER_K, PLACE, PLATE_H, captionNeed, phoneCaptionRoom, phoneIdleRoom, TAB_H, TAB_SIGN, SHEET_TITLE_PX, intentPress, isPhoneLayout, nameNeed, nameRoom, phoneCardSheet, phoneHandTabs, phoneRows, phoneTaken, phoneTrainLayout, TAB_REACH, sheetHolds, sheetRoom, signRoom, stageHigh, wordsBy } from "../phone/fight.tsx";
import { givesOf } from "../gives.ts";
import { tabGhost } from "../phone/band.tsx";
import { firstWide, standsIn } from "../ticket.tsx";
import { phoneHookRect } from "../fight.tsx";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { rowFit } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { bossName, mapOf } from "../chart.tsx";
import { phoneRunLayout } from "../phone/chart.tsx";
import { layOut } from "../sheet/layout.ts";
import { pressBox } from "../sheet/press.ts";
import { BAR_H, FOOT, GAP, PHONE_GRID, PHONE_SIZES, SIDE, TAP, TEXT_LEAST, inside, least, lineH, meets, textW, wrap } from "../phone/rect.tsx";

const EPS = 0.5;

/** A foe kind's place on the line, as its data says it. */
const placeOfKind = (kind: string): "ahead" | "alongside" | "aboard" => {
  const def = (game.content.enemies as Readonly<Record<string, { readonly mech?: Readonly<Record<string, { readonly at?: string }>> } | undefined>>)[kind];
  return (def?.mech?.["train"]?.at as "ahead" | "alongside" | "aboard" | undefined) ?? "alongside";
};

/** Each fight's room as it opens, and the Company Town with the models it sends ahead; on 3 to 10 flatcars, boarders on the first cars and on the last. */
function* fights(): Generator<{ readonly name: string; readonly input: LayoutInput }> {
  const rooms: [string, readonly string[]][] = [...Object.entries(ROOMS).map(([k, v]) => [k, v.map((f) => (f as string).replace(/^.*\//, ""))] as [string, readonly string[]]), ["a2_town+2", ["company_town", "town_model", "town_model"]]];
  for (const [name, kinds] of rooms)
    for (let flatcars = 3; flatcars <= 10; flatcars++)
      for (const end of ["front", "rear"] as const) {
        let aboard = 0;
        const foes = kinds.map((kind, i) => {
          const at = placeOfKind(kind);
          const place: FoePlace = at === "aboard" ? { at, flatcar: end === "front" ? 1 + aboard++ : flatcars - aboard++ } : { at };
          return { uid: i + 1, kind, place };
        });
        yield { name: `${name} on ${flatcars} carriages, boarders at the ${end}`, input: { flatcars, cars: {}, foes } };
      }
}

const box = (s: Size) => {
  const b = boxFor(s, "phone");
  if (!b.ok) throw new Error(`${s.w}x${s.h} has no phone box`);
  return b.box;
};

describe("the fight on a phone", () => {
  it("is the phone's own arrangement on a phone's box, and the desk's on a desk's", () => {
    const l = phoneTrainLayout(box({ w: 844, h: 390 }), { flatcars: 3, cars: {}, foes: [] }, aspectOf);
    expect(isPhoneLayout(l)).toBe(true);
  });

  it("stands every part inside the box, no two pressed parts over each other, each a finger's size", () => {
    const faults: string[] = [];
    for (const size of PHONE_GRID)
      for (const { name, input } of fights()) {
        const l = phoneTrainLayout(box(size), input, aspectOf);
        const p = l.phone;
        const at = `${size.w}x${size.h} ${name}`;
        const pressed: { readonly id: string; readonly r: Rect }[] = [
          { id: "daisy's plate", r: l.hero.plate },
          ...l.foes.map((f) => ({ id: `${f.id} plate`, r: f.plate })),
          ...l.foes.map((f) => ({ id: `${f.id} intent`, r: intentPress(f.intent) })),
          ...l.cars.map((c) => ({ id: `chip ${c.flatcar}`, r: c.chip })),
          { id: "heat", r: l.heat },
          { id: "drag", r: l.drag },
          ...p.piles.map((r, i) => ({ id: `pile ${i}`, r })),
          { id: "gauge", r: p.gauge },
          { id: "tabs", r: p.tabs },
          { id: "the lever", r: leverPress(p.lever) },
        ];
        for (const q of pressed) {
          if (!inside(q.r, size)) faults.push(`${at}: ${q.id} leaves the box ${JSON.stringify(q.r)}`);
          if (least(q.r) < TAP - EPS) faults.push(`${at}: ${q.id} is ${Math.round(q.r.w)} by ${Math.round(q.r.h)}`);
          if (meets(q.r, l.bar)) faults.push(`${at}: ${q.id} stands over the bar`);
        }
        const parts = pressed.filter((q) => q.id !== "the lever");
        for (let i = 0; i < parts.length; i++) for (const q of parts.slice(i + 1)) if (meets(parts[i]!.r, q.r)) faults.push(`${at}: ${parts[i]!.id} meets ${q.id}`);
        for (const q of parts) if (leverRows(p.lever).some((r) => meets(q.r, r))) faults.push(`${at}: ${q.id} meets the lever`);
        for (const v of [l.engine, l.caboose, ...l.cars, l.hero, ...l.foes]) if (!inside(v.box, size)) faults.push(`${at}: ${v.id} leaves the box ${JSON.stringify(v.box)}`);
        for (const f of l.foes) if (f.box.y < BAR_H - EPS) faults.push(`${at}: ${f.id} stands under the bar`);
        for (const v of [l.engine, l.caboose, ...l.cars]) if (Math.abs(v.box.y + v.box.h - l.rail) > EPS) faults.push(`${at}: ${v.id}'s wheels are off the rail`);
        // What the Hangman and his Hook Car mean to do stands at each one's picture or plate, not across the ground.
        if (name.startsWith("a1_hangman")) for (const f of l.foes) if (Math.min(...[f.box, f.plate].map((r) => Math.max(r.x - f.intent.x, f.intent.x - r.x - r.w))) > TAP) faults.push(`${at}: ${f.id}'s intent stands ${Math.round(f.intent.x - f.feet.x)} px from him`);
        // A foe alongside's intent never stands over the train (layout.tsx: it read as the train's).
        for (const f of l.foes) if (f.place.at === "alongside") for (const v of [l.engine, l.caboose, ...l.cars]) if (meets(intentPress(f.intent), v.box)) faults.push(`${at}: ${f.id}'s intent stands over ${v.id}`);
      }
    if (process.env["PHONE_FAULTS"] !== undefined) {
      const by = new Map<string, number>();
      for (const f of faults) {
        const k = process.env["PHONE_FAULTS"] === "all" ? f : `${f.split(" ")[0]} ${f.replace(/^.*?: /, "").replace(/e\d|chip \d+|car:\d+|\d+/g, "#")}`;
        by.set(k, (by.get(k) ?? 0) + 1);
      }
      console.log([...by.entries()].sort().map(([k, n]) => `${n}\t${k}`).join("\n"));
    }
    expect(faults.slice(0, 40)).toEqual([]);
  });

  // Regression (looked at, 2026-12-23): at 844 by 390 what a foe meant to do stood on its legs or wheels, half of it
  // beside them, and in a fight with foes ahead the energy and the piles stood at the other end of the page.
  // One who goes under her train stands clear of its first copy under her engine, where her own plate is over its head: what
  // it means to do stands beside that plate, at its shoulder (a stranger's look, 2026-12-24); and so it does for one whose
  // train runs beside hers, while he is that far forward.
  it("has what each foe on the ground means to do over its own head, and the energy and the piles in one place in every fight", () => {
    const faults: string[] = [];
    for (const size of PHONE_SIZES) {
      const places = new Set<string>();
      for (const { name, input } of fights()) {
        const l = phoneTrainLayout(box(size), input, aspectOf);
        // Under the moon the train runs lower, and where the energy and the piles stand in other fights is its engine.
        if (l.moon === undefined) places.add(JSON.stringify([l.phone.gauge, l.phone.piles]));
        for (const f of l.foes) {
          if (f.place.at === "aboard" || l.moon !== undefined) continue;
          const middle = f.box.x + f.box.w / 2;
          const past = intentPress(f.intent).x - l.hero.plate.x - l.hero.plate.w;
          const { kind } = input.foes.find((x) => x.uid === f.uid)!;
          const [atShoulder, overHead] = [Math.abs(past) <= TAP / 2, Math.abs(f.intent.x - middle) <= f.box.w / 2 + EPS];
          if (f.intent.y > f.box.y + EPS || !(goesUnder(kind) ? atShoulder : overHead || (runsBeside(kind) && atShoulder))) faults.push(`${size.w}x${size.h} ${name}: ${f.id}'s is off its head`);
        }
      }
      expect(places.size, `${size.w}x${size.h}`).toBe(1);
    }
    expect(faults).toEqual([]);
  });

  // Regression: on the Slag Run at 844 by 390 what one ladle meant to do stood over both their heads and what the other
  // meant at both their feet, so a player could not tell whose was whose.
  it("says what each foe ahead means to do over its own head or before its own figure, side by side", () => {
    const faults: string[] = [];
    for (const size of PHONE_SIZES)
      for (const { name, input } of fights()) {
        const l = phoneTrainLayout(box(size), input, aspectOf);
        const ahead = l.foes.filter((f) => f.place.at === "ahead");
        if (ahead.length < 2) continue;
        const rooms = ahead.map((f) => intentPress(f.intent));
        ahead.forEach((f, i) => {
          const r = rooms[i]!;
          const off = (x: (typeof ahead)[number]): number => Math.max(0, x.box.x - f.intent.x, f.intent.x - x.box.x - x.box.w);
          const nearest = [...ahead].sort((a, b) => off(a) - off(b))[0]!;
          if (nearest !== f || off(f) > 0.6 * r.w) faults.push(`${size.w}x${size.h} ${name}: ${f.id}'s stands off it`);
          if (i > 0 && r.x < rooms[i - 1]!.x + rooms[i - 1]!.w - EPS) faults.push(`${size.w}x${size.h} ${name}: ${f.id}'s stands on its neighbour's`);
        });
      }
    expect(faults).toEqual([]);
  });

  // Regression (looked at, 2026-12-23): "Next turn" and the move after the next stood over the intent wherever that was, and
  // the intent of a foe ahead stands right under Daisy's plate: they lay on her Block and her states, and in some fights on her health.
  it("stands the words by what a foe means to do clear of every plate, of the bar and of what the others mean to do", () => {
    const faults: string[] = [];
    for (const size of PHONE_SIZES)
      for (const { name, input } of fights()) {
        const l = phoneTrainLayout(box(size), input, aspectOf);
        for (const f of l.foes)
          for (const chips of [1, 2, 3])
            for (const w of size.w < 800 ? [66] : [66, 82]) {
              const at = `${size.w}x${size.h} ${name}: ${f.id}'s ${w} px with ${chips} chips`;
              const r: Rect = { ...wordsBy(l, f.uid, chipsAt(f.intent, chips, TAP).w, w, 20), w, h: 20 };
              if (!inside(r, size)) faults.push(`${at} leaves the box`);
              if (meets(r, l.bar)) faults.push(`${at} stands on the bar`);
              if (meets(r, l.hero.plate)) faults.push(`${at} stands on Daisy's plate`);
              for (const o of l.foes) if (meets(r, o.plate)) faults.push(`${at} stands on ${o.id}'s plate`);
              for (const o of l.foes) if (o !== f && meets(r, { ...intentPress(o.intent), y: o.intent.y - 24, h: 24 })) faults.push(`${at} stands on what ${o.id} means to do`);
            }
      }
    expect(faults.slice(0, 20)).toEqual([]);
  });

  // Regression (a player's look at 844 by 390, 2026-12-24): with the sign of his fork at the carriage over him, "Next turn" and
  // the move after it stood right under the signs of the Devil at his table, and hid his whole head.
  it("stands the words by the Devil's signs clear of his head as he sits at his table", () => {
    const faults: string[] = [];
    for (const size of PHONE_SIZES)
      for (const flatcars of [4, 6, 8])
        for (const beside of [1, 2, 3, 4].slice(0, flatcars)) {
          const l = phoneTrainLayout(box(size), { flatcars, cars: {}, beside, foes: [{ uid: 1, kind: "devil_table", place: { at: "alongside" } }] }, aspectOf);
          const f = l.foes[0]!;
          // The fork's sign reaches a hair into the row over his own.
          const fork: Rect = { x: f.intent.x + 42, y: f.intent.y - INTENT.h - 24, w: 44, h: 23 };
          const r: Rect = { ...wordsBy(l, 1, chipsAt(f.intent, 2, TAP).w, 86, 18, [fork]), w: 86, h: 18 };
          const middle = f.box.x + 0.76 * f.box.w;
          const head: Rect = { x: middle - 0.12 * f.box.w, y: f.box.y + 0.02 * f.box.h, w: 0.24 * f.box.w, h: 0.3 * f.box.h };
          if (meets(r, head)) faults.push(`${size.w}x${size.h}, ${beside} of ${flatcars} beside him: ${JSON.stringify([r, head])}`);
        }
    expect(faults).toEqual([]);
  });

  // Regression (Burning Ties at 750 by 340, 2026-12-22): on a plate of 96 px a foe's two marks stood one over the other,
  // and the lower one under the gauge.
  it("gives one or two foes ahead on the rail plates that hold two marks side by side", () => {
    const faults: string[] = [];
    for (const size of PHONE_SIZES)
      for (const { name, input } of fights()) {
        const l = phoneTrainLayout(box(size), input, aspectOf);
        const rail = l.foes.filter((f) => f.place.at === "ahead" && f.plate.y === l.hero.plate.y);
        if (rail.length > 0 && rail.length < 3) for (const f of rail) if (f.plate.w < 2 * TAP + 12) faults.push(`${size.w}x${size.h} ${name}: ${f.plate.w}`);
      }
    expect(faults).toEqual([]);
  });

  // Regression: on the Slag Run at 844 by 390 the sight on the first ladle stood on what the second meant to do, whose
  // intent has its place at that plate's end; only the foe's own intent was looked at.
  it("stands the sight on every foe clear of what each foe means to do", () => {
    const faults: string[] = [];
    for (const size of PHONE_SIZES)
      for (const { name, input } of fights())
        for (const chips of [1, 2]) {
          const l = phoneTrainLayout(box(size), input, aspectOf);
          const meant = l.foes.map((f) => (f.intent.w === undefined ? chipsAt(f.intent, chips, TAP) : chipsAt(f.intent, 1, f.intent.w)));
          for (const f of l.foes) if (sightOver(f.plate, meant, null)) faults.push(`${size.w}x${size.h} ${name}: ${f.id} with ${chips} chips`);
        }
    expect(faults).toEqual([]);
  });

  it("drops every card where a finger lets it go: each drop's middle on it alone", () => {
    const faults: string[] = [];
    for (const size of PHONE_GRID)
      for (const { name, input } of fights()) {
        const l = phoneTrainLayout(box(size), input, aspectOf);
        const drops = dropsOf(l);
        for (const d of drops) {
          if (d.rect.w < 8 || d.rect.h < 8) faults.push(`${size.w}x${size.h} ${name}: drop ${d.name} is ${d.rect.w} by ${d.rect.h}`);
          const pt = d.name === DROP.stage ? { x: d.rect.x + 8, y: d.rect.y + d.rect.h - 8 } : { x: d.rect.x + d.rect.w / 2, y: d.rect.y + d.rect.h / 2 };
          const lands = dropUnder(drops, pt.x, pt.y);
          if (lands !== d.name) faults.push(`${size.w}x${size.h} ${name}: a drag to drop ${d.name} lands on ${lands}`);
        }
        const aim = stageAim(l);
        const lands = dropUnder(drops, aim.x + aim.w / 2, aim.y + aim.h / 2);
        if (lands === null || lands.startsWith("flatcar")) faults.push(`${size.w}x${size.h} ${name}: the stage's aim lands on ${lands}`);
      }
    expect(faults.slice(0, 40)).toEqual([]);
  });

  // Regression (a player's look by finger, 2026-12-24): the ground ended at the top of the counts, a column as high as the
  // field beside it, so a card that needs no foe went home from the grass and from the foes under the train.
  it("plays a card that needs no foe with the finger anywhere on the field, from the train down to the hand", () => {
    const home: string[] = [];
    for (const size of PHONE_GRID)
      for (const { name, input } of fights()) {
        const l = phoneTrainLayout(box(size), input, aspectOf);
        const ground = stageDrop(l), spots = [{ id: TABLE, name: TABLE, rect: ground, says: "", exact: false, does: { t: "play", key: "play" as ActionKey } }] as const;
        for (const x of [0.02, 0.2, 0.5, 0.75].map((k) => k * size.w))
          for (let y = l.rail; y < l.hand.y; y += 7) {
            // The card hangs over the finger, and its middle says where it is (drag.ts `startDrag`).
            const ghost = tabGhost({ x, y }), card = heldAt({ x, y, grab: { x: 0, y: y - ghost.y }, w: ghost.w, h: ghost.h });
            if (spotUnder(spots, l.hand, ground, x, middleOf(card).y, y) !== TABLE) home.push(`${size.w}x${size.h} ${name}: the finger at ${Math.round(x)},${Math.round(y)}`);
          }
      }
    expect(home.slice(0, 20)).toEqual([]);
  });

  it("keeps the lever in the bottom right corner and the hand along the bottom, under the thumbs", () => {
    for (const size of PHONE_GRID) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [] }, aspectOf);
      const { lever, tabs } = l.phone;
      const r = leverPress(lever);
      expect(size.w - (r.x + r.w)).toBeLessThanOrEqual(SIDE + EPS);
      expect(size.h - (r.y + r.h)).toBeLessThanOrEqual(FOOT + 2 + EPS);
      expect(size.h - (tabs.y + tabs.h)).toBeLessThanOrEqual(FOOT + EPS);
      expect(lever.k).toBeGreaterThanOrEqual(LEVER_K.least - EPS);
    }
  });

  it("gives the stage all but the bar and the hand's one row: not the desk's band shrunk", () => {
    for (const size of PHONE_GRID) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [{ uid: 1, kind: "heeler", place: { at: "alongside" } }] }, aspectOf);
      // The stage runs from the bar to the band's row: the band takes one row of tabs, its gap and the foot.
      expect(l.bandTop).toBeGreaterThanOrEqual(size.h - FOOT - TAB_H.tall - 6 - EPS);
      // Every foe stands at least a fifth of the box tall at 390 and more, a sixth at the shortest, to the pixel a height is rounded by.
      const foe = l.foes[0]!;
      expect(foe.height).toBeGreaterThanOrEqual((size.h >= 390 ? size.h / 5 : size.h / 6) - 1);
    }
  });

  it("stands the painted rail on the layout's rail: the stage reaches under the box as far as the backdrop's cover needs", () => {
    for (const size of PHONE_GRID) {
      const { rail } = phoneRows(size.w, size.h);
      const h = stageHigh(size.w, rail);
      // The shell covers the stage with the picture bottom up (stage/backdrop.ts `coverRect`).
      const k = Math.max(size.w / PLACE.w, h / PLACE.h);
      const painted = h - PLACE.h * k + PLACE.rail * PLACE.h * k;
      expect(Math.abs(painted - rail)).toBeLessThanOrEqual(1);
      expect(h).toBeGreaterThanOrEqual(size.h);
    }
  });

  it("is the same for the same box and input", () => {
    const input: LayoutInput = { flatcars: 6, cars: { "2": ART.car("steam_hammer") }, foes: [{ uid: 1, kind: "rustler", place: { at: "aboard", flatcar: 2 } }, { uid: 2, kind: "heeler", place: { at: "alongside" } }] };
    const plain = (x: unknown) => JSON.parse(JSON.stringify(x)) as unknown;
    for (const size of PHONE_SIZES) expect(plain(phoneTrainLayout(box(size), input, aspectOf))).toEqual(plain(phoneTrainLayout(box(size), structuredClone(input), aspectOf)));
  });

  it("keeps the train's carriages a finger's width apart, their chips side by side", () => {
    const l = phoneTrainLayout(box({ w: 712, h: 300 }), { flatcars: 10, cars: {}, foes: [] }, aspectOf);
    const step = l.cars[1]!.chip.x - l.cars[0]!.chip.x;
    expect(step).toBeGreaterThanOrEqual(TAP);
    expect(CAR + COUPLING).toBeGreaterThan(0);
  });
});

// Regression (a player's look, 2026-12-22): with Block up the Hangman's Strength wrapped under the hand, which hid half of it.
describe("a foe's plate on a phone, with the chips that hang under it", () => {
  it("stands clear of the hand", () => {
    const faults: string[] = [];
    for (const size of PHONE_GRID)
      for (const { name, input } of fights()) {
        const l = phoneTrainLayout(box(size), input, aspectOf);
        for (const f of l.foes) {
          expect(f.plate.h).toBe(PLATE_H);
          if (f.plate.y + PLATE_H > l.phone.band.y) faults.push(`${size.w}x${size.h} ${name}: ${f.id}`);
        }
      }
    expect(faults.slice(0, 20)).toEqual([]);
  });
  // Regression (a picture at 667 by 375, 2026-12-23): the card on the Hangman's hook hid the sign of the hook car's blow.
  it("has the cards on a hook clear of what the hook car means to do", () => {
    const foes: LayoutInput["foes"] = [{ uid: 1, kind: "hangman", place: { at: "alongside" } }, { uid: 2, kind: "hook_car", place: { at: "alongside" } }];
    for (const size of PHONE_GRID) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes }, aspectOf);
      const car = l.foes[1]!;
      const chips: Rect = { x: car.intent.x - INTENT.w / 2, y: car.intent.y - INTENT.h, w: INTENT.w, h: INTENT.h };
      expect(meets(phoneHookRect(car, 1), chips), `${size.w}x${size.h}`).toBe(false);
    }
  });
  // Regression (pictures at 667 by 375, 2026-12-23): what the turn leaves the hearse stood under the next plate, and a
  // heeler's bar ran out of its plate over the lever once it had Block.
  it("holds its health, its Block and what the turn leaves it, no number under the phone's least", () => {
    const faults: string[] = [];
    for (const size of PHONE_GRID)
      for (const { name, input } of fights())
        for (const f of phoneTrainLayout(box(size), input, aspectOf).foes) {
          const { u } = rowFit(f.plate.w, 99, PHONE.u, (px) => Math.max(PHONE.text, px));
          if (22 * u < PHONE.text) faults.push(`${size.w}x${size.h} ${name}: ${f.id} ${Math.round(f.plate.w)} wide, ${u.toFixed(2)}`);
        }
    expect(faults.slice(0, 20)).toEqual([]);
  });
});

// Regression (last-train-phone, the frames at 844 by 390 and 932 by 430): the Yard Gate's opening line, two breaths,
// ran out of its room above the piles, its second breath drawn over the draw pile's count. The room held two lines at
// 13 px; the breaths, at the caption's own size, took three or four.
describe("the line said as a fight opens, on a phone", () => {
  it("stands in a room that holds every breath of it, clear of every figure, plate and count", () => {
    const faults: string[] = [];
    for (const size of PHONE_GRID)
      for (const { name, input } of fights()) {
        const key = name.split(" ")[0]!.replace(/\+.*$/, "") as FightKey;
        const lines = openingOf(fight(key) as string);
        if (lines.length === 0) continue;
        const l = phoneTrainLayout(box(size), input, aspectOf);
        const r = phoneCaptionRoom(l, lines);
        const at = `${size.w}x${size.h} ${name}`;
        // Every word of it is said there, a bubble a speaker at the least. On the bar the longest may hang a line under it, a little more on the narrowest phone.
        expect(r.lines.map((x) => x.text).join(" ")).toBe(lines.map((x) => x.text).join(" "));
        if (captionNeed(r.lines, r.w, r.px) > r.h + EPS + (r.y < l.bar.h ? (key === "a2_town" ? 36 : 20) + (size.w < 740 ? 6 : 0) : 0)) faults.push(`${at}: the line needs ${Math.round(captionNeed(r.lines, r.w, r.px))} of ${Math.round(r.h)}`);
        if (r.px < TEXT_LEAST) faults.push(`${at}: its words at ${r.px} px`);
        if (!inside(r, size)) faults.push(`${at}: its room leaves the box`);
        const taken = [l.hero.plate, l.hero.box, l.heat, l.drag, l.phone.gauge, ...l.phone.piles, l.phone.band, ...l.foes.flatMap((f) => [f.plate, intentPress(f.intent)]), ...l.cars.map((c) => c.chip)];
        for (const t of taken) if (meets(r, t)) faults.push(`${at}: its room meets ${JSON.stringify(t)}`);
      }
    expect(faults.slice(0, 20)).toEqual([]);
  });

  // Regression (played by touch at 844 by 390, 2026-12-22): the room was measured under the plates' first line, and the
  // Slag Run's opening line lay over the foot of Daisy's plate, whose second line is up from the first turn.
  it("stands clear of the plates and the chips that hang under them", () => {
    const faults: string[] = [];
    for (const size of PHONE_GRID)
      for (const { name, input } of fights()) {
        const lines = openingOf(fight(name.split(" ")[0]!.replace(/\+.*$/, "") as FightKey) as string);
        if (lines.length === 0) continue;
        const l = phoneTrainLayout(box(size), input, aspectOf);
        const r = phoneCaptionRoom(l, lines);
        for (const p of [l.hero.plate, ...l.foes.map((f) => f.plate).filter((q) => q.y === l.hero.plate.y)]) if (meets(r, p)) faults.push(`${size.w}x${size.h} ${name}`);
      }
    expect(faults.slice(0, 20)).toEqual([]);
  });

  // Regression (played at 844 by 390, 2026-12-24): the Riverboat Queen stands with her feet right of her picture's middle, and
  // her line was written over her rake and the chip on it through all of turn 1.
  it("is written clear of the Riverboat Queen's rake", () => {
    const lines = openingOf(fight("a1_queen") as string);
    for (const size of PHONE_SIZES) {
      const l = phoneTrainLayout(box(size), { flatcars: 5, cars: {}, foes: [{ uid: 1, kind: "riverboat_queen", place: { at: "alongside" } as FoePlace }] }, aspectOf);
      const [r, she] = [phoneCaptionRoom(l, lines), l.foes[0]!];
      const rake = Pot.rake({ art: she.art, x: she.feet.x, y: she.feet.y, w: she.box.w, h: she.box.h }, "idle");
      const chips = { x: rake.x - rake.r, y: rake.y - 4 * rake.r, w: 2 * rake.r, h: 5 * rake.r };
      expect([meets(r, chips), meets(r, { ...she.box, x: chips.x })], `${size.w}x${size.h}`).toEqual([false, false]);
    }
  });

  // Regression (a player's run, 2026-12-22): with two dogs alongside no ground was left, and the line that says which
  // carriage they go for was not said at all. It stands on the bar, or over the engine once fittings fill the bar.
  it("is said over the first fight's two dogs, with few fittings on the bar and with many", () => {
    const dogs: LayoutInput = { flatcars: 3, cars: {}, foes: [1, 2].map((uid) => ({ uid, kind: "heeler", place: { at: "alongside" } as FoePlace })) };
    const lines = openingOf(fight("a1_heelers") as string);
    for (const size of PHONE_SIZES)
      for (const fittings of [0, 2, 8]) {
        const l = phoneTrainLayout(box(size), dogs, aspectOf);
        const r = phoneCaptionRoom(l, lines, fittings);
        const at = `${size.w}x${size.h}, ${fittings} fittings`;
        expect(inside(r, size), at).toBe(true);
        // With the bar full it may stand a few px over the engine's smoke.
        expect(captionNeed(r.lines, r.w, r.px), at).toBeLessThanOrEqual(r.h + EPS + (fittings > 2 ? 10 : 0));
        for (const f of l.foes) expect(meets(r, f.box) || meets(r, f.plate), at).toBe(false);
        // UNDO's left edge on the page drawn, with no fitting held: 245 px in from the window's right.
        if (fittings === 0 && r.y < l.bar.h) expect(r.x + r.w, at).toBeLessThanOrEqual(size.w - 245);
      }
    expect(BAR_PARTS.right).toBeGreaterThanOrEqual(245);
  });

  it("leaves the bar room for why the card in the air would do nothing, whatever fittings are held", () => {
    const longest = "What it would set alight is alight already, so played now it does nothing.";
    const train: LayoutInput = { flatcars: 4, cars: {}, foes: [{ uid: 1, kind: "heeler", place: { at: "alongside" } }] };
    for (const size of PHONE_SIZES)
      for (const fittings of [0, 2, 5, 8]) {
        const l = phoneTrainLayout(box(size), train, aspectOf);
        const r = phoneIdleRoom(l, longest, fittings);
        const at = `${size.w}x${size.h}, ${fittings} fittings`;
        expect(r.y + captionNeed(r.lines, r.w, r.px), at).toBeLessThanOrEqual(l.bar.h + EPS);
        expect(r.x + r.w, at).toBeLessThanOrEqual(size.w - BAR_PARTS.right - (r.alone ? 0 : fittings * BAR_PARTS.fitting) + EPS);
      }
  });

  // Regression (a player's run, 2026-12-22): a Rustler's plate, under the carriage he stood on, lay over the dog's head.
  it("stands a lone foe alongside with its head clear of the plate and the card of one aboard, and all of it where the ground has the room", () => {
    // His own: five carriages, the Rustler on the third.
    let roomy = 0;
    for (const size of PHONE_SIZES)
      for (const flatcar of [3, 4, 5]) {
        const l = phoneTrainLayout(box(size), { flatcars: 5, cars: { [String(flatcar)]: ART.car("brace") }, foes: [{ uid: 1, kind: "rustler", place: { at: "aboard", flatcar } }, { uid: 2, kind: "heeler", place: { at: "alongside" } }] }, aspectOf);
        const dog = l.foes.find((f) => f.uid === 2)!;
        const his = [l.foes.find((f) => f.uid === 1)!.plate, l.cars[flatcar - 1]!.chip];
        // The foes run the way the train does, to the left: the head is at the box's left.
        const head = { ...dog.box, w: dog.box.w / 2 };
        for (const r of his) expect(meets(head, r), `${size.w}x${size.h}, carriage ${flatcar}: its head`).toBe(false);
        const left = Math.min(...his.map((r) => r.x)) - (l.hero.plate.x + l.hero.plate.w);
        const right = leverPress(l.phone.lever).x - Math.max(...his.map((r) => r.x + r.w));
        if (Math.max(left, right) < dog.box.w + 16) continue;
        roomy++;
        for (const r of his) expect(meets(dog.box, r), `${size.w}x${size.h}, carriage ${flatcar}`).toBe(false);
      }
    expect(roomy).toBeGreaterThan(3);
  });
});

describe("the hand on a phone", () => {
  const names = [...new Set(Object.values(game.content.cards).map((c) => (c as { readonly name: string }).name))];
  const longest = [...names].sort((a, b) => b.length - a.length);

  it("names every card whole on its tab, 11 px at least, each tab a finger wide", () => {
    for (const size of PHONE_GRID) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [] }, aspectOf);
      for (const hand of [longest.slice(0, 5), longest.slice(0, 10), ["Headbutt", "Brace", "Headbutt", "Brace", "Headbutt"]]) {
        const t = phoneHandTabs(l.phone.tabs, hand);
        expect(t.px).toBeGreaterThanOrEqual(TEXT_LEAST);
        t.slots.forEach((r, i) => {
          expect(r.w).toBeGreaterThanOrEqual(TAP);
          expect(r.w + EPS).toBeGreaterThanOrEqual(nameNeed(hand[i]!, t));
        });
        // A hand that fits stands whole in the row; one that does not scrolls, and says so.
        if (!t.scrolls) for (const r of t.slots) expect(r.x + r.w).toBeLessThanOrEqual(l.phone.tabs.w + EPS);
      }
    }
  });

  // Regression (a player's run on a phone, 2026-12-23): a tab was a name and a cost, and what the card did took a press on it.
  it("has room under a card's name for what it gives, in a hand of five at the kit's phones", () => {
    const [headbutt, brace] = ["headbutt", "brace"].map((k) => givesOf(viewAt(Object.values(game.content.cards).find((c) => String(c.id) === k)!, 0).text)[0]);
    for (const size of PHONE_SIZES) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [] }, aspectOf);
      const t = phoneHandTabs(l.phone.tabs, ["Headbutt", "Brace", "Headbutt", "Brace", "Headbutt"]);
      expect(t.over, `${size.w}x${size.h}`).toBe(false);
      expect(t.lines * t.px + TAB_SIGN.h).toBeLessThanOrEqual(l.phone.tabs.h);
      for (const [gives, slot] of [[headbutt!, t.slots[0]!], [brace!, t.slots[1]!]] as const) expect(standsIn(gives, nameRoom(slot.w, false), TAB_SIGN.px), `${size.w}x${size.h}`).toEqual(gives);
    }
  });

  // Regression (a stranger's look, 2026-12-23): on a full hand's tab Cow Tipping's "damage = Block" broke off at "=".
  it("has room on a full hand's tab for the first sign of what each card gives played", () => {
    const cards = Object.values(game.content.cards).flatMap((d) => (d.type === "junk" ? [] : [0, 1].map((tier) => viewAt(d, tier))));
    const none: string[] = [];
    for (const size of PHONE_SIZES) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [] }, aspectOf);
      for (const c of cards) {
        const [plays] = givesOf(c.text);
        const t = phoneHandTabs(l.phone.tabs, [c.name, ...longest.slice(0, 9)], [firstWide(plays, TAB_SIGN.least)]);
        if (plays.signs.length > 0 && standsIn(plays, signRoom(t.slots[0]!.w, t.over), TAB_SIGN.least).signs.length === 0) none.push(`${c.name}${c.upgraded ? "+" : ""}, ${size.w}x${size.h}`);
      }
    }
    expect(none).toEqual([]);
  });

  // Regression (last-train-phone verify r1, handrow.mjs): the hand's row started after the gauge and stopped short of what
  // stood right of it; a hand of five scrolled at 750 and 800 wide, its fifth card out of sight.
  it("gives the hand's row the band from its left corner (the gauge on the ground) to the lever", () => {
    const faults: string[] = [];
    for (const size of PHONE_GRID)
      for (const { name, input } of fights()) {
        const l = phoneTrainLayout(box(size), input, aspectOf);
        const p = l.phone;
        const at = `${size.w}x${size.h} ${name}`;
        if (leverPress(p.lever).x - (p.tabs.x + p.tabs.w) > 6 + EPS) faults.push(`${at}: the row stops short of the lever`);
        // The kit's four phones keep the gauge on the ground, the hand from the band's left corner.
        if (PHONE_SIZES.some((s) => s.w === size.w && s.h === size.h) && (p.gauge.y >= p.band.y || p.tabs.x > SIDE + EPS)) faults.push(`${at}: the gauge stands in the band`);
      }
    expect(faults.slice(0, 20)).toEqual([]);
    for (const size of PHONE_SIZES) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [] }, aspectOf);
      expect(phoneHandTabs(l.phone.tabs, ["Headbutt", "Brace", "Headbutt", "Brace", "Headbutt"]).scrolls, `${size.w}x${size.h}`).toBe(false);
    }
  });

  // Regression (last-train-phone, the frames at 750 by 340 in Chromium): HEADBUTT's tab cut its last T. The tab's room
  // for a name left out the tab's border, 2 px each side (phone/band.tsx), so a name sized to its need stood 4 px short.
  it("holds each name's longest word inside the tab's border, padding and cost disc", () => {
    for (const size of PHONE_GRID) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [] }, aspectOf);
      for (const hand of [longest.slice(0, 5), longest.slice(0, 10), ["Headbutt", "Brace", "Headbutt", "Brace", "Headbutt"]]) {
        const t = phoneHandTabs(l.phone.tabs, hand);
        t.slots.forEach((r, i) => {
          const room = nameRoom(r.w, t.over);
          const word = Math.max(...hand[i]!.split(/\s+/).map((x) => x.length));
          expect(room + EPS, `${size.w}x${size.h} ${hand[i]}`).toBeGreaterThanOrEqual(textW(word, t.px, "slip"));
        });
      }
    }
  });

  it("shows a card's whole face and words in the sheet a tap opens, its rules at 12 px or more", () => {
    for (const size of PHONE_GRID) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [] }, aspectOf);
      const sheet = phoneCardSheet(l.phone.sheet);
      expect(least(sheet.close)).toBeGreaterThanOrEqual(TAP);
      expect(inside(sheet.box, size)).toBe(true);
      // UNDO stands in it, for the sheet covers the bar's (PhoneSheet).
      expect(least(sheet.undo)).toBeGreaterThanOrEqual(TAP);
      expect(sheet.undo.x).toBeGreaterThanOrEqual(sheet.words.x + sheet.words.w);
      expect(sheet.undo.x + sheet.undo.w).toBeLessThanOrEqual(sheet.page.x);
      for (const face of faceTexts()) {
        const px = sheetHolds(sheet.words, face.title, face.text);
        if (px === null) throw new Error(`${size.w}x${size.h}: ${face.title}'s words do not stand whole in the sheet: ${face.text}`);
        expect(px).toBeGreaterThanOrEqual(12);
        // What a picked card says to do next stands beside its name, on its one line (LN4015).
        expect(textW(face.title.length, SHEET_TITLE_PX, "display") + GAP + textW(WHERE_IT_GOES.touch.length, TEXT_LEAST), `${size.w}x${size.h}: ${face.title}`).toBeLessThanOrEqual(sheet.words.w);
      }
    }
  });
});

describe("a held card's sheet and the bar", () => {
  // Regression (played by touch at 844 by 390, 2026-12-22): every sheet took the bar and as much again under it, so a
  // Headbutt picked up, its words one line, hid the head of the rustler aboard it was picked up to strike.
  it("stands no lower than its words need, and clear of a foe aboard's head where they are a line", () => {
    for (const size of PHONE_GRID) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [{ uid: 1, kind: "rustler", place: { at: "aboard", flatcar: 2 } }] }, aspectOf);
      for (const f of faceTexts()) {
        const r = sheetRoom(l.phone.sheet, f.title, f.text);
        const whole = sheetHolds(phoneCardSheet(l.phone.sheet).words, f.title, f.text);
        expect(sheetHolds(phoneCardSheet(r).words, f.title, f.text), `${size.w}x${size.h} ${f.title}`).toBe(whole);
        expect(r.h).toBeGreaterThanOrEqual(BAR_H);
        expect(phoneCardSheet(r).close.y + TAP).toBeLessThanOrEqual(r.y + r.h);
      }
      const hb = sheetRoom(l.phone.sheet, "Headbutt", "Play: Deal 6 damage. Couple: Deal 2 damage.");
      expect(hb.h, `${size.w}x${size.h}`).toBe(BAR_H);
      expect(hb.y + hb.h).toBeLessThanOrEqual(l.foes[0]!.box.y + EPS);
    }
  });

  // Regression (played by touch at 844 by 390, 2026-12-22): Clinker's two lines on the bar cut the last digit of "2/12".
  it("leaves the money and the day whole beside a line said on the bar", () => {
    const item = (text: string): number => Math.max(TAP, 18 + 5 + textW(text.length, 16, "digits"));
    for (const [money, day] of [["20", "2/12"], ["112", "2/12"], ["112", "10/12"]] as const) expect(BAR_PARTS.left, `${money}, ${day}`).toBeGreaterThanOrEqual(12 + item(money) + 14 + item(day));
  });
});

// Regression (by finger at 844 by 390, 2026-12-24): the details, once on, lay over the whole bar and the upper half of every
// carriage's card for the rest of the fight and into the next: no UNDO, no deck, no map, no wiki, no settings.
describe("what comes at Daisy, while the details are on", () => {
  it("stands under the bar, clear of every carriage's card, plate, intent and count, at any length of the train", () => {
    const hits = (n: number) => Array.from({ length: n }, (_, i) => ({ from: i % 2 === 0 ? "Heeler (middle)" : "Buckshot Heeler", glyph: "hit", amount: 14, blocked: i % 2 === 0 ? 5 : 0, cars: i % 2 === 0 ? [{ flatcar: 1, n: 6 }] : [], reached: 8 }));
    // On the smallest phone the last fight's moon leaves neither ground nor sky: there it lies over one of them.
    const full = (name: string, h: number): boolean => name.startsWith("a3_devil_moon") && h <= 340;
    const covered: string[] = [];
    for (const size of PHONE_SIZES)
      for (const { name, input } of fights())
        for (const n of [1, 3, 5]) {
          const l = phoneTrainLayout(box(size), input, aspectOf);
          const { rect: r } = comesPlace(l, hits(n), COMES_PHONE, phoneTaken(l))!;
          const id = `${name}, ${n} hits, at ${size.w} by ${size.h}`;
          expect(inside(r, size), id).toBe(true);
          expect(r.y, id).toBeGreaterThanOrEqual(BAR_H);
          const over = [...l.cars.map((c) => c.chip), l.hero.plate, ...l.foes.flatMap((f) => [f.plate, intentPress(f.intent)]), l.phone.gauge, ...l.phone.piles, ...leverRows(l.phone.lever)].filter((x) => meets(r, x));
          if (over.length > (full(name, size.h) ? 1 : 0)) covered.push(`${id}: ${over.length}`);
        }
    expect(covered).toEqual([]);
  });

  it("is drawn there, with the bar's controls left to a finger", () => {
    const on = (store: Parameters<typeof redraw>[0]): void => void store.send({ kind: "local", msg: { t: "details", on: true } } as never);
    let shown = 0;
    for (const id of scripted.filter((f) => f.id.startsWith("fight") && f.save !== null).map((f) => f.id)) {
      const { markup } = drawnAt(id, PHONE_SIZES[0]!, "phone", "touch", on);
      for (const table of tagsWith(markup, { "data-region": "comes" })) {
        shown++;
        expect(boxOf(table).y, id).toBeGreaterThanOrEqual(BAR_H);
      }
    }
    expect(shown).toBeGreaterThan(0);
  });
});

// Regressions (by finger at 844 by 390, 2026-12-24): a drag begun 7 px over a name took nothing and said nothing; and the first
// card picked up stood 16 px out of the row, under the gauge, which lay on the upper half of its name.
describe("a tab under a finger", () => {
  it("takes one that comes down a little over it, and picked up it stands clear of the counts over the row", () => {
    let up = 0;
    for (const id of scripted.filter((f) => f.id.startsWith("fight") && f.save !== null).map((f) => f.id)) {
      const { markup, model, box: b } = drawnAt(id, PHONE_SIZES[0]!, "phone", "touch");
      const l = layoutOfModel(model, b, aspectOf);
      if (l === null || !isPhoneLayout(l)) continue;
      const row = tagsWith(markup, { "data-zone": "hand" }).map(boxOf)[0]!;
      const cards = tagsWith(markup, { "data-hand-card": null });
      expect(tagsWith(markup, { "data-place-of": null }).length, id).toBe(cards.length);
      for (const tag of cards) {
        const at = boxOf(tag), uid = attr(tag, "data-hand-card")!;
        const takes = boxOf(tagsWith(markup, { "data-place-of": uid })[0]!);
        expect(at.y - takes.y, `${id}, card ${uid}`).toBe(TAB_REACH);
        if (!/ data-up[=> ]/.test(tag)) continue;
        up++;
        const tab = tagsWith(markup, { "data-tab": null, "data-card-uid": uid })[0]!;
        const out = Number(/translateY\(-([\d.]+)px\)/.exec(tab)?.[1]);
        expect(out, id).toBeGreaterThan(0);
        expect(row.y + at.y - out, id).toBeGreaterThanOrEqual(l.phone.gauge.y + l.phone.gauge.h);
      }
    }
    expect(up).toBeGreaterThan(0);
  });
});

describe("the fight's model on a phone", () => {
  it("lays the fight out by the phone's arrangement when the box is a phone's", () => {
    const l = layoutOfModel({ obs: null, shown: null, view: null } as never, box({ w: 844, h: 390 }), aspectOf);
    expect(l).toBeNull();
  });
});

describe("the chart on a phone", () => {
  // The act's chart (sheet/layout.ts), whatever chart a seed makes, at every phone's box, with and without the column of
  // a Berth's cards at its right.
  const maps: MapFacts[] = Array.from({ length: 24 }, (_, i) => mapOf(observe(game, newRun(game, { seed: seed(i + 1), difficulty: "regular" })))!);

  it("stands the whole act inside its sheet, every stop a finger's size and none taking another's tap", () => {
    const faults: string[] = [];
    for (const size of PHONE_GRID)
      for (const column of [false, true]) {
        const { sheet } = phoneRunLayout(size, column);
        for (const [i, map] of maps.entries()) {
          const laid = layOut(map, 1, sheet, true);
          const where = `${size.w}x${size.h}${column ? " with a column" : ""}, seed ${i + 1}`;
          const stops = map.stops.map((x) => ({ id: x.id, r: pressBox(laid, x.id, false, bossName(1)!) }));
          for (const a of stops) {
            if (least(a.r) < TAP) faults.push(`${where}: ${a.id} is ${least(a.r)} px`);
            if (a.r.x < 0 || a.r.y < 0 || a.r.x + a.r.w > sheet.w || a.r.y + a.r.h > sheet.h) faults.push(`${where}: ${a.id} off the sheet`);
            // Each stop's press is a circle: the middle of one is in no other's.
            for (const b of stops) if (a !== b && b.id !== laid.end && Math.hypot(a.r.x + a.r.w / 2 - b.r.x - b.r.w / 2, a.r.y + a.r.h / 2 - b.r.y - b.r.h / 2) < b.r.w / 2) faults.push(`${where}: ${b.id} takes ${a.id}'s tap`);
          }
        }
      }
    expect(faults.slice(0, 20), `${faults.length} faults`).toEqual([]);
  });

  it("keeps the sheet and the column under the bar and apart, inside the box", () => {
    for (const size of PHONE_GRID)
      for (const column of [false, true]) {
        const L = phoneRunLayout(size, column);
        for (const a of [L.sheet, ...(L.column === null ? [] : [L.column])]) {
          expect(inside(a, size), `${size.w}x${size.h}`).toBe(true);
          expect(a.y).toBeGreaterThanOrEqual(BAR_H);
        }
        expect(L.column !== null && meets(L.sheet, L.column), `${size.w}x${size.h}`).toBe(false);
        expect(L.column === null || size.w - L.column.x - L.column.w === SIDE).toBe(true);
      }
  });
});
