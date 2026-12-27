// The page of a fight: what is on it is there to be seen, and what one presses does what one meant.

import { afterEach, expect, test, vi } from "vitest";
import { forgetComing, hasLanded } from "../../../../packages/shell/src/art/coming.ts";
import { TABLE } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { type Fight, type Shown, people } from "../../fight/beam.ts";
import { type Hit, signsOf } from "../../fight/blows.tsx";
import { Board, cratesOver, endsOf, goldAt, placesOf, tried } from "../../fight/board.tsx";
import { door } from "../../fight/door.ts";
import { TAKES, TRIPS } from "../../fight/foes.ts";
import { layIn, yOf } from "../../fight/moves.ts";
import { stuckIn } from "../../fight/outcomes.ts";
import { type Says, boxOf, talks } from "../../fight/talks.ts";
import { passes } from "../../fight/times.ts";
import { landing } from "../../test/landing.ts";
import { NEXT } from "../art.tsx";
import { type PageEvent, engine } from "../engine.ts";
import { FightPage, standsOn } from "../fight.tsx";
import { lesson } from "../lesson.ts";
import { TAP, onPage, phoneFight } from "../phone.ts";
import { RUN, drawn } from "./drawn.tsx";

const DESK = { w: 1440, h: 800 }, PHONE = { w: 844, h: 390 };
const page = (size = DESK, moment?: Shown): string => drawn(size, size === DESK ? "desk" : "phone", (p) => <FightPage {...p} model={moment === undefined ? p.model : { ...p.model, view: { ...p.model.view!, moment } }} />, {}, RUN.fight());

// A stranger beat the first boss and the page went empty (12-24).
test("every moment of the lift's last trip is drawn, with somebody still on the lid who goes home after it", () => {
  const f: Fight = landing([7, 7], [["sitter", 7, 100], ["aunt", 6, 100], ["boy", 1, 80]]);
  f.lift = { gone: TRIPS.length - 1, here: true, since: f.turn };
  f.who[0]!.weight = f.who[1]!.weight = TAKES.hard / 2;
  const log = door.step(f, door.read(f, "lift:1=5")!).events as readonly Shown[];
  expect(log.slice(-2).map(({ ev }) => ev?.t)).toEqual(["lift", "go"]);
  for (const moment of log) expect(page(DESK, moment)).toContain("data-lift=");
});

// `0 / 0` was handed to the browser as a delay, and the page stopped in the middle of a throw (a stranger, floor 10, 12-24).
test("a crate at an end that nothing falls off goes nowhere, and takes no time for it", () => {
  const f = { ...landing([7, 7], [["crate", 8], ["sitter", 2, 500]]), shut: [false, true] as [boolean, boolean] };
  expect((door.step(f, door.read(f, "lift:1=1")!).events as readonly Shown[]).flatMap(({ ev }) => (ev?.t === "slide" && ev.far === 0 ? [ev] : []))).toEqual([]);
  expect(passes(0, 0)).toBe(0);
});

