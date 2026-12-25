// What the pages of the stops say, without drawing them.

import { existsSync, readdirSync } from "node:fs";
import { expect, test, vi } from "vitest";
import { turns } from "../client/move/pace.ts";
import { fading } from "../client/move/travels.ts";
import { CHART_CSS } from "../client/chart-css.ts";
import { CSS } from "../client/css.ts";
import { DOCK_CSS } from "../client/dock-css.ts";
import { briefOf, linesOf, faceOf, named, piles, saysAt, saysOn } from "../client/face.ts";
import { LEAST, below, letters, lettersOf } from "../client/fit.ts";
import { BOOK_CSS } from "../client/handbook/css.ts";
import { HEADS } from "../client/heads.ts";
import { fresh, letGo, update } from "../client/local.ts";
import { behindOf, bledOf, meetsLast } from "../client/say.ts";
import { startBody } from "../client/start.ts";
import { deedLetters, slipsOf } from "../client/dock.ts";
import { nameOf, nearOf } from "../client/engine.ts";
import { madeBy } from "../client/whose.ts";
import { END } from "../client/words.ts";
import { SIGNALS } from "../content/signals.ts";
import { STARTS } from "../content/starts.ts";
import { PEOPLE } from "../content/people.ts";
import { run } from "../content/index.ts";
import { partsOf, withMaybe } from "../client/her.ts";
import { along, boxPaint, boxPart } from "../client/racks.ts";
import { turnOf } from "../../../packages/shell/src/app/turn.ts";
import type { Part } from "../ship/part.ts";
import { paintOf, plan } from "../ship/plan.ts";
import type { CardInDeck } from "../rules/types.ts";
import { PART_IDS } from "../wiki/pages.ts";
import { tongue } from "../content/game.ts";

