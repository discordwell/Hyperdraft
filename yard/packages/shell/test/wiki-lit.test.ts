// The page under the open wiki, for a game with the wiki's frame: what of it is lit and as what, the names written on it, where an
// answer stands beside a thing, and where the page itself stands meanwhile.

import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { noEntries } from "../../wiki/src/entries.ts";
import { ENTRIES } from "../src/wiki/entries.ts";
import { stepAmong } from "../src/wiki/frame/Frame.tsx";
import { besides, sheetAt } from "../src/wiki/frame/Peek.tsx";
import type { Name } from "../src/wiki/frame/Table.tsx";
import { namedAs, namesAt, readingOrder, tagOf } from "../src/wiki/frame/Table.tsx";
import { litNow, onLit, opensAt, readAnew } from "../src/wiki/Framed.tsx";
import type { LitKind, LitThing } from "../src/wiki/lit.ts";
import * as lit from "../src/wiki/lit.ts";
import { kindOf, readOn } from "../src/wiki/lit-read.ts";
import { entryPages, forgetPages, hasPage, opensPage, setFramed, wantPages } from "../src/wiki/pages.ts";
import type { WikiForm } from "../src/wiki/room.ts";
import { ROOM, railOf, stoodBack, wikiForm } from "../src/wiki/room.ts";

/** What the reading of the page finds, where a test says so. */
const found = vi.hoisted(() => ({ things: null as readonly LitThing[] | null }));
vi.mock("../src/wiki/lit.ts", async (real) => {
  const as = await real<typeof lit>();
  return { ...as, readLit: (...of: Parameters<typeof as.readLit>) => found.things ?? as.readLit(...of) };
});
const { cardsIn, moreLit, pilesIn, standsAt, standsIn, together } = lit;

const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
type Box = ReturnType<typeof box>;
const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inside = (a: Box, room: { readonly w: number; readonly h: number }): boolean => a.x >= 0 && a.y >= 0 && a.x + a.w <= room.w && a.y + a.h <= room.h;
afterEach(() => (vi.unstubAllGlobals(), forgetPages(), (found.things = null)));

