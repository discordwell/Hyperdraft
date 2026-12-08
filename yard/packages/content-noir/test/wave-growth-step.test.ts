// Rule 142, second clause: "an enemy that arrives during the encounter takes the step named for its case's first enemy
// of that type". A wave that brings an Usher (or a Bouncer, or a Bookkeeper) in later is such an arrival. Found by the
// acts check (yard/notes/acts-check.md, 2026-12-06): the Man in the Rain's last-wave Ushers showed Hush as "does
// nothing now: it would change nothing" because waves gave them only their own slot's step, which is none.

import { describe, expect, it } from "vitest";
import { noir } from "../src/index.ts";
import { enc, end, start } from "./verify/helpers.ts";

const DUCKS = Array<string>(12).fill("duck");

describe("rule 142: a later wave's growth enemy takes its case's step", () => {
  it("the Man in the Rain's last wave: every Usher on the board aims at Say his name", () => {
    let s = start(noir, { case: "the_man_in_the_rain", deck: DUCKS, hp: 500 });
    for (let turn = 0; turn < 8 && enc(s).enemies.filter((e) => e.enemy === "usher").length < 3; turn++) s = end(noir, s);
    const ushers = enc(s).enemies.filter((e) => e.enemy === "usher");
    expect(ushers.length).toBeGreaterThanOrEqual(2);
    expect(ushers.map((e) => e.ownStep)).toEqual(ushers.map(() => "say_his_name"));
  });
});
