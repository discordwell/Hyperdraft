// What five keys of 12-24 show on the page while they hold: the floor under an end, the faces beside the rungs, how often a hit counts, and what waits behind the doors.

import { expect, test } from "vitest";
import type { Fight } from "../../fight/beam.ts";
import { door } from "../../fight/door.ts";
import { type One, act, landing } from "../../test/landing.ts";
import { FightPage } from "../fight.tsx";
import { Rungs } from "../rungs.tsx";
import { RUN, drawn } from "./drawn.tsx";

const LID: readonly One[] = [["sitter", 1, 90], ["widow", 6, 90], ["crate", 8]];
/** These on the lid, and these keys played. */
const held = (more: Partial<Fight>, ...keys: readonly string[]): Fight => keys.reduce((f, _, i) => act(f, `play:c${i + 1}`), { ...landing([7, 7], LID, keys), hand: keys.map((_, i) => `c${i + 1}`), breath: [9, 9] as [number, number], ...more });
const page = (f: Fight, form: "desk" | "phone" = "desk"): string => ((run) => drawn(form === "desk" ? { w: 1440, h: 800 } : { w: 844, h: 390 }, form, (props) => <FightPage {...props} />, {}, { ...run, place: { ...run.place, fight: f } } as typeof run))(RUN.fight());
const all = (html: string, what: string): readonly string[] => [...html.matchAll(new RegExp(`${what}="([^"]*)"`, "g"))].map((m) => m[1]!);

test("an end that can be put down has the floor under it in gold and a rung more, and by neither key is it there", () => {
  for (const form of ["desk", "phone"] as const) {
    const [none, floor] = [page(held({}), form), page(held({}, "nosaw"), form)];
    expect([all(none, "data-ground"), all(floor, "data-ground")]).toEqual([[], ["0", "1"]]);
    expect([all(none, "data-rung").includes("0-0"), all(floor, "data-rung").includes("0-0"), all(floor, "data-rung").includes("1-0")]).toEqual([false, true, true]);
  }
});

test("beside a rung stands whoever is halved there, at both ends", () => {
  const f = held({}, "thatlldo"), [sitter, widow] = f.who.map((w) => w.uid);
  const html = page(f);
  expect(all(html, "data-stops").toSorted()).toEqual(["0-4", "0-5", "1-4", "1-5"]);
  expect(new Set(all(html, "data-who"))).toEqual(new Set([sitter, widow]));
  expect(all(page(held({})), "data-stops")).toEqual([]);
});

test("everybody whose hit counts more often has the iron weight with that number, and a crate only once the key is tuned", () => {
  expect([all(page(held({}, "heavier")), "data-iron"), all(page(held({}, "heavier+")), "data-iron").toSorted()]).toEqual([["3", "3"], ["2", "4", "4"]]);
});

test("on a phone the rungs laid out for a thumb have the floor as well, and the faces", () => {
  const rungs = (f: Fight): string => drawn({ w: 844, h: 390 }, "phone", () => <Rungs f={f} e={1} size={{ w: 844, h: 390 }} legal={new Set(door.legal(f).map((a) => `f:${a.key}`))} close={() => undefined} />);
  expect(rungs(held({}, "nosaw")).match(/<button/g)!.length).toBe(rungs(held({})).match(/<button/g)!.length + 1);
  expect(all(rungs(held({}, "thatlldo")), "data-halved")).toEqual(held({}).who.slice(0, 2).map((w) => w.uid));
});
