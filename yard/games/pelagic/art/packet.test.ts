// The style packet (docs/yard/pelagic/style/packet-lime-mat.md) is the words a code model is given for Pelagic's look,
// so what it says of the story and of the code must be so (T6 r1, the fixer, 2026-12-19: the referee's findings 2 and
// 3 found it calling Carmine "her", and its colour tables quoting colours the places never paint).

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { story } from "../bible/story.ts";
import { bare, install } from "./pen.ts";

const painted = install();
const { makePlace } = await import("../skin/places.ts");
const { outline, p, water } = await import("../skin/palette.ts");

const packet = readFileSync(new URL("../../../../docs/yard/pelagic/style/packet-lime-mat.md", import.meta.url), "utf8");
const hexes = (s: string): string[] => (s.match(/#[0-9a-fA-F]{6}\b/g) ?? []).map(bare);

/** The rows of the packet's table under `heading`, each as its cells. */
function table(heading: string): string[][] {
  const lines = packet.split("\n");
  const from = lines.indexOf(heading);
  expect(from, heading).toBeGreaterThanOrEqual(0);
  const rows: string[][] = [];
  for (const line of lines.slice(from + 1)) {
    if (line.startsWith("#")) break;
    if (!line.startsWith("|") || /^\|[-| ]+\|$/.test(line)) continue;
    rows.push(line.split("|").slice(1, -1).map((c) => c.trim()));
  }
  return rows.slice(1);
}

describe("the packet's colours", () => {
  it("name, in the table of roles, only the palette's colours", () => {
    const palette = new Set([...Object.values(p), ...Object.values(outline)].map(bare));
    const rows = table("### Colour by role");
    expect(rows.length).toBeGreaterThan(10);
    for (const [role, colour] of rows) {
      for (const hex of hexes(colour!)) expect([role, hex, palette.has(hex)]).toEqual([role, hex, true]);
    }
  });

  it("give each depth the water and the ground its fights paint, as the palette names them", () => {
    const acts = { "The Blue": "blue", "The Sparks": "sparks", "The Bottom": "bottom" } as const;
    const rows = table("### Each place");
    expect(rows.map((r) => r[0])).toEqual(Object.keys(acts));
    for (const [depth, waterCell, groundCell] of rows) {
      const act = acts[depth as keyof typeof acts];
      painted.clear();
      makePlace(act, "fight", 1600, 1000);
      const w = water[act];
      expect([depth, hexes(waterCell!)]).toEqual([depth, [w.high, w.low]]);
      expect([depth, hexes(groundCell!)]).toEqual([depth, [w.ground]]);
      for (const hex of [w.high, w.low, w.ground]) expect([depth, hex, painted.has(hex)]).toEqual([depth, hex, true]);
    }
  });
});

describe("the packet's people", () => {
  // Each person's own pronoun, from what the bible says they want and fear (a want speaks of its owner: "the whole
  // whale for his pack"). A person whose want and fear name no pronoun is not held, but is still the nearest name.
  const pronoun = (s: string): "he" | "she" | undefined =>
    /\b(he|him|his|himself)\b/i.test(s) ? "he" : /\b(she|her|hers|herself)\b/i.test(s) ? "she" : undefined;
  const people = story.cast.filter((c) => /^[A-Z]/.test(c.name)).map((c) => ({
    names: new Set([c.name, c.name.split(" ").at(-1)!]),
    own: pronoun(`${c.want ?? ""} ${c.fear ?? ""}`),
  }));

  it("know the pronoun of at least the villain and the hero", () => {
    expect(people.map((x) => [[...x.names][0], x.own])).toEqual(expect.arrayContaining([["Carmine", "he"], ["Maren", "she"], ["Auntie Glim", "she"]]));
  });

  it("call each person by their own pronoun, read against the nearest name before it in the sentence", () => {
    const wrong: string[] = [];
    const sentences = packet.replace(/\n(?![\n|#-])/g, " ").split(/(?<=[.!?])\s+|\n+|\|/);
    for (const sentence of sentences) {
      let near: (typeof people)[number] | undefined;
      for (const word of sentence.match(/[A-Za-z]+/g) ?? []) {
        const person = people.find((x) => x.names.has(word));
        if (person) near = person;
        const said = pronoun(word);
        if (near?.own && said && said !== near.own) wrong.push(`"${word}" for ${[...near.names][0]}: ${sentence.trim()}`);
      }
    }
    expect(wrong).toEqual([]);
  });
});