// Who sat on the lid was gone from it, his number alone still there, until the picture of what he does when he is left alone had come (12-24, on a slow line).
test("each of them, and each of the two, is shown by a pose that has come while his others have not", () => {
  afterEach(() => (vi.unstubAllGlobals(), forgetComing()));
  const comes = NEXT.filter((url) => /mover\.[01]\.shoulder|foe\.[a-z]+\.(?:sits|stands|walks|climbs)\.(?!waits)/.test(url)), late = NEXT.filter((url) => /(?:mover|foe)\./.test(url) && !comes.includes(url));
  vi.stubGlobal("Image", class {});
  comes.forEach(hasLanded);
  // The other holds of the two lie unseen over the one that shows, for the film; and every picture is asked for in a line of its own.
  const html = page().replace(/<link[^>]*>|<div[^>]*data-hold="[^>]*opacity:0[^>]*><img[^>]*>/g, ""), { fight } = RUN.fight().place as unknown as { readonly fight: Fight };
  expect([late.length > 20, late.filter((url) => html.includes(url))]).toEqual([true, []]);
  for (const who of ["mover.0", "mover.1", ...people(fight).map((w) => `foe.${w.id}`)]) expect([who, comes.some((url) => url.includes(`${who}.`) && html.includes(url))]).toEqual([who, true]);
});

// It only closed the explanation, the piano stayed level, and somebody ended the turn in the belief that he had thrown (a stranger, 12-24). The shell lets through what is marked so.
test("a pull goes through while an explanation is open", () => {
  expect(page(PHONE).match(/<div[^>]* data-end="[01]"[^>]*>/g)!.map((x) => x.includes("data-tip-through"))).toEqual([true, true]);
});

// BRIEF 5.148, 12-24: "we should show highlights of the acceptable positions".
test("every place that takes a key is marked where it is: whoever takes it, the whole lid, and either end", () => {
  const f = landing([7, 3], [["sitter", 1, 100], ["keeper", 6, 100]], ["shove", "toolbox", "wax"]), r = { x: 16, y: 60, w: 1408, h: 450 }, l = layIn(r), [his, hers] = f.who.map((w) => goldAt(f, r, `who-${w.uid}`, [])[0]!);
  expect([his!.x < hers!.x, his!.y < hers!.y, goldAt(f, r, TABLE, [])[0]!.w > l.x[1] - l.x[0], goldAt(f, r, "end-0", [])[0]!.x < goldAt(f, r, "end-1", [])[0]!.x]).toEqual([true, true, true, true]);
});
// On a phone the key lay over her end and went home, for the finger was over the box round it; and a tap on the bare wall under the piano put the crate on at his end, unasked (12-24).
test("a key that asks for an end goes to the half its middle is on, however high it is let go, and one that was only pressed not to the bare wall", () => {
  const table = { x: 0, y: 48, w: 844, h: 200 }, r = { x: 16, y: 0, w: 1400, h: 450 }, k = 0.59, l = layIn(r), [his, hers] = endsOf(r, k, table);
  expect([his!.rect.y, his!.rect.h, hers!.rect.y, hers!.rect.h]).toEqual([48, 200, 48, 200]);
  expect(his!.rect.x + his!.rect.w).toBeCloseTo(hers!.rect.x);
  for (const h of [[7, 7], [7, 3], [2, 7]] as const) for (const [e, { rect }] of endsOf(r, k, table, h).entries()) expect([h, e, rect.y + rect.h > (l.floor - 38 - Math.min(h[e]!, (h[0] + h[1]) / 2) * l.u + 50) * k]).toEqual([h, e, false]);
});

// The widow stood behind the boy, who jumps the first throw, and nothing said why she stayed; SHOVE held over a man took it off the aunt before him, and no sign said why (two strangers, 12-24).
test("while an end or a key is held it says who is in whose way, and who hands it on to whom", () => {
  const f = landing([7, 7], [["widow", 1, 100], ["boy", 2, 80]]), g = landing([7, 7], [["sitter", 1, 100], ["aunt", 2, 100], ["widow", 4, 100]], ["shove"]);
  expect([tried(f, "lift:1=1").stuck.map(({ uid, by }) => [uid, by.id]), stuckIn(f, f)]).toEqual([[["w1", "boy"]], []]);
  expect([tried(g, "play:c1@w1").hands, tried(g, "play:c1@w3").hands]).toEqual([{ from: "w1", to: "w2", dir: 1 }, null]);
  expect(tried(landing([7, 7], [["sitter", 3, 200], ["widow", 8, 200]]), "lift:1=4").how["w2"]!.by).toEqual(["w1"]);
});

// "344" was seen as "4" behind a crate; a head stood on the number of the next one; and beside each other the signs of who hits whom lay over each other (12-24).
test("a number stands before every body and beside a crate, and who hits whom is told apart", () => {
  const on = phoneFight(PHONE), f = landing([7, 7], [["sailor", 1, 78], ["night", 3, 95], ["keeper", 6, 72]]), off = (): undefined => undefined;
  const html = drawn(PHONE, "phone", () => <Board shown={{ fight: f, ev: null, ms: 0 }} then={tried(f, "lift:0=5")} rect={on.rect} picture="bg/fight" glides prefix="f:" look={off} press={off} phone={{ fit: on.fit, page: on.page, bar: 40 / on.fit.k, free: [300, 900], opens: off }} />, {}, RUN.fight());
  const layers = (mark: string): number[] => [...html.matchAll(new RegExp(`data-${mark}="[^"]+"[^>]*? style="[^"]*?z-index:(\\d+)`, "g"))].map((x) => Number(x[1])), [bodies, words] = [layers("box"), layers("chip")];
  expect([bodies.length, words.length, Math.min(...words) > Math.max(...bodies)]).toEqual([3, 3, true]);

  const l = layIn({ x: 20, y: 40, w: 1400, h: 560 }), g = landing([8, 8], [["crate", 0], ["keeper", -1, 344, 0]]);
  g.who.find((w) => w.id === "keeper")!.hung = true;
  const [crate] = cratesOver(l, g, g.who), him: Says = { uid: "him", x: l.x[0] + 40, head: yOf(l, 8), w: 58, h: 56, from: 200, to: 1240 }, box = boxOf(him, talks([him], 40, 1, [crate!]).get("him")!, 40);
  expect(Math.min(box[2], crate![2]) - Math.max(box[0], crate![0]) > 1 && Math.min(box[3], crate![3]) - Math.max(box[1], crate![1]) > 1).toBe(false);

  const hit = (uid: string, x: number, by: readonly string[]): Hit => ({ uid, id: "boy", by, x, y: 200, floor: true }), signs = signsOf([hit("x", 300, ["a"]), hit("y", 340, ["a", "b"]), hit("z", 380, ["a", "b", "c"])], 1.4, [0, 900]);
  for (const [i, a] of signs.entries()) for (const b of signs.slice(i + 1)) expect(Math.abs(a.x - b.x) >= ((a.wide + b.wide) / 2) * 1.4 || Math.abs(a.y - b.y) >= 40 * 1.4).toBe(true);
});

// The piano, just set down, was in their hands again and hung aslant while the answer was read (12-24).
test("once all have gone home it stays on the floor until the next step of the lesson is laid, or the last one is taken back", () => {
  const [one, two] = lesson.steps(), r = engine.step(lesson.run(one!.state), "f:lift:1=2" as never), moments = (r.ok ? r.log : []).flatMap((e) => ((x) => (x.e === "moment" ? [x.shown] : []))(e as PageEvent)), last = moments.at(-1)!, next = engine.present(lesson.run(two!.state)).moment;
  expect(r.ok && standsOn(engine.present(r.state).moment, last, true)).toBe(last);
  expect([standsOn(next, last, true), standsOn(moments[0]!, last, true)]).toEqual([next, moments[0]]);
});

test("whoever a key can be let go on, sitting side by side or three of them on the floor at one end, and small things of the landing", () => {
  const all = placesOf(landing([7, 7], [["night", -1, 100], ["keeper", -1, 100], ["aunt", -1, 100], ["sitter", 6, 100], ["widow", 7, 100]]), { x: 0, y: 0, w: 1400, h: 450 }).map((p) => p.rect).sort((a, b) => a.x - b.x);
  expect([all.length, all.every((a, i) => a.w > 20 && (i === 0 || a.x >= all[i - 1]!.x + all[i - 1]!.w - 0.01))]).toEqual([5, true]);
  const small = onPage({ x: 100, y: 100, w: 40, h: 20 }, 0.5);
  expect(Math.min(small.w, small.h)).toBeGreaterThanOrEqual(TAP);
});
