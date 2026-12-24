// What each says while an end is held low, on a phone: whole, with its signs, whoever stands beside him.

import { expect, test } from "vitest";
import { Board, tried } from "../../fight/board.tsx";
import { type Fight, people } from "../../fight/beam.ts";
import { type Box, type Says, boxOf, faceOf, talks } from "../../fight/talks.ts";
import { landing } from "../../test/landing.ts";
import { phoneFight } from "../phone.ts";
import { RUN, drawn } from "./drawn.tsx";

const PHONE = { w: 844, h: 390 }, on = phoneFight(PHONE), off = (): undefined => undefined;
const held = (f: Fight, key: string): string =>
  drawn(PHONE, "phone", () => <Board shown={{ fight: f, ev: null, ms: 0 }} then={tried(f, key)} rect={on.rect} picture="bg/fight" glides prefix="f:" look={off} press={off} phone={{ fit: on.fit, page: on.page, bar: 40 / on.fit.k, free: [300, 900], opens: off }} />, {}, RUN.fight());
const chip = (page: string, uid: string): string => new RegExp(`data-chip="${uid}".*?data-was="${uid}"`).exec(page)![0];

test("whoever holds on says so by a sign beside his number, and keeps his others", () => {
  // The words were a third line that nobody had made room for: his signs went under the bar (12-24).
  const f = landing([7, 7], [["night", 2, 95], ["widow", 5, 112], ["sitter", 7, 105]]), page = held(f, "lift:1=5");
  const said = people(f).map((w) => { const c = chip(page, w.uid); return [w.id, /data-means="[a-z]+"/.test(c), /data-slides="\d"/.test(c), c.includes('data-glyph="still"'), c.includes("\u2192")]; });
  expect(said).toEqual([["night", true, true, true, false], ["widow", true, true, true, false], ["sitter", true, true, false, true]]);
  expect(page).not.toContain("HOLDS ON");
});

test("every number stands in front of every body", () => {
  // The next one's head stood on "3-4" and on the number under it (12-24).
  const page = held(landing([7, 7], [["sailor", 1, 78], ["night", 3, 95], ["keeper", 6, 72]]), "lift:0=5");
  const layers = (mark: string): number[] => [...page.matchAll(new RegExp(`data-${mark}="[^"]+"[^>]*? style="[^"]*?z-index:(\\d+)`, "g"))].map((x) => Number(x[1]));
  const [bodies, words] = [layers("box"), layers("chip")];
  expect([bodies.length, words.length, Math.min(...words) > Math.max(...bodies)]).toEqual([3, 3, true]);
});

test("nobody's words stand on another's face while there is room beside it", () => {
  const lies = (a: Box, b: Box): boolean => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
  const says = (uid: string, x: number, head: number): Says => ({ uid, x, head, w: 128, h: 66, from: 280, to: 1100 });
  const all = [says("sailor", 440, 52), says("night", 590, 40), says("keeper", 830, 36)], out = talks(all, 44, 1.2);
  expect(all.flatMap((a) => all.filter((o) => o !== a && lies(boxOf(a, out.get(a.uid)!, 44), faceOf(o))).map((o) => `${a.uid} on ${o.uid}`))).toEqual([]);
});
