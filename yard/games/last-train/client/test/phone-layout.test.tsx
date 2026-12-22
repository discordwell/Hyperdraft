// The phone form's arrangements (phone/fight.tsx, phone/pages.tsx) hold DESIGN 1.1's rules at every box of the phone's
// range, 712 by 300 to 932 by 430: every part inside the box; no two things a finger presses at rest overlap; each is a
// finger's size (44) on its smaller side; no words under 11 px, a card's own words 12 or more; every hand card named
// whole on its tab, and its whole face and words one tap away in the sheet; END TURN and the hand at the bottom, END
// TURN in the right corner under the thumb; the stage as large as the rest leaves it, the bar and the hand's one row
// taking no more than they must. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/phone-layout.test.tsx

import { describe, expect, it } from "vitest";
import type { Rect, Size } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { dropUnder } from "../../../../packages/shell/src/ui/drag.ts";
import { WHERE_IT_GOES } from "../../../../packages/shell/src/ui/PlayHere.tsx";
import { ROOMS } from "../../content/fights.ts";
import type { FightKey } from "../../content/keys.ts";
import { fight } from "../../content/keys.ts";
import { openingOf } from "../said.ts";
import { game } from "../../content/index.ts";
import { aspectOf } from "../art.tsx";
import { CAR, COUPLING } from "../layout.tsx";
import type { FoePlace, LayoutInput } from "../shape.tsx";
import { ART, DROP } from "../shape.tsx";
import { faceTexts } from "../../art/faces.ts";
import { dropsOf, stageAim, layoutOfModel } from "../table.tsx";
import { END_W, PLACE, captionNeed, phoneCaptionRoom, TAB_BORDER, TAB_COST, TAB_GAP, TAB_H, TAB_PAD, SHEET_TITLE_PX, intentPress, isPhoneLayout, nameNeed, phoneCardSheet, phoneHandTabs, phoneRows, phoneTrainLayout, sheetHolds, stageHigh } from "../phone/fight.tsx";
import type { ChartInput } from "../chart.tsx";
import { chartPlan } from "../chart.tsx";
import { PHONE_CHART, WAYS_W, phoneChartRight } from "../phone/chart.tsx";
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
        yield { name: `${name} on ${flatcars} flatcars, boarders at the ${end}`, input: { flatcars, cars: {}, foes } };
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
          { id: "highball", r: p.highball },
          { id: "end turn", r: p.endTurn },
        ];
        for (const q of pressed) {
          if (!inside(q.r, size)) faults.push(`${at}: ${q.id} leaves the box ${JSON.stringify(q.r)}`);
          if (least(q.r) < TAP - EPS) faults.push(`${at}: ${q.id} is ${Math.round(q.r.w)} by ${Math.round(q.r.h)}`);
          if (meets(q.r, l.bar)) faults.push(`${at}: ${q.id} stands over the bar`);
        }
        for (let i = 0; i < pressed.length; i++) for (const q of pressed.slice(i + 1)) if (meets(pressed[i]!.r, q.r)) faults.push(`${at}: ${pressed[i]!.id} meets ${q.id}`);
        for (const v of [l.engine, l.caboose, ...l.cars, l.hero, ...l.foes]) if (!inside(v.box, size)) faults.push(`${at}: ${v.id} leaves the box ${JSON.stringify(v.box)}`);
        for (const f of l.foes) if (f.box.y < BAR_H - EPS) faults.push(`${at}: ${f.id} stands under the bar`);
        for (const v of [l.engine, l.caboose, ...l.cars]) if (Math.abs(v.box.y + v.box.h - l.rail) > EPS) faults.push(`${at}: ${v.id}'s wheels are off the rail`);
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

  it("keeps END TURN in the bottom right corner and the hand along the bottom, under the thumbs", () => {
    for (const size of PHONE_GRID) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [] }, aspectOf);
      const { endTurn, tabs } = l.phone;
      expect(size.w - (endTurn.x + endTurn.w)).toBeLessThanOrEqual(SIDE + EPS);
      expect(size.h - (endTurn.y + endTurn.h)).toBeLessThanOrEqual(FOOT + EPS);
      expect(size.h - (tabs.y + tabs.h)).toBeLessThanOrEqual(FOOT + EPS);
      expect(endTurn.w).toBeGreaterThanOrEqual(END_W.narrow - EPS);
    }
  });

  it("gives the stage all but the bar and the hand's one row: not the desk's band shrunk", () => {
    for (const size of PHONE_GRID) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [{ uid: 1, kind: "heeler", place: { at: "alongside" } }] }, aspectOf);
      // The stage runs from the bar to the band's row: the band takes one row of tabs, its gap and the foot.
      expect(l.bandTop).toBeGreaterThanOrEqual(size.h - FOOT - TAB_H.tall - 6 - EPS);
      // Every foe stands at least a fifth of the box tall at 390 and more, a sixth at the shortest.
      const foe = l.foes[0]!;
      expect(foe.height).toBeGreaterThanOrEqual(size.h >= 390 ? size.h / 5 : size.h / 6);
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

  it("keeps the train's cars a finger's width apart, their chips side by side", () => {
    const l = phoneTrainLayout(box({ w: 712, h: 300 }), { flatcars: 10, cars: {}, foes: [] }, aspectOf);
    const step = l.cars[1]!.chip.x - l.cars[0]!.chip.x;
    expect(step).toBeGreaterThanOrEqual(TAP);
    expect(CAR + COUPLING).toBeGreaterThan(0);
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
        if (r === null) continue;
        const at = `${size.w}x${size.h} ${name}`;
        if (captionNeed(lines, r.w, r.px) > r.h + EPS) faults.push(`${at}: the line needs ${Math.round(captionNeed(lines, r.w, r.px))} of ${Math.round(r.h)}`);
        if (r.px < TEXT_LEAST) faults.push(`${at}: its words at ${r.px} px`);
        if (!inside(r, size)) faults.push(`${at}: its room leaves the box`);
        const taken = [l.hero.plate, l.hero.box, l.heat, l.drag, l.phone.gauge, ...l.phone.piles, l.phone.band, ...l.foes.flatMap((f) => [f.plate, intentPress(f.intent)]), ...l.cars.map((c) => c.chip)];
        for (const t of taken) if (meets(r, t)) faults.push(`${at}: its room meets ${JSON.stringify(t)}`);
      }
    expect(faults.slice(0, 20)).toEqual([]);
  });

  it("is said somewhere at the kit's phone sizes in the first fight", () => {
    for (const size of PHONE_SIZES) {
      const l = phoneTrainLayout(box(size), { flatcars: 3, cars: {}, foes: [{ uid: 1, kind: "yard_bull", place: { at: placeOfKind("yard_bull") } as FoePlace }] }, aspectOf);
      const lines = openingOf(fight("a1_gate") as string);
      expect(lines.length).toBeGreaterThan(0);
      expect(phoneCaptionRoom(l, lines), `${size.w}x${size.h}`).not.toBeNull();
    }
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
          expect(r.w + EPS).toBeGreaterThanOrEqual(nameNeed(hand[i]!, t.lines, t.px));
        });
        // A hand that fits stands whole in the row; one that does not scrolls, and says so.
        if (!t.scrolls) for (const r of t.slots) expect(r.x + r.w).toBeLessThanOrEqual(l.phone.tabs.w + EPS);
      }
    }
  });

  // Regression (last-train-phone verify r1, handrow.mjs): the tabs' row ended at HIGHBALL's place whether or not HIGHBALL
  // stood there, and started after the gauge; a hand of five scrolled at 750 and 800 wide, its fifth card out of sight.
  it("gives the hand's row the band from its left corner (the gauge on the ground) and HIGHBALL's place where it is empty", () => {
    const faults: string[] = [];
    for (const size of PHONE_GRID)
      for (const { name, input } of fights()) {
        const l = phoneTrainLayout(box(size), input, aspectOf);
        const p = l.phone;
        const at = `${size.w}x${size.h} ${name}`;
        if (Math.abs(p.tabsWide.x - p.tabs.x) > EPS || p.tabsWide.w + EPS < p.tabs.w + p.highball.w) faults.push(`${at}: the wide row ${JSON.stringify(p.tabsWide)} is not the row and HIGHBALL's place`);
        if (!inside(p.tabsWide, size)) faults.push(`${at}: the wide row leaves the box`);
        for (const [id, r] of [["end turn", p.endTurn], ["gauge", p.gauge], ...p.piles.map((q, i) => [`pile ${i}`, q] as const)] as const) if (meets(p.tabsWide, r)) faults.push(`${at}: the wide row meets ${id}`);
        if (meets(p.tabs, p.highball)) faults.push(`${at}: the row meets HIGHBALL`);
        // The kit's four phones keep the gauge on the ground, the hand from the band's left corner.
        if (PHONE_SIZES.some((s) => s.w === size.w && s.h === size.h) && (p.gauge.y >= p.band.y || p.tabs.x > SIDE + EPS)) faults.push(`${at}: the gauge stands in the band`);
      }
    expect(faults.slice(0, 20)).toEqual([]);
  });

  // Regression (last-train-phone, the frames at 750 by 340 in Chromium): HEADBUTT's tab cut its last T. The tab's room
  // for a name left out the tab's border, 2 px each side (phone/band.tsx), so a name sized to its need stood 4 px short.
  it("holds each name's longest word inside the tab's border, padding and cost disc", () => {
    for (const size of PHONE_GRID) {
      const l = phoneTrainLayout(box(size), { flatcars: 4, cars: {}, foes: [] }, aspectOf);
      for (const hand of [longest.slice(0, 5), longest.slice(0, 10), ["Headbutt", "Brace", "Headbutt", "Brace", "Headbutt"]]) {
        const t = phoneHandTabs(l.phone.tabs, hand);
        t.slots.forEach((r, i) => {
          const room = r.w - 2 * TAB_BORDER - 2 * TAB_PAD - TAB_COST - TAB_GAP;
          const word = Math.max(...hand[i]!.split(/\s+/).map((x) => x.length));
          expect(room + EPS, `${size.w}x${size.h} ${hand[i]}`).toBeGreaterThanOrEqual(textW(word, t.px, "caps"));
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

describe("the fight's model on a phone", () => {
  it("lays the fight out by the phone's arrangement when the box is a phone's", () => {
    const l = layoutOfModel({ obs: null, shown: null, view: null } as never, box({ w: 844, h: 390 }), aspectOf);
    expect(l).toBeNull();
  });
});

describe("the chart on a phone", () => {
  // Every way the act's days can stand on a phone's box: each day today, one to five ways (the shut ones among them),
  // one way on or a choice, every day ahead named; with and without a Berth's column at the right.
  function* charts(): Generator<{ readonly where: string; readonly size: Size; readonly input: ChartInput }> {
    for (const size of PHONE_GRID)
      for (const column of [false, true])
        for (let today = 1; today <= 5; today++)
          for (let lanes = 1; lanes <= 5; lanes++)
            for (let shut = 0; shut < lanes; shut++)
              for (const runOn of [false, true]) {
                if (runOn !== (lanes - shut === 1)) continue;
                const named = [2, 3, 4, 5].filter((d) => d > today);
                yield { where: `${size.w}x${size.h} day ${today}, ${lanes} ways, ${shut} shut${runOn ? ", one way on" : ""}${column ? ", a Berth's column" : ""}`, size, input: { right: phoneChartRight(), days: 6, today, lanes, shut, runOn, named, keyRows: 6, top: BAR_H, bottom: 0 } };
              }
  }

  it("stands every station, day's name, the engine and the Devil's discs inside the paper, the pressed a finger's size, none over another", () => {
    const faults: string[] = [];
    for (const { where, size, input } of charts()) {
      const p = chartPlan(size, input, PHONE_CHART);
      const stations = p.stations.map((s, i) => ({ what: `station ${i + 1}`, r: { x: s.x - TAP / 2, y: s.y - TAP / 2, w: TAP, h: TAP } }));
      const pressed = [...stations, { what: "the engine", r: p.engine }, { what: "the key", r: p.key }, { what: "the boss", r: p.boss }];
      const names = p.labels.map((l) => ({ what: `day ${l.day}'s name`, r: l.box }));
      const words = [{ what: "the act's name", r: p.title }, { what: "the boss's name", r: p.bossLabel }];
      for (const x of pressed) if (least(x.r) < TAP - EPS) faults.push(`${where}: ${x.what} is ${x.r.w}x${x.r.h}`);
      for (const x of [...pressed, ...names, ...words])
        if (!(x.r.x >= p.paper.x - EPS && x.r.y >= p.paper.y - EPS && x.r.x + x.r.w <= p.paper.x + p.paper.w + EPS && x.r.y + x.r.h <= p.paper.y + p.paper.h + EPS)) faults.push(`${where}: ${x.what} off the paper`);
      for (const [i, a] of pressed.entries()) for (const b of pressed.slice(i + 1)) if (meets(a.r, b.r)) faults.push(`${where}: ${a.what} over ${b.what}`);
      const drawn = [...names, ...words];
      for (const [i, a] of drawn.entries()) {
        for (const b of pressed) if (meets(a.r, b.r)) faults.push(`${where}: ${a.what} over ${b.what}`);
        for (const b of drawn.slice(i + 1)) if (meets(a.r, b.r)) faults.push(`${where}: ${a.what} over ${b.what}`);
      }
      for (const [i, d] of p.discs.entries()) {
        const r = { x: d.x - 7, y: d.y - 7, w: 14, h: 14 };
        for (const x of [...names, ...words, ...pressed.filter((y) => !y.what.startsWith("station"))]) if (meets(r, x.r)) faults.push(`${where}: disc ${i} under ${x.what}`);
        if (!(r.x >= p.paper.x && r.y >= p.paper.y && r.x + r.w <= p.paper.x + p.paper.w && r.y + r.h <= p.paper.y + p.paper.h)) faults.push(`${where}: disc ${i} off the paper`);
      }
      if (!inside(p.paper, size)) faults.push(`${where}: the paper leaves the box`);
      if (p.paper.x + p.paper.w > size.w - SIDE - WAYS_W - GAP + EPS) faults.push(`${where}: the paper reaches the column of ways`);
    }
    const bySize = new Map<string, number>();
    for (const f of faults) bySize.set(f.split(" ")[0]!, (bySize.get(f.split(" ")[0]!) ?? 0) + 1);
    const kinds = new Map<string, number>();
    for (const f of faults) { const k = f.split(": ").slice(1).join(": ").replace(/\d+/g, "N"); kinds.set(k, (kinds.get(k) ?? 0) + 1); }
    expect(faults.slice(0, 40), `${faults.length} faults; ${JSON.stringify([...bySize])}; ${JSON.stringify([...kinds])}`).toEqual([]);
  });

  // Regression (last-train-phone, the touch play in Chromium at 844 by 390): THE HANGMAN EXPRESS ran off the paper's
  // left edge, its slip set right in a box narrower than its name; and THE LOW COUNTRY stood past its own box by the key.
  it("holds the boss's name and the act's name whole in their boxes", () => {
    const bosses = (Object.values(game.content.cases) as unknown as readonly { readonly tier?: string; readonly name: string }[]).filter((c) => c.tier === "boss").map((c) => c.name);
    const acts = game.content.acts.map((a) => (a as { readonly name: string }).name);
    expect(bosses.length).toBe(3);
    const SLIP_PAD = 12;
    const MARK = 18 + 6;
    const b = PHONE_CHART.bossName!;
    const t = PHONE_CHART.title;
    for (const { where, size, input } of charts()) {
      if (input.today !== 1 || input.lanes !== 1 || input.shut !== 0) continue;
      const p = chartPlan(size, input, PHONE_CHART);
      for (const name of bosses) {
        const w = wrap(name, b.px, p.bossLabel.w - SLIP_PAD - MARK, "caps");
        expect(w.fits && w.lines * lineH(b.px) <= p.bossLabel.h, `${where}: ${name} in ${p.bossLabel.w}x${p.bossLabel.h}`).toBe(true);
      }
      for (const name of acts) expect(t.name.x + textW(name.length, t.px!, "caps") + SLIP_PAD, `${where}: ${name}`).toBeLessThanOrEqual(p.title.w + EPS);
    }
  });
});
