// The words of the moult, while its control is pointed at: they lay over the words of the first two cards, the very numbers a moult
// changes, and half of them said what stands on the page (a stranger, 2026-12-23).

import { describe, expect, it } from "vitest";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { viewOf } from "../../mechanics/moult.ts";
import { miniatureOn } from "../book/Leaf.tsx";
import type { Tried } from "../engine.tsx";
import { engine } from "../engine.tsx";
import type { EntrySpot } from "../hand/lay.ts";
import { HEAD, LINE, layEntries } from "../hand/lay.ts";
import { measure } from "../hand/measure.ts";
import { raisedTo } from "../hand/raised.ts";
import client from "../index.tsx";
import type { Over } from "../overhead.ts";
import { boxOf, overHeads } from "../overhead.ts";
import { climbWords } from "../stage/Moult.tsx";
import { noteAt, skyIn } from "../stage/note.ts";
import { phoneSpots, skyOf } from "../stage/phone.tsx";
import { encounterOf, enemyId, intentOf, landing, layoutOf } from "../table.tsx";
import { fights } from "./fights.ts";

/** So much of her is the ends of her hair. */
const HAIR = 10;
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const CARDS = { five: ["Cut", "Plate", "Plate", "Crusher", "Grit in the Joint"], ten: ["All Four at Once+", "All Four at Once", "Crusher+", "Crusher", "The Arm as Well", "Plate+", "Cut", "Cut+", "Rather the Arm+", "Another One Under It"] };
const TEXT = { five: "Deal 14 damage.", ten: "Every hit that would take health off you this turn takes a limb instead, while you have one to spare." };

/** What of the hand is read, on the desk: all of an entry but its picture. */
const readOf = (hand: Rect, s: EntrySpot): readonly Rect[] =>
  s.as.form !== "long" ? [{ x: hand.x + s.x, y: hand.y + s.y, w: s.w, h: s.h }] : [{ x: hand.x + s.x, y: hand.y, w: s.w, h: HEAD * LINE }, { x: hand.x + s.x, y: hand.y + (HEAD + s.as.mini) * LINE, w: s.w, h: hand.h - (HEAD + s.as.mini) * LINE }];

const FIGHTS = fights(1);
// 2026-12-24: under 800 px the King's Tongue's scroll left the note no place, and the page stopped. A phone so small has not the room to keep it off her and every sign as well.
describe.each([["desk", 1440, 810], ["desk", 1728, 934], ["phone", 844, 390], ["phone", 740, 360], ["phone", 667, 375], ["phone", 640, 360]] as const)("on a %s of %i px", (form, w, h) => {
  const at = boxFor({ w, h }, form, client.fillsWindow), phone = form === "phone";
  if (!at.ok) throw new Error("no box");
  it.each(["five", "ten"] as const)("the note of the moult lies on no card's words, not on her, nor a shell of hers, nor a foe's sign, with %s cards", (n) => {
    const over: string[] = [];
    let near = 0, all = 0;
    for (const { id, seen } of FIGHTS) for (const o of seen) {
      const enc = encounterOf(o)!, l = layoutOf(at.box, enc, enc.enemies), v = viewOf(enc);
      if (v === null || v.moult.why !== null) continue;
      const pic = miniatureOn(l.stage, l.floor - l.stage.y), rim = phone ? 0 : 28, hero = l.figures[0]!;
      const spots: readonly EntrySpot[] = phone ? phoneSpots(CARDS[n].length, l.hand).map((s) => ({ ...s, as: { form: "phone" } })) : layEntries(CARDS[n].map((title) => ({ title, text: TEXT[n] })), { ...l.hand, high: raisedTo(l) }, measure).at;
      const row = enc.enemies.flatMap((e): Over[] => { const f = l.figures.find((x) => x.id === enemyId(e.uid))!, intent = landing(intentOf(e.intent, false, e.traits), e, enc); return intent === null || f.face !== undefined ? [] : [{ id: f.id, x: f.intent.x, foot: f.intent.y, intent, other: null }]; });
      const heads = overHeads(row, { from: hero.feet.x + hero.height * 0.16, to: pic.x + pic.w - rim, top: pic.y + rim }, phone), signs = row.map((r) => boxOf(r, heads.get(r.id)!, phone));
      const says = climbWords(v, { then: (o as Tried).climb ?? null, hit: undefined }), order = enc.enemies.some((e) => e.traits?.some((t) => t.id === "order") === true);
      const note = noteAt(says, l, spots, phone ? skyOf(at.box.size, order) : skyIn(l, pic.y + 4), v, signs, measure, phone), where = `${id} turn ${enc.turn} "${says}" ${JSON.stringify(note)}`;
      all += 1;
      if (note.y > l.hand.y) near += 1;
      expect(note.x >= 0 && note.x + note.w <= at.box.size.w && note.y >= 0 && note.y + note.h <= at.box.size.h, `on the page: ${where}`).toBe(true);
      const read = phone ? [l.hand] : spots.flatMap((s) => readOf(l.hand, s)), her: Rect = { x: hero.feet.x - hero.before, y: hero.feet.y - hero.height + HAIR, w: hero.before + hero.behind, h: hero.height };
      for (const [what, rects] of [["words", read], ...(w < 800 ? [] : [["her", [her]], ["signs", signs]] as const)] as const) if (rects.some((r) => meet(note, r))) over.push(`${what}: ${where} ${JSON.stringify(rects)}`);
    }
    expect(over).toEqual([]);
    expect(all).toBeGreaterThan(200);
    // By the control, wherever the pictures of the hand leave it room.
    if (!phone && n === "five") expect(near).toBeGreaterThan(all * 0.8);
  });
});

it("says how the Might comes about, and nothing that the page shows", () => {
  const state = newRun(game, { seed: seed(4), difficulty: "regular", relics: [], deck: ["cut", "plate"].map((card) => ({ card, upgraded: false })) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a1_watchman" as never, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  state.screen.enc.player.block = 23;
  Object.assign(state.screen.enc.mech!["moult"] as object, { old: 17 });
  const o = engine.observe(state) as Tried;
  expect(climbWords(viewOf(encounterOf(o)!)!, { then: { ...o.climb!, enemies: [] }, hit: undefined })).toBe("Once a turn. 23 Shell off, last turn's 17 doubled: 8 Might, 1 for every 5.");
});
