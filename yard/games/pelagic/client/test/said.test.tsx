// What is said as a hunt is won (client/said.tsx): on each page of the reward of a hunt whose hunter comes to the whale
// with her, once a run, and nothing on any other's.

import { describe, expect, it } from "vitest";
import { FIGHTS } from "../../content/keys.ts";
import { KIT_FINDS } from "../../mechanics/fall/run.ts";
import client from "../index.tsx";
import { saidNow } from "../said.tsx";
import type { PgObs, PgState } from "../shape.tsx";
import type { Won } from "./won.ts";
import { paysOf, wonAt } from "./won.ts";

const said = (key: string, at = 0, how: Won = {}) => saidNow(client.engine.observe(client.engine.pack!.enter!(wonAt(key, at, how)) as PgState) as PgObs);
const PAID = FIGHTS.filter((f) => f.key !== "boss-3");

describe("a hunt won", () => {
  it("says one line on every page of its reward where its hunter joins her, and nothing anywhere else", () => {
    for (const { key } of PAID) {
      const lines = new Set(paysOf(key).map((_, at) => said(key, at)?.text ?? null));
      expect(lines.size, key).toBe(1);
      expect(!lines.has(null), key).toBe(key in KIT_FINDS);
    }
  });

  it("is told by who the bible says, with their figure", () => {
    expect(said("a3-first-frozen")).toMatchObject({ by: "a squid of the pack", art: "enemy/hunter_a3_first_frozen" });
    expect(said("a3-unfed")).toMatchObject({ by: "Maren", art: "maren" });
  });

  it("says nothing the second time that hunt is won", () => {
    expect(said("a3-unfed", 0, { before: ["a3-rattails"] })).not.toBeNull();
    expect(said("a3-unfed", 0, { before: ["a3-unfed", "a3-rattails"] })).toBeNull();
  });
});
