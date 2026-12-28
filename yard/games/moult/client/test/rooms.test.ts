// Every room as the fight goes on, and what the page has of each foe there: its signs and its bar stand at it and at nobody else, the note
// of the moult lies on none of them, and what they say is short, once and with their number. All met by players, December 2026.

import { expect, it } from "vitest";
import type { EncounterView, EnemyView } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import type { FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import { renderObservation } from "../../../../packages/protocol/src/index.ts";
import { game } from "../../content/index.ts";
import { LOYS } from "../../mechanics/beasts/loy.ts";
import { viewOf } from "../../mechanics/moult.ts";
import { miniatureOn } from "../book/Leaf.tsx";
import type { Tried } from "../engine.tsx";
import { layDrawn } from "../hand/lay.ts";
import { measure } from "../hand/measure.ts";
import { raisedTo } from "../hand/raised.ts";
import client from "../index.tsx";
import type { Over } from "../overhead.ts";
import { boxOf, overHeads, skyBeside } from "../overhead.ts";
import { signs } from "../signs/key.ts";
import { paintOf } from "../signs/signs.ts";
import { glyphs } from "../glyphs.tsx";
import { CAST, Company } from "../stage/company.ts";
import { DEED_SIGNS } from "../stage/deeds.ts";
import { MARKED } from "../stage/marks.ts";
import { climbWords } from "../stage/Moult.tsx";
import { noteAt, skyIn } from "../stage/note.ts";
import { phoneSpots, skyOf } from "../stage/phone.tsx";
import { PICTURES } from "../stage/pictures.ts";
import { sceneOf } from "../stage/scene.ts";
import type { Told } from "../table.tsx";
import { HERO, encounterOf, enemyId, enemyPlate, heroPlate, intentOf, landing, layoutOf, toldOf, traitChips, withSigns } from "../table.tsx";
import { ROOMS, boxAt, draw, encOf, fight, open } from "./page.tsx";

/** Six turns of each room, if she only ends them: Soft on one, in Shell on the next. */
const SEEN = ROOMS.flatMap((room) => {
  const seen: { readonly at: string; readonly room: string; readonly o: Tried; readonly enc: EncounterView }[] = [];
  let state = fight(room, { hp: 900 });
  for (let turn = 1; turn <= 6 && state.screen.screen === "encounter"; turn++) {
    encOf(state).player.block = turn % 2 === 0 ? 20 : 0;
    const o = client.engine.observe(state) as Tried, r = client.engine.step(state, client.engine.legal(o).find((l) => l.action.t === "endTurn")!.key);
    seen.push({ at: `${room} turn ${turn}`, room, o, enc: encounterOf(o)! });
    if (!r.ok) throw new Error(r.reason);
    state = r.state;
  }
  return seen;
});
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const within = (a: Rect, b: Rect): boolean => a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1;
const over = (e: EnemyView, enc: EncounterView) => landing(intentOf(e.intent, false, e.traits), e, enc);

// Two men's signs lay over one another, a bar stood under the wrong foe, the third of three men had no name (23, 24), nor on a phone two of four (27); the note of the moult
// lay over the first two cards, and on a phone 640 px wide it had no place, and the page stopped (24).
it.each(["desk", "phone", "small"] as const)("each sign, bar and note has its own place: %s", (size) => {
  const box = boxAt(size), phone = size !== "desk", wrong: string[] = [];
  for (const { at, room, o, enc } of SEEN) {
    const bare = layoutOf(box, enc, enc.enemies), l = withSigns(bare, new Map<FigureId, Told>([[HERO, { plate: heroPlate(o, enc, null, o.run.hp), name: "her" }], ...enc.enemies.map((e) => [enemyId(e.uid), { plate: enemyPlate(e, null, false, o.counts, enc), name: e.name, foe: true }] as const)]), measure, phone);
    const pic = miniatureOn(l.stage, l.floor - l.stage.y), [her] = l.figures, ill = (what: string, is: boolean): void => void (is && wrong.push(`${at}: ${what}`));
    // The three lords stand in one suit of armour, each with a bar of its own beside it.
    const foes = enc.enemies.map((e) => ({ e, f: l.figures.find((x) => x.id === enemyId(e.uid))! })).filter(({ f }) => f.face === undefined);
    const row = foes.flatMap(({ e, f }): Over[] => ((intent) => (intent === null || (e.enemy as string) === "king_at_nineteen" ? [] : [{ id: f.id, x: f.intent.x, foot: f.intent.y, intent, other: null }]))(over(e, enc)));
    const stand = overHeads(row, skyBeside(her!, pic, phone), phone), heads = row.map((r) => boxOf(r, stand.get(r.id)!, phone));
    heads.forEach((b, i) => { ill(`the signs of ${row[i]!.id} in the picture`, !within(b, pic)); ill(`the signs of ${row[i]!.id} on another's`, heads.some((x, k) => k !== i && meet(b, x))); });
    const bars = foes.filter(({ e }) => !(e.enemy as string).startsWith("lord_")).sort((a, b) => a.f.plate.x - b.f.plate.x);
    bars.forEach(({ e, f }, i) => {
      const mid = f.plate.x + f.plate.w / 2, next = bars[i + 1]?.f;
      ill(`the bar of ${e.name} under it`, mid < f.feet.x - f.before - 30 || mid > f.feet.x + f.behind + 30 || f.plate.y < l.floor);
      ill(`the bar of ${e.name} apart from the next`, next !== undefined && f.plate.x + f.plate.w >= next.plate.x);
    });
    if (size === "desk" ? room === "a2_men" : size === "phone" && room === "a1_nest" && enc.turn < 3) ill("a name for each of them", enc.enemies.some((e) => !l.written!.get(enemyId(e.uid))!.named));
    const v = viewOf(enc)!;
    if (v.moult.why !== null) continue;
    const hand = Array.from({ length: 10 }, () => ({ title: "All Four at Once+", text: "Every hit that would take health off you this turn takes a limb instead, while you have one to spare." })), order = enc.enemies.some((e) => e.traits?.some((t) => t.id === "order") === true);
    const spots = phone ? phoneSpots(hand.length, l.hand).map((s) => ({ ...s, as: { form: "phone" as const } })) : layDrawn(hand, hand, { ...l.hand, high: raisedTo(l) }, measure).at;
    const note = noteAt(climbWords(v, { then: o.climb ?? null, hit: undefined }), l, spots, phone ? skyOf(box.size, order) : skyIn(l, pic.y + 4), v, heads, measure, phone);
    ill("the note on the page", !within(note, { x: 0, y: 0, ...box.size }));
    ill("the note on the cards", spots.some((s) => meet(note, { x: l.hand.x + s.x, y: l.hand.y + s.y, w: s.w, h: s.h })));
    if (size !== "small") ill("the note on a foe's signs", heads.some((h) => meet(note, h)));
  }
  expect(wrong).toEqual([]);
});

/** She has moulted twice, and both old shells are there: one lies behind her, one stands before her. */
function moulted(room: string) {
  const state = fight(room);
  encOf(state).player.block = 20;
  Object.assign((encOf(state).mech as unknown as { moult: object }).moult, { shell: 20, moults: 6, cast: 12, stand: { hp: 13, of: 15 } });
  return state;
}
// Out of her shell with the old one beside her, she and it stood over the first foe (a player on a phone, 23).
it("nothing of hers stands before a foe", () => {
  const wrong: string[] = [];
  for (const room of ROOMS) {
    const obs = observe(game, moulted(room)), enc = encounterOf(obs)!;
    for (const size of ["desk", "phone"] as const) {
      const box = boxAt(size), company = new Company(), scene = sceneOf({ shown: null, obs, view: { hp: 70, encounter: { ...enc, statuses: {} } } } as never, box, null)!;
      company.place(scene, 0, false);
      const l = layoutOf(box, enc, enc.enemies), begins = Math.min(...l.figures.slice(1).map((f) => f.feet.x - f.before)) - l.stage.x, looks = company.at(5000).looks.filter((k) => k.who === HERO || k.who === CAST);
      if (looks.length !== 3) wrong.push(`${room} on a ${size}: she and two old shells`);
      for (const k of looks) { const p = PICTURES[k.pic]!; if (k.x + ((1 - p.foot[0]) * k.tall * p.tall * p.w) / p.h > begins + 0.065 * scene.figures[0]!.height) wrong.push(`${room} on a ${size}: ${k.pic}`); }
    }
  }
  expect(wrong).toEqual([]);
});

// The second of two old shells was nowhere on the page, though the cards used it, and first (23).
it("every page of them stands on the smallest phone, with the number of each of her old shells", () => {
  for (const room of ROOMS) expect([...draw(open(moulted(room)), "small").matchAll(/data-region="cast"[^>]*aria-label="[^"]*?(\d+)/g)].map((m) => m[1]), room).toEqual(["12", "13"]);
});