describe("the names on the lit page", () => {
  /** Where the names are written, and what is wrong there: one off the page, one on another, one on what is kept clear. */
  const wrong = (names: readonly Name[], keep: readonly Box[], room = { w: 1400, h: 800 }, stops: readonly Box[] = []) => {
    const at = namesAt(names, keep, room, stops).map((p, i) => box(p.x, p.y, names[i]!.w, names[i]!.h)), clear = [...keep, ...names.flatMap((n) => n.reads ?? [])];
    return { at, wrong: at.flatMap((a, i) => [...(inside(a, room) ? [] : [`${i} is off the page`]), ...at.flatMap((b, j) => (j > i && meets(a, b) ? [`${i} is on ${j}`] : [])), ...clear.flatMap((k, j) => (meets(a, k) ? [`${i} is on what is kept ${j}`] : []))]) };
  };

  // Regressions (2026-12-24, five games): a name lay over a hand's card, a plate's first small sign, the number it names, the count of a cage's bars.
  it.each<[string, readonly Name[], readonly Box[], { w: number; h: number }?]>([
    ["a foe over a hand's card", [{ w: 120, h: 22, of: box(600, 300, 240, 260), seam: 500, foe: true }], [box(560, 555, 208, 200)]],
    ["a foe with signs on its plate's edge", [{ w: 160, h: 26, of: box(600, 300, 240, 260), seam: 500, foe: true }], [box(560, 555, 208, 200), box(612, 484, 30, 30), box(560, 250, 320, 44)]],
    ["two things close together", [300, 360].map((x) => ({ w: 130, h: 22, of: box(x, 300, 100, 80), foe: false })), []],
    ["a phone's figures over a row of plates", [box(335, 200, 47, 47), box(427, 200, 47, 47), box(513, 200, 84, 47)].map((of, i) => ({ w: i === 2 ? 125 : 95, h: 17, of, foe: true })), [205, 337, 470].map((x) => box(x, 250, 128, 21))],
    ["two rows with their numbers", [150, 214].map((y) => ({ w: 34, h: 25, of: box(170, y, 170, 62), reads: [box(230, y + 4, 60, 54)], foe: false })), []],
    ["a cage with a count on it", [{ w: 33, h: 16, of: box(209, 172, 87, 96), foe: false }], [box(210, 233, 86, 34), box(179, 272, 68, 43), box(249, 272, 68, 43)], { w: 667, h: 331 }],
    ["a foe at the page's corner", [{ w: 200, h: 22, of: box(-20, 770, 60, 60), foe: true }], []],
  ])("cover nothing that is read, stay on the page and at their thing: %s", (_, names, keep, room) => {
    const { at, wrong: bad } = wrong(names, keep, room);
    expect(bad).toEqual([]);
    at.forEach((a, i) => expect(meets(box(a.x - 30, a.y - 30, a.w + 60, a.h + 60), names[i]!.of)).toBe(true));
  });

  // Two games' maps in Act 1 as they were lit on 2026-12-24, in px as drawn, on a desk and two phones. For each thing: where it leads, its name, the stop it is,
  // what it is where it is none, what can be read on it, its box and how large its name is written.
  type Row = readonly [to: string, name: string, stop: string, kind: LitKind, says: string, x: number, y: number, w: number, h: number, tagW: number, tagH: number];
  type RunMap = { readonly game: string; readonly form: "desk" | "phone" | "small"; readonly k: number; readonly room: readonly [number, number]; readonly things: readonly Row[] };
  const MAPS = JSON.parse(readFileSync(new URL("./fixture/lit-maps.json", import.meta.url), "utf8")) as readonly RunMap[];

  // Regression (the coordinator, 2026-12-24): on a phone no stop said what it is but the foes', one of those three times; on the desk a name lay over the sign of the stop under it.
  it.each(MAPS.map((m) => [`${m.game}, ${m.form}`, m] as const))("say on a run's map what each stop is, once, and cover no stop's sign: %s", (_, { form, k, room, things }) => {
    const seen = new Set<string>();
    const all = things.map(([to, name, stop, was, says, x, y, w, h, tagW, tagH], i) => {
      const kind = stop === "" && !to.startsWith("e:") ? was : kindOf({ to, w: w / k, h: h / k, face: false, stop: stop !== "", fights: false }, form === "desk" ? "desk" : "phone"), as = namedAs({ to, kind }, i);
      const tag = tagOf({ to, kind, wears: says }, name, seen.has(as), undefined);
      seen.add(as);
      return { name, stop, kind, says, of: box(x, y, w, h), tag, w: tagW, h: tagH };
    });
    const tags = all.filter((t) => t.tag !== null).sort((a, b) => Number(b.kind === "foe") - Number(a.kind === "foe")), stops = all.filter((t) => t.stop !== "");
    expect(all.filter((t) => (t.stop !== "" || t.kind === "foe") && !t.says.includes(t.name) && !tags.some((n) => n.tag === t.name)).map((t) => t.name)).toEqual([]);
    expect(new Set(tags.map((t) => t.tag)).size).toBe(tags.length);
    // Where the stops stand close their edges are all the room there is: a sign is the middle of its stop.
    const signs = stops.map(({ of: { x, y, w, h } }) => box(x + 0.15 * w, y + 0.15 * h, 0.7 * w, 0.7 * h)), names = tags.map((t) => ({ w: t.w, h: t.h, of: t.of, foe: t.kind === "foe", ...(t.stop === "" ? {} : { stop: true as const }) }));
    const { at, wrong: bad } = wrong(names, [], { w: room[0], h: room[1] }, stops.map((t) => t.of));
    expect([bad, at.flatMap((a, i) => signs.flatMap((s, j) => (meets(a, s) ? [`${tags[i]!.tag} over ${stops[j]!.name}`] : [])))]).toEqual([[], []]);
  });

  it("are written on what does not say it itself, once for each foe and each kind of thing", () => {
    const named = (kind: LitKind, name: string, wears = "", again = false) => tagOf({ to: "x:1", kind, wears }, name, again, undefined) === name;
    expect([named("thing", "Locomotive"), named("thing", "Health", "75 / 80"), named("foe", "Heeler", "In the way 39")]).toEqual([true, true, true]);
    expect([named("thing", "Locomotive", "", true), named("thing", "End turn", "END TURN 3"), named("thing", "Shop", "Remove a card 75"), named("card", "Brace"), named("sign", "Block")]).toEqual([false, false, false, false, false]);
    // Regression (2026-12-24, on a phone): a foe's plate stands apart from its figure there, and each of three foes was named twice.
    const things = ["e2", "e3", "e2", undefined, undefined].map((who) => ({ to: "e:model", kind: "foe" as const, ...(who === undefined ? {} : { who }) }));
    expect(new Set(things.map(namedAs)).size).toBe(4);
  });

  // Regression: the office's bed, lamp and deck were lit with no name, for a label nobody sees until he points there was taken for one.
  it("are missing only where the thing's own words can be seen", () => {
    const text = (textContent: string) => ({ nodeType: 3, textContent }), part = (opacity: string, ...childNodes: readonly object[]) => ({ nodeType: 1, opacity, childNodes, getBoundingClientRect: () => ({ width: 40 }) });
    vi.stubGlobal("getComputedStyle", (e: { readonly opacity: string }) => ({ opacity: e.opacity }));
    expect(["0", "1"].map((label) => readOn(part("1", part(label, text("REST")), part("1", text("$75"))) as unknown as Element))).toEqual(["$75", "REST $75"]);
  });

  it("are gone through by the keys as one reads", () => {
    expect(readingOrder([box(500, 400, 50, 50), null, box(10, 12, 50, 50), box(300, 20, 50, 50), box(20, 410, 50, 50)])).toEqual([2, 3, 4, 0]);
  });
});

