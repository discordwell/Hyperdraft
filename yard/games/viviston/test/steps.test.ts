// What a card shows of itself: the words on it that open, and the steps it plays.

import { describe, expect, test, vi } from "vitest";
import { bits, meaning, OPENS } from "../client/steps/explain.ts";
import { momentOf } from "../client/steps/moment.ts";
import { alone, stand, ups, written } from "../client/steps/place.ts";
import type { Frame } from "../client/steps/play.ts";
import { steps, stepsNow } from "../client/steps/play.ts";
import type { Role } from "../client/steps/scenes.ts";
import { SCENES } from "../client/steps/scenes.ts";
import { beside, past } from "../client/steps/where.ts";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { KINDS } from "../content/foes.ts";
import { PEOPLE } from "../content/people.ts";
import { tongue } from "../content/game.ts";
import { PART_IDS } from "../wiki/pages.ts";
import { ask, board, events, press, stowKey } from "./board.ts";

vi.mock("../client/ship.ts", async () => ({ KINDS: (await import("../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));

/** Every text that stands on a card, with whose it is. */
const texts: readonly (readonly [string, string])[] = [
  ...PART_IDS.flatMap((id) => ([null, "own", "metal"] as const).map((way) => [`${id} ${way}`, tongue.card(id, way).text] as const)),
  ...Object.keys(PEOPLE).map((id) => [id, tongue.personWords(id)] as const),
  ...Object.entries(KINDS).map(([id, k]) => [id, k.text] as const),
];

// Asked for so by the lead, 2026-12-23: ten readers of the bare cards could not say what "caught" is, nor how it differs from "held".
describe("held and caught", () => {
  test("open wherever they stand on a card, and say what they are", () => {
    let n = 0;
    for (const [whose, text] of texts) for (const word of ["held", "caught"] as const) {
      const stands = text.match(new RegExp(`\\b${word}\\b`, "gi"))?.length ?? 0;
      n += stands;
      expect(bits(text).filter((b) => b.word === word && b.text.toLowerCase() === word).length, `${whose}: ${text}`).toBe(stands);
    }
    expect(n).toBeGreaterThan(20);
    for (const word of ["held", "caught"]) expect(meaning(word)?.says).toBeTruthy();
    expect(meaning("held")?.says).not.toBe(meaning("caught")?.says);
  });
  // A player pointed at "wreck" on two cards, and nothing opened: the wiki has it among the words of the way, not of the fight (2026-12-23).
  test("every word that is marked on a card opens, and says something", () => {
    const seen = new Set<string>();
    for (const [whose, text] of texts) for (const { word } of bits(text)) if (word !== null) { seen.add(word); expect(meaning(word)?.says, `${word} on ${whose}`).toBeTruthy(); }
    for (const word of OPENS) expect(meaning(word)?.says, word).toBeTruthy();
    expect(seen).toContain("wreck");
  });
  test("a card's text is the same with its words marked", () => {
    for (const [, text] of texts) expect(bits(text).map((b) => b.text).join("")).toBe(text);
  });
  test("in a fight they say the numbers of the moment", () => {
    const s = press(board({ hand: ["palm:3", "palm:2", "palm"], foes: [{ kind: "picket", pull: 9 }, { kind: "cutter", pull: 5 }], wounds: { 1: 4 } }), "grab:a0:f2", "grab:a1:f2", "grab:a2:w1");
    const now = momentOf(rules, s as unknown as Fight);
    const caught = now("caught"), held = now("held");
    expect(caught[0]).toMatch(/grip 5 of pull 5, caught/);
    expect(caught[1]).toMatch(/grip 0 of pull 9\./);
    expect(held).toHaveLength(2);
    expect(held[0]).toMatch(/2 hands/);
    expect(held[1]).toMatch(/1 hand /);
  });
  test("what opens covers nothing of the card it is about", () => {
    const page = { w: 1280, h: 720 }, card = { left: 498, top: 618, right: 798, bottom: 711 }, word = { left: 613, top: 657, right: 645, bottom: 677 };
    const at = past(word, card, 170, 64, page);
    expect(at.y + 64).toBeLessThanOrEqual(card.top);
    // On a card as tall as half the page it stands by its word.
    const tall = { left: 57, top: 288, right: 429, bottom: 616 }, by = past({ ...word, left: 200, right: 240, top: 440, bottom: 460 }, tall, 300, 90, page);
    expect(by.y).toBeGreaterThanOrEqual(460);
    expect(by.y).toBeLessThan(480);
  });
  test("what a word means is whole in the window, off the word itself and off what is pressed beside it, wherever the word stands", () => {
    // At 1280 x 692 the meaning of a word at the foot of the page had no room under it and was pushed up over it (asked for so, 2026-12-23).
    type Box = { left: number; top: number; right: number; bottom: number };
    const cut = (at: { x: number; y: number }, w: number, h: number, b: Box): boolean => at.x < b.right && b.left < at.x + w && at.y < b.bottom && b.top < at.y + h;
    let pressed = 0;
    for (const [pw, ph] of [[1280, 692], [1728, 934], [1920, 1080]] as const) {
      const page = { w: pw, h: ph };
      for (const [w, h] of [[170, 64], [300, 110], [360, 190], [480, 260]] as const) for (let x = 10; x < pw - 90; x += 118) for (let y = 6; y < ph - 24; y += 47) {
        const word: Box = { left: x, top: y, right: x + 70, bottom: y + 20 }, second: Box = { left: Math.max(10, x - 160), top: y + 22, right: Math.max(10, x - 160) + 60, bottom: y + 42 };
        const button: Box = { left: x - 30, top: y - 60, right: x + 110, bottom: y - 14 }, tall: Box = { left: x - 60, top: Math.max(0, y - 210), right: x + 130, bottom: Math.min(ph, y + 180) };
        for (const [what, card, read, all] of [["alone", null, [], [word]], ["in two lines", null, [], y + 42 < ph ? [word, second] : [word]], ["a button over it", null, [button], [word]], ["on a tall card", tall, [], [word]]] as const) {
          const at = past(word, card, w, h, page, read, null, all), where = `${pw}x${ph}, ${w}x${h}, ${what}, at ${x},${y}`;
          if (at.x < 0 || at.y < 0 || at.x + w > pw || at.y + h > ph) expect.fail(`${where}: outside`);
          for (const b of all) if (cut(at, w, h, b)) expect.fail(`${where}: over its word`);
          for (const b of read) { pressed++; if (cut(at, w, h, b)) expect.fail(`${where}: over the button`); }
        }
      }
    }
    expect(pressed).toBeGreaterThan(1000);
  });
  test("what opens lies on no heading, no other card and nobody's face while there is room for it", () => {
    const page = { w: 1728, h: 934 }, cut = (at: { x: number; y: number }, w: number, h: number, b: { left: number; top: number; right: number; bottom: number }): boolean => at.x < b.right && b.left < at.x + w && at.y < b.bottom && b.top < at.y + h;
    // Three people side by side under one line of words, their names under them.
    const people = [280, 800, 1290].map((x) => ({ left: x, top: 180, right: x + 180, bottom: 620 })), names = people.map((q) => ({ left: q.left - 120, top: 630, right: q.left + 300, bottom: 800 })), head = { left: 640, top: 90, right: 1090, bottom: 165 };
    for (const [i, one] of people.entries()) {
      const read = [head, ...names, ...people.filter((q) => q !== one)], wide = beside(one, 478, 168, page, null, read), tall = beside(one, 172, 430, page, null, read);
      expect(tall.covers, `${i}`).toBe(0);
      for (const b of [...read, one]) expect(cut(tall, 172, 430, b), `${i}`).toBe(false);
      expect(wide.covers === 0, `${i}`).toBe([...read].every((b) => !cut(wide, 478, 168, b)));
    }
    // Three cards under the name of their wreck: the one at its end, and the one right under it.
    const wreck = { left: 412, top: 466, right: 598, bottom: 486 }, title = { left: 620, top: 66, right: 1110, bottom: 130 }, cards = [160, 392, 632].map((x) => ({ left: x, top: 494, right: x + 210, bottom: 764 }));
    for (const one of cards) expect(beside(one, 478, 156, page, null, [wreck, title, ...cards.filter((q) => q !== one)]).covers, `${one.left}`).toBe(0);
    // The heading of a slip stands right over the card on it.
    const card = { left: 970, top: 710, right: 1210, bottom: 810 }, word = { left: 1100, top: 752, right: 1160, bottom: 768 }, slip = { left: 990, top: 680, right: 1120, bottom: 705 };
    expect(cut(past(word, card, 164, 56, page), 164, 56, slip)).toBe(true);
    const at = past(word, card, 164, 56, page, [slip, { left: 970, top: 820, right: 1210, bottom: 860 }]);
    expect(cut(at, 164, 56, slip) || cut(at, 164, 56, card)).toBe(false);
    // Under the cards of a wreck lie its buttons and what the card can grow into: as narrow as the card, a meaning lies on the card's own picture.
    const [left, own, right] = cards, name = { left: 412, top: 600, right: 580, bottom: 622 }, buttons = { left: 340, top: 777, right: 665, bottom: 818 }, grows = { left: 240, top: 830, right: 1140, bottom: 920 };
    if (left === undefined || own === undefined || right === undefined) throw new Error("three cards");
    const near = [wreck, left, right, buttons, grows], said = { left: 480, top: 660, right: 525, bottom: 680 }, on = past(said, own, 210, 92, page, near, { ...own, bottom: name.top });
    expect(on.far).toBeLessThan(past(said, own, 300, 72, page, near, { ...own, bottom: name.top }).far);
    expect(on.covers).toBe(0);
    for (const b of [...near, name]) expect(cut(on, 210, 92, b)).toBe(false);
    // One that is taller than the picture goes past the wreck's name, and stays by its card.
    const far = past(said, own, 210, 162, page, near, { ...own, bottom: name.top });
    expect(far.covers).toBe(0);
    expect(own.top - far.y - 162).toBeLessThan(60);
  });
  test("on her page the steps of a small card leave the large one beside it to be read", () => {
    for (const page of [{ w: 1280, h: 720 }, { w: 1728, h: 934 }]) for (let left = 60; left < page.w - 170; left += 35) for (let top = 330; top < page.h - 110; top += 25) {
      // As her page lays them: at the right of the small one, or at its left where there is no room.
      const small = { left, top, right: left + 104, bottom: top + 104 }, x = left + 114 + 210 < page.w ? left + 114 : left - 220, y = Math.max(60, Math.min(page.h - 298 - 84, top - 104)), large = { left: x, top: y, right: x + 210, bottom: y + 298 };
      const at = beside(small, 478, 168, page, large);
      expect(at.x >= 0 && at.y >= 0 && at.x + 478 <= page.w && at.y + 168 <= page.h).toBe(true);
      expect(at.x + 478 <= large.left || at.x >= large.right || at.y + 168 <= large.top || at.y >= large.bottom, `${page.w}: ${left} ${top}`).toBe(true);
    }
  });
});

const ways = [null, "own", "metal"] as const, played = Object.keys(SCENES).flatMap((card) => ways.map((way) => [card, way] as const));
type Of = (r: Role) => string | undefined;
/** Who is who before the last act and after it (a ship that breaks is a wreck), and the blows that came in it. */
type Turned = { readonly before: ReturnType<typeof board>; readonly after: ReturnType<typeof board>; readonly was: Of; readonly is: Of; readonly came: ((id: string) => number) | null };
/** The same acts on a board of the tests' own, one state for each step, and the one before its last act; null from where the next fight begins. */
function again(card: string, way: "own" | "metal" | null): readonly (Turned | null)[] {
  const { cast, steps: all } = sceneOf(card, way), me = cast.me ?? `${card}${way === null ? "" : `+${way}`}`;
  const others = (["b", "c"] as const).flatMap((r) => cast[r] ?? []), ships = (["f", "g"] as const).filter((r) => cast[r] !== undefined), boxes = (["t", "s", "box"] as const).filter((r) => cast[r] !== undefined);
  const ids = new Map<Role, string>([["me", cast.lies ? `a${others.length}` : "a0"], ...(["b", "c"] as const).filter((r) => cast[r] !== undefined).map((r, i) => [r, `a${i + (cast.lies ? 0 : 1)}`] as [Role, string]), ...ships.map((r, i) => [r, `f${i + 1}`] as [Role, string]), ...boxes.map((r, i) => [r, `c${i}`] as [Role, string]), ["w", cast.w === 0 ? "r4" : "w4"], ["p", `q${cast.p}`], ["q", `q${cast.q}`]]);
  const homes = board({ hand: [], crates: boxes.length }).things.map((x) => x.home ?? 0), at = cast.blow?.at === undefined ? 3 : cast.blow.at === "w" ? 4 : homes[boxes.indexOf(cast.blow.at as "box")] ?? 0;
  let s = board({
    hand: cast.lies ? others : [me, ...others], gone: cast.lies ? [me] : [], crates: boxes.length, people: [cast.p, cast.q].flatMap((q) => q ?? []), deck: cast.deck ? Array.from({ length: 30 }, () => "palm") : [],
    foes: ships.map((r) => ({ hull: cast[r]?.[0] ?? 0, pull: cast[r]?.[1] ?? 0, acts: r === cast.blow?.by ? cast.blow.ns.map((n) => ({ t: "shot", rib: at, n, ...(cast.blow?.blunt === true ? { blunt: true } : {}) })) : [] })).concat(ships.length > 0 ? [] : [{ hull: 99, pull: 99, acts: [] }]),
    ...(cast.w ? { wounds: { 4: cast.w } } : {}), ...(cast.blood === undefined ? {} : { blood: cast.blood }),
  });
  boxes.forEach((r, i) => { const x = s.things[i]; if (x !== undefined) x.n = cast[r] ?? x.n; });
  let before = s, over = false, was = new Map(ids), came: Turned["came"] = null;
  // What she holds stands where the blow will come. Where the scene is about something else, the blow comes where nothing is.
  const aside = () => { if (cast.blow === undefined || cast.blow.at !== undefined) return; const rib = [3, 2, 1, 0].find((r) => ask(s).front(r) === undefined); s = { ...s, foes: s.foes.map((x) => ({ ...x, acts: x.acts.map((a) => ({ ...a, rib })) })) } as typeof s; };
  return all.map(({ acts, now }) => {
    for (const act of acts) {
      over ||= act === "next";
      if (over) return null;
      aside();
      const [verb = "", ...who] = act.split(":") as [string, ...Role[]], key = verb === "stow" ? stowKey(s, ids.get(who[0]!)!) : [verb, ...who.map((r) => (verb === "put" && r === "w" ? 4 : ids.get(r)))].join(":");
      const all = events(s, key) as readonly { t: string; id?: string; by?: string | null; wreck?: string | null }[];
      was = new Map(ids);
      came = verb === "end" ? (id) => all.filter((e) => e.t === "aim" && e.by === id).length : null;
      for (const e of all) if (e.t === "break" && e.wreck) for (const [r, id] of ids) if (id === e.id) ids.set(r, e.wreck);
      before = s;
      s = press(s, key);
      // One that is made anew takes the part of one that is gone.
      for (const e of all) if (e.t === "stow" && e.id && ![...ids.values()].includes(e.id)) { const r = boxes.find((q) => !s.things.some((x) => x.id === ids.get(q))); if (r !== undefined) ids.set(r, e.id); }
      // One that is made, and that nobody plays yet, takes the part that the step says is here.
      for (const e of all) if (e.t === "make" && e.id) { const r = (["box", "s", "t"] as const).find((q) => now?.[q] === "here" && !ids.has(q)); if (r !== undefined) ids.set(r, e.id); }
      if (ids.get("w") === "r4" && (s.wounds[4]?.n ?? 0) > 0) ids.set("w", "w4");
    }
    const here = new Map(ids), then = was;
    return { before, after: s, was: (r: Role) => then.get(r), is: (r: Role) => here.get(r), came };
  });
}
const sceneOf = (card: string, way: "own" | "metal" | null) => { const it = SCENES[card]; if (it === undefined) throw new Error(card); return (way === null ? undefined : it[way]) ?? it.as; };
/** The number the engine has for it. */
const numberOf = (s: ReturnType<typeof board>, id: string | undefined): number | undefined => { const a = s.arms.find((x) => x.id === id); return a === undefined ? s.foes.find((f) => f.id === id)?.hull ?? s.things.find((x) => x.id === id)?.n ?? (id?.[0] === "w" ? s.wounds[Number(id[1])]?.n : undefined) : a.on === null ? a.grip : ask(s).power(a); };

// Asked for by the lead, 2026-12-23: a card that a sentence cannot say shows what it does, and the engine plays it.
describe("the steps of a card", () => {
  test.each(played)("%s %s: three, a few words each, and something happens in every one", (card, way) => {
    const all = steps(card, way);
    expect(all).toHaveLength(3);
    let last = "";
    for (const { says, ...rest } of all ?? []) {
      expect(says.split(" ").length, says).toBeLessThanOrEqual(4);
      const now = JSON.stringify(rest);
      expect(now, says).not.toBe(last);
      last = now;
    }
  });
  test.each(played)("%s %s: every number drawn is the engine's", (card, way) => {
    const all = steps(card, way) ?? [], runs = again(card, way), scene = sceneOf(card, way);
    all.forEach((frame, i) => {
      const run = runs[i], step = scene.steps[i];
      if (run === null || run === undefined || step === undefined) return;
      const { before, after, was, is, came } = run, s = step.during ? before : after, f = ask(s), id = step.during ? was : is;
      for (const b of frame.bodies) {
        if (b.gone) { expect(numberOf(after, is(b.role))).toBeUndefined(); continue; }
        const sum = b.hits.reduce((p, q) => p + q, 0), foe = s.foes.find((x) => x.id === id(b.role)), had = numberOf(before, was(b.role)) ?? 0, has = numberOf(after, was(b.role)) ?? 0;
        // Beside a change stands the number from before it, and the change is what the engine did, or that part of it which the step is about.
        if (b.n !== null) expect(step.during ? b.n : b.n + sum, `${frame.says}: ${b.role}`).toBe(numberOf(s, id(b.role)));
        if (sum !== 0 && numberOf(after, was(b.role)) !== undefined && b.is !== "rib" && foe !== undefined) { if (step.by === undefined && step.since === undefined) expect(sum, `${frame.says}: ${b.role}`).toBe(has - had); else expect(Math.abs(sum)).toBeLessThanOrEqual(Math.abs(has - had)); }
        if (foe !== undefined) {
          expect(written(b).ring, `${frame.says}: ${b.role}`).toBe(f.caught(foe) ? "caught" : f.gripOn(foe.id) === 0 ? null : `${f.gripOn(foe.id)} of ${f.pullOf(foe)}`);
          expect(b.blows, `${frame.says}: ${b.role}`).toEqual(step.during && came !== null ? foe.acts.slice(0, came(foe.id)).map((x) => x.n) : f.caught(foe) || foe.still > 0 ? [] : foe.acts.map((x) => x.n));
        }
      }
      // Where a container has saved her, it took more than she had: what the wound bled, as it is when the turn is over.
      const bled = step.during ? after.blood - before.blood : 0, saved = after.things.length < before.things.length;
      if (frame.blood !== null) expect([frame.blood.n, frame.blood.by]).toEqual([s.blood, saved && bled !== 0 ? -(after.wounds[4]?.n ?? 0) : bled]);
      if (frame.blood !== null && saved && bled !== 0) expect(frame.blood.n + frame.blood.by).toBeLessThanOrEqual(0);
      if (frame.places !== null) expect(frame.places.n).toBe(f.taken());
    });
  });
  test("nobody stands on anybody, and all of them stand in the picture", () => {
    for (const [card, way] of played) {
      const all = steps(card, way) ?? [], of = Math.max(...all.map(ups));
      for (const middle of [false, all.every(alone)]) for (const frame of all) {
        const at = [...stand(frame, of, middle).values()];
        expect(at).toHaveLength(frame.bodies.length);
        for (const [i, p] of at.entries()) {
          expect(p.x >= 12 && p.x <= 138 && p.y >= 12 && p.y <= 110, `${card} ${way}, ${frame.says}: ${p.x} ${p.y}`).toBe(true);
          for (const q of at.slice(i + 1)) expect(Math.hypot(p.x - q.x, p.y - q.y), `${card} ${way}, ${frame.says}`).toBeGreaterThan(13);
        }
      }
    }
  });
  test("in a fight they are played with the hands and the ships that are there", () => {
    const s = board({ hand: ["somebodysAnchor", "greatArm", "palm"], foes: [{ kind: "picket", hull: 36, pull: 8 }, { kind: "cutter", hull: 35, pull: 13 }], crates: 3, on: { a1: "f1" } });
    const [hold, swing, back] = stepsNow(s, "a0") ?? [], of = (f: Frame | undefined, r: Role) => f?.bodies.find((b) => b.role === r)?.n;
    expect([of(hold, "me"), of(hold, "b"), of(hold, "f"), of(hold, "box")]).toEqual([s.arms[0]?.grip, s.arms[1]?.grip, 36, 7]);
    expect(swing?.bodies.find((b) => b.role === "f")?.hits).toEqual([-(s.arms[1]?.grip ?? 0) - 7]);
    expect(of(back, "f")).toBe(36 - (s.arms[1]?.grip ?? 0) - 7);
  });
  test("what a step says happens, whatever the moment is", () => {
    for (const blood of [3, 70]) {
      const s = board({ hand: ["bilgePump:2", "palm"], foes: ["picket"], crates: 3, wounds: { 2: 9 }, blood }), [holds, out, after] = stepsNow(s, "a0") ?? [];
      expect(holds?.blood?.n).toBe(blood === 3 ? 3 : steps("bilgePump", null)?.[0]?.blood?.n);
      expect((out?.blood?.n ?? 0) + (out?.blood?.by ?? 0), `with ${blood}`).toBeLessThanOrEqual(0);
      expect(after?.bodies.some((b) => b.role === "box")).toBe(false);
    }
  });
  test("where the fight has nobody to play them, the plain example stands there", () => {
    expect(stepsNow(board({ hand: ["halfABridge"], foes: ["picket"] }), "a0")).toEqual(steps("halfABridge", null));
    expect(stepsNow(board({ hand: ["palm"], foes: ["picket"] }), "a0")).toBeNull();
  });
});
