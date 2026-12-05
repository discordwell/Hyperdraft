// A wave that brings no one says nothing (game2-check, 2026-12-04). Rule 55's cap or a slot its flag leaves out can
// make a wave come in with nobody in it; the engine still counts it as come (rules 176, 180), and the words must not
// say "more come in" over an empty doorway. The maintainer's ruling 20 (2026-12-04): "Words that say something happened
// when nothing did are a lie."

import { describe, expect, it } from "vitest";
import { cardUid, enemyUid, observe } from "@yard/core";
import { narrate } from "../../src/index.ts";
import { act, edit, enc, flat, noir, start } from "./helpers.ts";

describe("a wave with no one in it is not said to come in", () => {
  it("the Jungle without fire_unanswered: the cleared room skips the Goon's empty wave in silence and says the bull once", () => {
    // The first Yard Bull's wave has come and gone, and the Buzzard stands alone at 1 HP; the Goon's wave is empty
    // without its flag.
    const s = edit(start(noir, { case: "the_jungle_under_the_viaduct", deck: Array<string>(10).fill("jab") }), (c) => {
      const e = enc(c);
      e.enemies = [{ ...e.enemies[0]!, hp: 1, block: 0 }];
      e.waves[0]!.came = 1;
    });
    const before = observe(noir, s);
    const r = act(noir, s, { t: "play", card: cardUid(1), target: enemyUid(1) });
    const events = flat(r.events);
    expect(events.filter((e) => e.e === "waveIn").map((e) => (e.e === "waveIn" ? e.wave : -1))).toEqual([1, 2]);
    expect(events.filter((e) => e.e === "arrived")).toHaveLength(1);
    const lines = narrate(r.events, before, observe(noir, r.state));
    expect(lines.filter((l) => l.startsWith("The room is cleared"))).toEqual(["The room is cleared: more come in."]);
    expect(lines).toContain(`Yard Bull ${enc(r.state).enemies[0]!.uid} arrives (HP 16).`);
  });

  it("the wine cellar's last wave on its turn with six rats standing brings no one and says nothing", () => {
    const s = edit(start(noir, { case: "wine_cellar", deck: Array<string>(10).fill("duck"), hp: 200 }), (c) => {
      const e = enc(c);
      const rat = e.enemies[0]!;
      e.enemies = Array.from({ length: 6 }, (_, i) => ({ ...rat, uid: enemyUid(i + 1) }));
      e.waves[0]!.due = e.turn + 1;
    });
    const before = observe(noir, s);
    const r = act(noir, s, { t: "endTurn", spend: [], optionalFirst: false });
    const events = flat(r.events);
    expect(events.filter((e) => e.e === "waveIn")).toHaveLength(1);
    expect(events.filter((e) => e.e === "arrived" && enc(r.state).enemies.length > 6)).toHaveLength(0);
    const lines = narrate(r.events, before, observe(noir, r.state));
    expect(lines.filter((l) => l === "More come in.")).toEqual([]);
  });
});