describe("an answer beside a thing", () => {
  // Regression (on a phone, 2026-12-24): a foe's answer lay under the deck, the map and the wiki's own sign, and "12 health" could not be read.
  it("hides neither the thing nor lies under the signs in the corner, on a desk and on a phone", () => {
    const desk = { w: 1400, h: 800 }, phone = { w: 844, h: 390 }, corner = { w: 196, h: 40 };
    const cases = [
      ...[box(400, 200, 240, 260), box(1100, 200, 240, 260), box(400, 100, 60, 24), box(400, 700, 60, 24)].map((near) => ({ near, size: { w: 300, h: 240 }, room: desk })),
      ...[box(487, 95, 90, 36), box(673, 95, 90, 36), box(647, 232, 145, 38), box(600, 80, 130, 150), box(700, 300, 40, 40)].map((near) => ({ near, size: { w: 340, h: 370 }, room: phone })),
      ...[box(660, 60, 60, 24), box(700, 6, 60, 60)].map((near, i) => ({ near, size: { w: 200, h: i === 0 ? 90 : 300 }, room: phone })),
    ];
    for (const { near, size, room } of cases) {
      const at = { ...besides(near, size, room, corner), ...size };
      expect([inside(at, room), meets(at, near), meets(at, box(room.w - corner.w, 0, corner.w, corner.h))], JSON.stringify(near)).toEqual([true, false, false]);
    }
  });

  it("is a sheet on a phone held upright, on the foot or hung from the line, where the thing stays in sight", () => {
    const phone = { w: 390, h: 844 }, { line, foot } = ROOM.tall;
    for (const [near, high] of [[box(40, 200, 120, 150), 300], [box(40, 620, 70, 120), 300], [box(40, 200, 120, 200), 700]] as const) {
      const { y, most } = sheetAt(near, high, phone), h = Math.min(high, most);
      expect([y >= line, y + h <= phone.h - foot, meets(box(0, y, phone.w, h), near)], JSON.stringify(near)).toEqual([true, true, false]);
    }
  });
});

