// What moves in the painted places (alive.tsx), and what stands before the people of one of them (pages.tsx).

import { readFileSync } from "node:fs";
import { createElement } from "react";
import { expect, it } from "vitest";
import { EVENTS } from "../../content/events.ts";
import { Alive, PLACES } from "../alive.tsx";
import { STANDS, STANDS_PHONE } from "../front.tsx";
import { besideHand, standsHigh } from "../pages.tsx";
import { drawn } from "./drawn.tsx";

/** How large a picture was painted: a webp says it in its first thirty bytes, each kind of it in its own way. */
function painted(picture: string): readonly [number, number] {
  const b = readFileSync(new URL(`../../art/${picture.replace("/", ".")}.webp`, import.meta.url)), kind = b.toString("latin1", 12, 16);
  if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (kind === "VP8L") return ((n) => [1 + (n & 0x3fff), 1 + ((n >>> 14) & 0x3fff)] as const)(b.readUInt32LE(21));
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
const PAGES = ["bg/title", "bg/start", "bg/fight", "bg/shop", "bg/rest", "bg/won", "bg/lost", "bg/offer", ...Object.keys(EVENTS).map((id) => `stop/${id}`)];

it.each(PAGES)("%s has a life of its own, told in the px it was painted in, and no two of its pieces keep one beat", (picture) => {
  const place = PLACES[picture]!, [w, h] = painted(picture);
  expect([place.w ?? 1920, place.h]).toEqual([w, h]);
  expect(place.pieces.length + (place.glows?.length ?? 0) + (place.steam?.length ?? 0) + (place.falls?.length ?? 0)).toBeGreaterThanOrEqual(2);
  for (const { box: [x, y, bw, bh] } of place.pieces) {
    expect(Math.min(x + bw, w) - Math.max(x, 0)).toBeGreaterThan(bw / 2);
    expect(Math.min(y + bh, h) - Math.max(y, 0)).toBeGreaterThan(bh / 2);
  }
  const beats = place.pieces.map((p) => `${p.how} ${p.ms}`);
  if (picture !== "bg/start") expect(new Set(beats).size).toBe(beats.length);
});

it("nothing moves when motion is off", () => {
  const at = (motion: "reduced" | "full") => drawn({ w: 1440, h: 800 }, "desk", () => createElement(Alive, { picture: "stop/wedding", w: 1440, h: 356 }), { motion });
  expect(at("full")).toContain("data-moves");
  expect(at("reduced")).toBe("");
});

it.each([[1440, 800, false], [1800, 900, false], [1440, 779, false], [1024, 768, false], [844, 390, true], [712, 300, true], [932, 430, true]] as const)("at %i by %i what is offered stands beside the raised hand and not before it", (w, h, phone) => {
  for (const keys of ["found", "cards"] as const) {
    // On a phone what was gained stands on the board, under the picture.
    if (phone && keys === "cards") continue;
    const room = besideHand({ w, h }, keys, phone), high = standsHigh({ w, h }, keys, 1, phone, room);
    // The paper beside it, and what is between the two (parts.tsx `Standing`).
    const paper = phone ? 236 + 6 : (high > 240 ? 380 : 300) + 12;
    expect(high).toBeGreaterThan(phone ? 40 : 60);
    expect(high + paper).toBeLessThanOrEqual(room);
    expect(room).toBeLessThan(w - (phone ? STANDS_PHONE : STANDS));
  }
});