// The sign over the foe said 4 and its note "9, 4 times"; the Headsman's said one sentence at both ends of one tip; another ran to 245 letters (23, 24).
it("what a foe's signs say is short, once, and begins with the number that stands there", () => {
  const wrong = new Set<string>();
  for (const { at, enc } of SEEN) for (const e of enc.enemies) {
    const chips = over(e, enc)?.chips ?? [], plate = enemyPlate(e, null, false, [], enc), marks = traitChips(e), all = marks.flatMap((c) => (c.glyph === "next" ? [] : c.tip.split(/(?<=[.!?])\s+/)));
    for (const c of chips.filter((x) => x.glyph === "hit")) {
      const says = c.tip.slice(e.intent!.name.length + 2);
      if (!new RegExp(`^${c.n} damage${c.times > 1 ? `, ${c.times} times` : ""}\\b`).test(says) || !(plate.tip ?? "").includes(says)) wrong.add(`${at}, ${e.name}: ${c.n} x${c.times} and "${c.tip}"`);
    }
    for (const x of all) if (all.indexOf(x) !== all.lastIndexOf(x)) wrong.add(`${e.name}, twice: ${x}`);
    for (const { glyph, tip } of toldOf(plate)) if (tip === "" || tip.length > 200) wrong.add(`${e.name}, ${glyph}: "${tip}"`);
  }
  expect([...wrong]).toEqual([]);
});

