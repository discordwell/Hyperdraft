// What a card shows of itself: the words on it that open, and the steps it plays.

import { describe, expect, test, vi } from "vitest";
import { momentOf, bits, meaning } from "../client/steps/explain.ts";
import { stand, written } from "../client/steps/place.ts";
import type { Frame } from "../client/steps/play.ts";
import { steps, stepsNow } from "../client/steps/play.ts";
import type { Role } from "../client/steps/scenes.ts";
import { SCENES } from "../client/steps/scenes.ts";
import { past } from "../client/steps/where.ts";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { KINDS } from "../content/foes.ts";
import { PEOPLE } from "../content/people.ts";
import { tongue } from "../content/game.ts";
import { PART_IDS } from "../wiki/pages.ts";
import { ask, board, press } from "./board.ts";

vi.mock("../client/ship.ts", async () => ({ KINDS: (await import("../ship/kinds.ts")).MODELS }));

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
});

const ways = [null, "own", "metal"] as const, played = Object.keys(SCENES).flatMap((card) => ways.map((way) => [card, way] as const));
/** The same acts on a board of the tests' own, one state for each step, and the one before its last act. */
function again(card: string, way: "own" | "metal" | null): readonly { readonly before: ReturnType<typeof board>; readonly after: ReturnType<typeof board>; readonly id: (r: Role) => string | undefined }[] {
  const { cast, steps: all } = SCENES[card]?.[way ?? "as"] ?? SCENES[card]!.as;
  const hands = (["b", "c"] as const).flatMap((r) => (cast[r] === undefined ? [] : [[r, cast[r]] as const])), ships = (["f", "g"] as const).flatMap((r) => (cast[r] === undefined ? [] : [[r, cast[r]] as const]));
  let s = board({ hand: [`${card}${way === null ? "" : `+${way}`}`, ...hands.map(([, id]) => id)], foes: ships.map(([, [hull, pull]]) => ({ kind: "picket", hull, pull, acts: [] })), crates: cast.box === undefined ? 0 : 1 });
  for (const x of s.foes) x.still = 99;
  for (const x of s.things) x.n = cast.box ?? x.n;
  const id = (r: Role): string | undefined => (r === "me" ? "a0" : r === "box" ? "c0" : r === "f" || r === "g" ? (ships.some(([q]) => q === r) ? `f${ships.findIndex(([q]) => q === r) + 1}` : undefined) : hands.some(([q]) => q === r) ? `a${hands.findIndex(([q]) => q === r) + 1}` : undefined);
  let before = s;
  return all.map(({ acts }) => {
    for (const act of acts) { const [verb = "", ...who] = act.split(":") as [string, ...Role[]]; before = s; s = press(s, [verb, ...who.map(id)].join(":")); }
    return { before, after: s, id };
  });
}

// Asked for by the lead, 2026-12-23: a card that a sentence cannot say shows what it does, and the engine plays it.
describe("the steps of a card", () => {
  test.each(played)("%s %s: three, a few words each, and something happens in every one", (card, way) => {
    const all = steps(card, way);
    expect(all).toHaveLength(3);
    let last = "";
    for (const { says, bodies, arrow, hits } of all ?? []) {
      expect(says.split(" ").length, says).toBeLessThanOrEqual(4);
      const now = JSON.stringify([bodies, arrow, hits]);
      expect(now, says).not.toBe(last);
      last = now;
    }
  });
  test.each(played)("%s %s: every number drawn is the engine's", (card, way) => {
    const all = steps(card, way) ?? [], runs = again(card, way);
    all.forEach((frame, i) => {
      const { before, after, id } = runs[i]!, { arrow, hits, bodies } = frame;
      for (const b of bodies) {
        const as = SCENES[card]?.[way ?? "as"] ?? SCENES[card]!.as, was = as.steps[i]!.during === true || (hits.length > 0 && arrow?.[1] === b.role), s = was ? before : after, me = id(b.role);
        const n = s.arms.find((a) => a.id === me)?.grip ?? s.foes.find((f) => f.id === me)?.hull ?? s.things.find((x) => x.id === me)?.n, foe = s.foes.find((f) => f.id === me), f = ask(s);
        const grip = foe === undefined || f.gripOn(foe.id) === 0 && !f.caught(foe) ? null : f.caught(foe) ? "caught" : `${f.gripOn(foe.id)} of ${f.pullOf(foe)}`;
        expect(written(b), `${frame.says}: ${b.role}`).toEqual({ n: String(n), ring: grip });
      }
      const to = arrow === null ? undefined : id(arrow[1]), lost = (before.foes.find((f) => f.id === to)?.hull ?? 0) - (after.foes.find((f) => f.id === to)?.hull ?? 0);
      if (hits.length > 0) expect(hits.reduce((a, b) => a + b, 0)).toBe(lost);
    });
  });
  test("nobody stands on anybody, and all of them stand in the picture", () => {
    for (const [card, way] of played) for (const frame of steps(card, way) ?? []) {
      const at = [...stand(frame, false).values()];
      expect(at).toHaveLength(frame.bodies.length);
      for (const [i, p] of at.entries()) {
        expect(p.x >= 12 && p.x <= 138 && p.y >= 12 && p.y <= 110, `${card} ${way}, ${frame.says}: ${p.x} ${p.y}`).toBe(true);
        for (const q of at.slice(i + 1)) expect(Math.hypot(p.x - q.x, p.y - q.y), `${card} ${way}, ${frame.says}`).toBeGreaterThan(20);
      }
    }
  });
  test("in a fight they are played with the hands and the ships that are there", () => {
    const s = board({ hand: ["somebodysAnchor", "greatArm", "palm"], foes: [{ kind: "picket", hull: 36, pull: 8 }, { kind: "cutter", hull: 35, pull: 13 }], crates: 3, on: { a1: "f1" } });
    const [hold, swing, back] = stepsNow(s, "a0") ?? [], of = (f: Frame | undefined, r: Role) => f?.bodies.find((b) => b.role === r)?.n;
    expect([of(hold, "me"), of(hold, "b"), of(hold, "f"), of(hold, "box")]).toEqual([s.arms[0]?.grip, s.arms[1]?.grip, 36, 7]);
    expect(swing?.hits).toEqual([(s.arms[1]?.grip ?? 0) + 7]);
    expect(of(back, "f")).toBe(36 - (s.arms[1]?.grip ?? 0) - 7);
  });
  test("where the fight has nobody to play them, the plain example stands there", () => {
    expect(stepsNow(board({ hand: ["halfABridge"], foes: ["picket"] }), "a0")).toEqual(steps("halfABridge", null));
    expect(stepsNow(board({ hand: ["palm"], foes: ["picket"] }), "a0")).toBeNull();
  });
});
