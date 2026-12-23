// What is said as a hunt is won (client/said.tsx): the hunt's close in the bible, on each page of its reward, once a run,
// by somebody who is there.

import { describe, expect, it } from "vitest";
import { FIGHTS } from "../../content/keys.ts";
import client from "../index.tsx";
import { saidNow } from "../said.tsx";
import type { PgObs, PgState } from "../shape.tsx";
import type { Won } from "./won.ts";
import { paysOf, wonAt } from "./won.ts";

const said = (key: string, at = 0, how: Won = {}) => saidNow(client.engine.observe(client.engine.pack!.enter!(wonAt(key, at, how)) as PgState) as PgObs);
const PAID = FIGHTS.filter((f) => f.key !== "boss-3");

describe("a hunt won", () => {
  it("says a line of twelve words at the most on every page of its reward", () => {
    for (const { key } of PAID) {
      const pages = paysOf(key).map((_, at) => said(key, at));
      expect(pages[0], key).not.toBeNull();
      expect(new Set(pages.map((p) => p?.text)).size, key).toBe(1);
      expect(pages[0]!.text.split(/\s+/).length, key).toBeLessThanOrEqual(12);
    }
  });

  it("is told by who the bible says, with their figure", () => {
    expect(said("a1-tiger")).toEqual({ by: "Bosun", text: "That was a tyre. It had eaten a tyre.", art: "bosun" });
    expect(said("a1-gannets")?.art).toBe("whisk");
    expect(said("a1-biggest")).toMatchObject({ by: "Maren", art: "maren" });
    expect(said("boss-1")).toMatchObject({ by: "Broadbill", art: "enemy/hunter_boss_1" });
    expect(said("a3-first-frozen")?.art).toBe("enemy/hunter_a3_first_frozen");
  });

  it("says nothing the second time that hunt is won", () => {
    expect(said("a1-tiger", 0, { before: ["a1-gannets"] })).not.toBeNull();
    expect(said("a1-tiger", 0, { before: ["a1-tiger", "a1-gannets"] })).toBeNull();
  });

  it("says nothing where the one who would say it stayed at home or has left the gang", () => {
    expect(said("a1-tiger", 0, { home: ["grouper"] })).toBeNull();
    expect(said("a1-tiger", 0, { gone: ["grouper"] })).toBeNull();
    expect(said("a1-tiger", 0, { home: ["goatfish"], gone: ["wreckfish"] })).not.toBeNull();
    expect(said("a1-biggest", 0, { gone: ["grouper", "goatfish"] })).not.toBeNull();
  });
});