describe("the page under the wiki", () => {
  // Regression (a stranger on a phone, 2026-12-24): the names on the shelf stayed small at the largest text, for the longest of them filled it.
  it("stands whole beside the shelf, or between the line and the foot, and small while something is read, at every size of the words", () => {
    const boxes: readonly (readonly [WikiForm, { w: number; h: number }])[] = [["desk", { w: 1440, h: 900 }], ["phone", { w: 844, h: 390 }], ["tall", { w: 390, h: 844 }]];
    for (const [form, room] of boxes) {
      const as = form === "tall" ? "phone" : form;
      expect(wikiForm(room, as)).toBe(form);
      const rails = [null, "largest"].map((text) => {
        vi.stubGlobal("document", { documentElement: { getAttribute: () => text } });
        const drawn = ({ x, y, k }: { x: number; y: number; k: number }) => box(x, y, room.w * k, room.h * k), table = drawn(stoodBack("table", room, as)), small = drawn(stoodBack("rail", room, as));
        expect([inside(table, room), inside(small, room), small.w < table.w / 2], `${form} ${text}`).toEqual([true, true, true]);
        if (form === "tall") expect([table.y >= ROOM.tall.line, table.y + table.h <= room.h - ROOM.tall.foot, small.y >= room.h - ROOM.tall.foot]).toEqual([true, true, true]);
        else expect([table.x >= railOf(form), small.x + small.w <= railOf(form)], `${form} ${text}`).toEqual([true, true]);
        return railOf(form);
      });
      if (form !== "tall") expect(rails[1]).toBeGreaterThan(rails[0]!);
    }
  });

  const el = (x: number, y: number, w: number, h: number, isConnected = true) => ({ isConnected, getBoundingClientRect: () => ({ left: x, top: y, right: x + w, bottom: y + h, width: w, height: h }) }) as unknown as Element;
  const thing = (to: string, ...parts: readonly Element[]): LitThing => ({ to, kind: "thing", parts: parts.map((p) => [p]), title: "", says: "", wears: "" });

  it("is lit where its things stand, a card that was held up in its row again, and what is gone nowhere", () => {
    const page = { left: 100, top: 50, width: 800 };
    expect(standsAt({ parts: [[el(300, 150, 200, 200)], [el(320, 340, 160, 40)], [el(380, 120, 40, 20)]] }, page, 1600)).toEqual({ x: 400, y: 140, w: 400, h: 520, seam: 580, signs: [box(440, 580, 320, 80), box(560, 140, 80, 40)], main: box(400, 200, 400, 400) });
    expect(standsAt({ parts: [[el(0, 0, 9, 9, false), el(300, 150, 100, 130)]] }, page, 800)).toEqual({ x: 200, y: 100, w: 100, h: 130 });
    expect(standsAt({ parts: [[el(0, 0, 9, 9, false)]] }, page, 800)).toBeNull();
    // The numbers in a thing's box are its own.
    const at = (left: number, top: number, width: number, height: number) => ({ r: { left, top, width, height } }), cage = at(209, 172, 87, 96), plate = at(210, 233, 86, 34);
    expect(standsIn(cage.r, [cage, plate, at(359, 233, 114, 34)])).toEqual([plate]);
  });

  it("has a figure and the plate at its feet for one, and two foes beside each other for two", () => {
    const edges = (x: number, y: number, w: number, h: number) => ({ left: x, top: y, right: x + w, bottom: y + h, width: w }), figure = edges(0, 0, 200, 200);
    expect([edges(20, 210, 160, 40), edges(20, 260, 160, 40), edges(210, 0, 200, 200)].map((other) => together(figure, other, 24))).toEqual([true, false, false]);
  });

  // Regression (2026-12-24, one game's lead): what came to the page after the wiki had opened over it stayed dark.
  it("lights what comes to it, each thing by the number it had, and is the same where nothing came", () => {
    const [plate, figure, card, sign] = [1, 2, 3, 4].map((n) => el(n, 0, 9, 9)) as [Element, Element, Element, Element];
    const was = [thing("e:wolf", plate), thing("c:brace", card)], now = [thing("e:wolf", figure, plate), thing("t:burn", sign)];
    expect(moreLit(was, [thing("c:brace", card), thing("e:wolf", plate)])).toBe(was);
    expect(moreLit(was, now)).toEqual([now[0], was[1], now[1]]);
    expect(moreLit([thing("e:wolf", plate)], [thing("e:wolf", figure), thing("e:wolf", plate)]).map((t) => t.parts[0]![0])).toEqual([plate, figure]);
  });

  // Regression (one game's lead, 2026-12-24): with the text made larger under it the light stayed where the things had stood, over a number beside them.
  it("is lit where its things stand once it is laid out anew", () => {
    vi.stubGlobal("document", { querySelector: () => ({}) });
    const sign = el(0, 0, 9, 9), at = (y: number) => ({ ...thing("t:block", sign), of: box(0, y, 20, 20) }) as LitThing, run = { obs: null, form: "phone" } as const, heard = vi.fn(), end = onLit(heard);
    const reads = (things: readonly LitThing[], anew: () => unknown) => (found.things = things, anew(), litNow());
    expect([reads([at(10)], () => opensAt(null, run)), reads([at(34)], () => readAnew(run)), heard.mock.calls.length]).toEqual([[at(10)], [at(34)], 1]);
    end();
  });
});