// Her list of parts needs the kinds and not the drawing, which wants a browser.
vi.mock("../client/ship.ts", async () => ({ KINDS: (await import("../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));

const start = run.observe(run.newRun({ seed: 3, difficulty: "hard" }));

// 2026-12-22: "Nor does the thrown one." of Norm stood in red, the colour of a price, and is a gift.
test("in red stands what somebody asks for, and nothing else", () => {
  for (const [id, p] of Object.entries(PEOPLE as unknown as Record<string, { fight?: { asks?: unknown }; run?: { asks?: unknown } }>)) expect(linesOf(id).asks !== null, id).toBe(p.fight?.asks !== undefined || p.run?.asks !== undefined);
});

// 2026-12-23: on the phone a dock said what somebody does and left out what they ask for, where both did not fit.
test("at a dock both what somebody does and what they ask for are written, at every size", () => {
  // A page is 900 high at most and grows with its window from there: 1665 wide is a window of 1728 by 934.
  for (const [w, h, phone, least] of [[1665, 900, false, 15.5], [1440, 900, false, 14], [1440, 810, false, 13.5], [844, 390, true, 8.5]] as const) {
    const { cardW, cardH } = slipsOf(w, h, phone);
    for (const id of Object.keys(PEOPLE)) {
      const { gives, asks } = linesOf(id);
      expect(deedLetters({ name: nameOf(id), way: null, text: gives, ...(asks === null ? {} : { foot: asks }) }, cardW, cardH, phone), `${id} at ${w} by ${h}`).toBeGreaterThanOrEqual(least);
    }
  }
});

// 2026-12-22: "Still Ticking joins us", and nothing said what that was.
test("a part or a person that a signal gives by name can be read before it is taken", () => {
  expect(named([{ v: "heal", n: 3 }, { v: "card", id: "stillTicking" }]).card).toEqual({ id: "stillTicking", level: 0, way: null });
  for (const s of Object.values(SIGNALS)) for (const { gain } of s.choices) for (const u of gain) if (u.v === "card" || u.v === "gain") expect(Object.keys(named([u]))).toHaveLength(1);
});

// Players two, three and four, 2026-12-22: the small cards had no words, and every one had to be pointed at. Then they had words of ten pixels
// (2026-12-23): now a part says its short rule where the whole has no room in letters that are read.
test("the parts of a long run say what they do on the pages of many parts, in letters that are read", () => {
  const ids = ["palm", "sling", "seam", "hug", "nip", "boa", "kettleLid", "teaUrn", "coldHands", "dogLead", "letterbox", "niceGun", "tinOpener", "sorryGun", "coatHooks", "bilgePump", "stillTicking", "captainsChair"];
  const cards = ids.map((id, i) => ({ id, way: i % 2 === 0 ? null : ("own" as const) }));
  for (const [w, h] of [[1555, 816], [1330, 816]] as const) {
    const table = below(cards.map(faceOf), cards.map(briefOf), w, h, 12, [369, 324, 279, 243]);
    expect(table.size, `${w} wide`).toBeGreaterThanOrEqual(LEAST);
    for (const c of cards) expect(saysOn(table, c)?.size ?? 0, c.id).toBeGreaterThanOrEqual(LEAST);
  }
});
const every = PART_IDS.flatMap((id) => ([null, "own", "metal"] as const).map((way) => ({ id, way }))), everyFace = every.map(faceOf);
// Players four and five, 2026-12-22: Tantrum's card lost its last line, and Nip's strip, and that of the Twin Lance.
test("the words of every part, in every way, stand on every card and strip that shows them", () => {
  const cut = (fits: (c: (typeof every)[number]) => boolean): string[] => every.filter((c) => !fits(c)).map((c) => `${c.id}: ${c.way}`);
  // The strips at the foot, at their widest in a window of 1728 and in one of 1440; a card of its own and one beside the pointer.
  for (const [w, least] of [[580, LEAST], [473, 13]] as const) expect(cut((c) => { const f = faceOf(c); return lettersOf(f, w - (f.places > 1 ? 62 + 17 * f.places : 62) - 24, 70) >= least; }), `a strip ${w} wide`).toEqual([]);
  for (const [w, h] of [[300, 393], [250, 355], [430, 256]] as const) expect(cut((c) => letters(faceOf(c), w, h, LEAST, LEAST) > 0), `${w} by ${h}`).toEqual([]);
  // Smaller ones say it short where they must, and the whole of it comes up beside them.
  const { cardW, cardH } = slipsOf(1665, 900, false);
  for (const [w, h] of [[226, 256], [190, 260], [162, 217], [cardW, cardH]] as const) expect(cut((c) => (saysAt(c, w, h, 16.5)?.size ?? 0) >= LEAST), `${w} by ${h}`).toEqual([]);
});
// 2026-12-23: 468 of 840 words on thirteen pages were under 16 pixels high at 1728 by 934.
test("no rule for a desk sets words smaller than the least that is read", () => {
  for (const [name, css] of Object.entries({ CSS, DOCK_CSS, CHART_CSS, BOOK_CSS })) {
    const desk = css.replace(/\/\*[^]*?\*\//g, "").split("\n").filter((l) => !/^\s*@(?:media|container)/.test(l)).join("\n");
    const under = [...desk.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter(([, on = ""]) => !on.includes('data-form="phone"')).flatMap(([, on = "", says = ""]) => [...says.matchAll(/font(?:-size)?: (?:[a-z]+ )?(?:\d+ )?([\d.]+)px/g)].filter((m) => Number(m[1]) > 1 && Number(m[1]) < LEAST).map((m) => `${on.trim()} ${m[1]}`));
    expect(under, name).toEqual([]);
  }
});
// In letters of 14 it takes a line more, as the browser drew it, and the last of its words lay under the edge.
test("the Twin Lance on a small card is written small enough for all of its lines", () => {
  const it = everyFace.find((f) => f.way === "Answers Blows");
  expect(it?.name).toBe("Twin Lance+");
  if (it !== undefined) expect(letters(it, 152, 215, 9)).toBeLessThan(14);
});
test("equal parts lie as one, and apart where going home would leave something else", () => {
  const card = (uid: string, id: string, from: string): CardInDeck => ({ uid, id, level: 0, way: null, from });
  const deck = [card("a", "palm", "start"), card("b", "palm", "start"), card("c", "palm", "port"), card("d", "sling", "start")];
  expect(piles(deck).map((p) => [p.card.uid, p.n])).toEqual([["a", 3], ["d", 1]]);
  expect(piles(deck, (c) => c.from).map((p) => [p.card.uid, p.n])).toEqual([["a", 2], ["c", 1], ["d", 1]]);
});

test("containers that found no rack are told of", () => {
  expect(behindOf([{ e: "behind", n: 2 }, { e: "containers", n: 1, why: "fight" }])).toBe(2);
  expect(behindOf([{ e: "containers", n: 1, why: "fight" }])).toBe(0);
});

test("the last ship is shown once, before its fight, and let go of", () => {
  const last = { ...start, act: start.acts };
  expect(meetsLast([{ e: "fightBegun", group: "x", rank: "boss", difficulty: "hard" }], last)).toBe(true);
  expect(meetsLast([{ e: "fightBegun", group: "x", rank: "boss", difficulty: "hard" }], start)).toBe(false);
  expect(meetsLast([{ e: "end", won: true }], last)).toBe(false);
  // The one behind it comes as it falls: no page is between them.
  expect(meetsLast([{ e: "fightWon", group: "x", rank: "boss", difficulty: "hard", turns: 8 }, { e: "fightBegun", group: "y", rank: "boss", difficulty: "hard" }], last)).toBe(false);
  expect(letGo({ ...fresh, meeting: true })?.meeting).toBe(false);
  expect(update({ ...fresh, meeting: true }, { m: "met" }).meeting).toBe(false);
});

// 2026-12-22: "The Big Loud One" lay among the wrecks as an empty card; it had been written before it was drawn.
// What comes off a wreck shows whose it was until it is painted.
test("every part has its picture: one painted for all of it, the sign of whose it was, or one made of her for each of its ways", () => {
  const there = (file: string): boolean => existsSync(new URL(`../${file}.webp`, import.meta.url));
  for (const id of PART_IDS) if (!there(`client/art/organ/${id}`) && madeBy(id) === null) for (const way of ["", "-own", "-metal"]) expect(there(`art/part/${id}${way}`), `${id}${way}`).toBe(true);
});
test("a part says whose it was: ours, or one people's when it is cut off a wreck", () => {
  for (const id of PART_IDS) expect([id, madeBy(id) !== null]).toEqual([id, tongue.card(id, null).family === "taken"]);
});
test("whoever is painted whole has their face found in the picture", () => {
  const painted = new URL("../client/art/whole", import.meta.url);
  for (const file of existsSync(painted) ? readdirSync(painted) : []) expect(Object.keys(HEADS)).toContain(file.replace(".webp", ""));
});

// 2026-12-22: the same two containers were yellow and blue in the top row, and red and green on her side.
test("a container has one colour, on her side and on every page", () => {
  for (const [racks, containers, joined] of [[16, 10, 0], [16, 5, 11], [18, 9, 4], [28, 5, 0]] as const) {
    const parts: Part[] = [
      ...Array.from({ length: joined }, (_, i): Part => ({ id: `card:${i}`, kind: "gland", origin: "grown", at: along(racks - 1 - i, racks) })),
      ...Array.from({ length: containers }, (_, i): Part => ({ id: boxPart(i), kind: "container", origin: "cargo", at: along(i, racks) })),
    ];
    const { crates, placed } = plan(parts, 1, new Map(), false);
    for (let i = 0; i < containers; i++) {
      const crate = crates.find((c) => c.part === placed.find((p) => p.part.id === boxPart(i))?.index);
      if (crate === undefined) throw new Error(`container ${i} of ${racks} racks is not on her`);
      expect([racks, i, boxPaint(i, racks)]).toEqual([racks, i, paintOf(crate)]);
    }
  }
});

// 2026-12-22: "after I took the Davit the hook arm is nowhere to be seen on her". It hung on her far side.
test("an arm somebody chose hangs on the side she shows, before it is taken and after", () => {
  const plain = (n: number) => Array<string>(n).fill("plain");
  const body = (arms: readonly string[]) => ({ racks: 16, containers: 5, deck: [], people: [], arms });
  const near = partsOf(body(plain(1)))[5]?.around;
  for (const arms of [[...plain(5), "davit"], [...plain(5), "davit", "crane"]]) {
    const { parts, look } = withMaybe(body(arms.slice(0, -1)), { is: "arm", kind: arms.at(-1) ?? "" });
    expect(parts.find((p) => p.id === look)?.around, arms.join(" ")).toBe(near);
    for (const p of partsOf(body(arms))) if (p.what !== undefined && p.what !== "plain") expect(p.around, arms.join(" ")).toBe(near);
  }
});

// 2026-12-22: the last page of a lost run said who, and not that 24 blood had run out of her wounds in one turn.
test("a lost run says what its last turn took", () => {
  expect(bledOf([{ t: "wound", rib: 1, n: 9 }, { t: "bleed", rib: 1, n: 15 }, { t: "bleed", rib: 3, n: 9 }])).toBe("You bled 24 on the last turn, out of 2 wounds.");
  expect(bledOf([{ t: "bleed", rib: null, n: 5 }])).toBe("You bled 5 on the last turn.");
  expect(bledOf([])).toBe("");
});
// 2026-12-22: lost to the last ship at 20 of 265, and the page said only who.
test("a boss's fight that is lost says how much of the ship was left", () => {
  const foes = [{ id: "f1", hull: 60, max: 265 }, { id: "f2", hull: 28, max: 28 }];
  expect(nearOf(foes, [{ t: "hurt", id: "f1", left: 41 }, { t: "hurt", id: "f1", left: 20 }, { t: "hurt", id: "f2", left: 3 }])).toEqual({ left: 20, of: 265 });
  expect(nearOf(foes, [])).toEqual({ left: 60, of: 265 });
  expect(END.lostLine("Everything in Its Place", { left: 20, of: 265 })).toBe("Against Everything in Its Place. It had 20 of 265 left.");
  expect(END.lostLine("The Picket", null)).toBe("Against the Picket.");
});
// 2026-12-24: lost to twelve ships that come by threes, the page said that it had 7 of 7 left, which is one of them.
test("a boss that is many ships has so many of them left, with those that have yet to come", () => {
  const kinds = Array.from({ length: 12 }, () => "muster"), foes = [1, 2, 3].map((i) => ({ id: `f${i}`, kind: "muster", hull: 7, max: 7 })), comes = Array.from({ length: 6 }, () => ({ kind: "muster" }));
  expect(nearOf(foes, [{ t: "hurt", id: "f2", left: 0 }, { t: "hurt", id: "f3", left: 2 }], kinds, comes)).toEqual({ left: 8, of: 12, ships: true });
  expect(END.lostLine("The Muster", { left: 8, of: 12, ships: true })).toBe("Against the Muster. It had 8 of 12 ships left.");
});

// 2026-12-23: the title gave her parts names of its own, so at the first press all of her was another's and made anew: she vanished and stood small on the chart.
test("no picture of the page that goes, and of her on it, is laid over the page that comes", () => {
  const turn = (page: string, over: string | null) => turnOf({ turn: turns }, { page: "run", over: null }, { page, over }, "normal");
  expect([turn("title", null), turn("fight", null), turn("reward", null), turn("run", "over:her")]).toEqual([null, null, null, null]);
  expect(turn("run", "drawer:settings")).not.toBeNull();
});
test("she who lies on the title is she who sets out", () => {
  expect(startBody().deck).toEqual(start.deck);
  for (const [way, { parts }] of Object.entries(STARTS)) expect(startBody(parts).deck).toEqual(run.observe(run.newRun({ seed: 3, difficulty: "hard", start: way })).deck);
});

// 2026-12-24: the sky of the page she left drifts for ever, and a browser throws when that is asked to finish: her way stopped in the middle, with the page still shifted.
test("what she leaves behind is ended only where it has an end", () => {
  const lasts = (endTime: number): Animation => ({ effect: { getComputedTiming: () => ({ endTime }) } }) as unknown as Animation, drifts = lasts(Infinity), fades = lasts(300);
  expect(fading({ getAnimations: () => [drifts, fades] })).toEqual([fades]);
});