// The Dor rolled its ball back under the sign of a moult (24); a candle stood for two things, and so did a beetle on its back (23).
it("every sign is painted, is no other's, and is in the wiki's key", () => {
  // The wiki keeps the last fight to itself.
  const told = SEEN.filter(({ room }) => !(LOYS as readonly string[]).includes(room)).map(({ enc }) => enc), { feet, over: heads } = signs.met(told), key = new Set([...feet, ...heads, ...signs.hers(), ...signs.margin(), ...signs.counters()].map((r) => paintOf(r.glyph)));
  const seen = (encs: readonly EncounterView[]) => encs.flatMap((enc) => enc.enemies.flatMap((e) => [...traitChips(e), ...(over(e, enc)?.chips ?? [])].map((c) => c.glyph)));
  // One without a sign of its own gets the plain mark or the moult's.
  expect([...new Set([...seen(SEEN.map(({ enc }) => enc)), ...DEED_SIGNS])].filter((id) => glyphs[id]?.svg.includes('data-sign="paint"') !== true || id === "act" || id === "moult")).toEqual([]);
  expect([...new Set(seen(told))].filter((id) => !key.has(paintOf(id)))).toEqual([]);
  // The nippers of a foe that takes limbs are the limbs it takes.
  const all = [...new Set([...MARKED, "lies", "winds", "still", "hit", "guard", "cast", "stand", "limb"])];
  expect(all.filter((id) => id !== "nips" && all.some((x) => x !== id && x !== "nips" && paintOf(x) === paintOf(id)))).toEqual([]);
});

/** All that can wait on her at once, and her limb and her grip on the first foe. Each lies there from a card, a jar or a relic. */
function owing(room: string): Tried {
  const state = fight(room, { relics: ["bed", "hinge", "shoehorn"], hp: 900 }), { player, enemies, mech } = encOf(state), foe = enemies[0]!.uid;
  player.block = 0;
  Object.assign((mech as unknown as { moult: object }).moult, { due: 7, owed: 8, chin: true, tight: 3, eyes: 9, wind: 4, bets: [5], again: 1, twice: 1, slip: 2, decoys: [1], better: 1, roped: 1, stand: { hp: 13, of: 15 }, boundless: true, moultsNow: 1, grips: [{ foe, n: 6 }], held: [{ foe, n: 5, more: 0, card: 0 }] });
  return client.engine.observe(state) as Tried;
}
// What waits on her and what a moult costs in health stood on the page alone, where it is pointed at, and those who judge how hard the game is read the fight
// as text (25; the owner, BRIEF 5.174).
it("whoever reads the fight as text is told what every sign at her and at a foe says, and what is on Moult", () => {
  const wrong = new Set<string>(), met = new Set<string>();
  for (const o of [...SEEN.map((x) => x.o), ...["a1_sextons", LOYS[0]!].map(owing)]) {
    const enc = encounterOf(o)!, text = renderObservation(o, { viewsSaid: true });
    // What the statuses mean the players are told as words of the game, and how many cards are left to play as "24 of 30".
    const signs = [...heroPlate(o, enc, null, o.run.hp).statuses, ...enc.enemies.flatMap((e) => [...enemyPlate(e, null, false, [], enc).statuses])].filter((c) => c.glyph !== "deck" && !game.statuses!.some((x) => x.id === c.glyph));
    for (const { glyph, tip } of [...signs, { glyph: "moult", tip: climbWords(viewOf(enc)!, { then: null, hit: undefined }) }]) {
      met.add(glyph);
      // A foe's rule and how it stands are one note on the page, and two in the text.
      for (const says of tip.split(/(?<=[.!?])\s+/)) if (!text.includes(says.replace(/\.$/, ""))) wrong.add(`${glyph}: ${says}`);
    }
  }
  expect([...wrong]).toEqual([]);
  expect([...signs.hers().map((r) => r.glyph), "worst", "sewn", "scratches"].filter((glyph) => glyph !== "deck" && glyph !== "wNext" && glyph !== "openDoor" && !met.has(glyph))).toEqual([]);
});