describe("the cards on a page", () => {
  const card = (uid: number, id: string, tier = 0) => ({ uid, card: id, name: id.toUpperCase(), tier, ...(tier > 0 ? { upgraded: true } : {}) });

  // Regression (2026-12-24): a game deals its cards at tier 1, and the wiki showed the hand as if each card were raised once.
  it("are read with the face they have there, in a game that counts its tiers from 1 too", () => {
    const obs = { run: { deck: [card(3, "brace", 1), card(4, "graze")] }, screen: { inner: { hand: [card(3, "brace", 1)], enemies: [{ uid: 1, enemy: "corgi" }] } } };
    expect([...cardsIn(obs)].map(([uid, c]) => [uid, c.id, c.tier, c.upgraded])).toEqual([["3", "brace", 1, true], ["4", "graze", 0, false]]);
    const from = (first: number) => [0, 1, 2, 3].map((n) => ({ tier: first + n }));
    expect([[1, 1], [1, 4], [0, 0], [0, 1]].map(([first, tier]) => stepAmong(from(first!), { upgraded: false, tier: tier! }))).toEqual([0, 3, 0, 1]);
  });

  it("lie in the piles the game lets one look into, never in the order they are drawn, and no pile is guessed at", () => {
    const deck = [card(1, "wall"), card(2, "graze"), card(3, "brace", 1), card(4, "brace"), card(5, "bite")];
    const piles = (screen: object, names: Readonly<Record<string, string>> = { deck: "Deck", draw: "Draw pile", discard: "Discard pile" }) =>
      pilesIn({ run: { deck }, screen: { view: "encounter", hand: [card(5, "bite")], window: [card(1, "wall")], unseenCount: 2, discard: [card(3, "brace", 1)], exhausted: [], habits: [], ...screen } }, names).map((p) => [p.name, p.things.map((t) => t.to)]);
    expect(piles({})).toEqual([["Draw pile", ["c:brace", "c:graze", "c:wall"]], ["Discard pile", ["c:brace"]]]);
    // A card is out of the fight in a way nobody tells of here.
    expect(piles({ unseenCount: 1 })).toEqual([["Discard pile", ["c:brace"]]]);
    expect([piles({}, { deck: "Deck" }), piles({ view: "map" })]).toEqual([[], []]);
  });
});

describe("what has a page", () => {
  // Regressions (two games in the frame, 2026-12-24): the entries came behind the title before anything asked for the pages, and the page the wiki opened on had its
  // words lit and its cards and foes dark; and a press on one before they were here did nothing.
  it("is known as the entries come, whoever asked for them, and a press before that waits for them", async () => {
    vi.stubGlobal("document", { baseURI: "http://x/" });
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ ...noEntries({ id: "x", title: "X" }), cards: [{ id: "wall", name: "Wall", kind: "Skill", tiers: [{ text: "Gain 5." }] }] })));
    setFramed(true);
    expect([hasPage("c:wall"), opensPage("c:wall")]).toEqual([false, true]);
    await ENTRIES.want();
    wantPages();
    expect([hasPage("c:wall"), opensPage("c:wall"), opensPage("c:door")]).toEqual([true, true, false]);
  });

  // Regression (2026-12-24): a sign that leads to a rule's page, which another entry tells now, lay in the dark.
  it("is also what another entry tells now, under its old address, once that one is open", () => {
    const e = { ...noEntries({ id: "x", title: "X" }), words: [{ id: "carriage", name: "Carriage", short: "It carries." }, { id: "late", name: "Late", short: "Later.", waits: { unsaid: true as const, act: 3 } }], moved: { "u:car-hit": "t:carriage", "u:late": "t:late" } as const };
    const { ids } = entryPages(e, { act: 1, met: new Set() });
    expect([ids.has("u:car-hit"), ids.has("u:late")]).toEqual([true, false]);
  });
});
