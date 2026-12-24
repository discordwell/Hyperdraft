// A case ends with its man (core Content.fallEndsCase). The lead, 2026-12-22, for the player who beat Captain Royce and was
// then asked to read him his testimony, "the greatest single letdown so far": when the elite or the boss falls in the last
// scene of his own case, the case is over.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { observe } from "@yard/core";
import { edit, enc, end, noir, play, start } from "./verify/helpers.ts";

/** The case in its last beat, the man asked for one blow from the floor, `others` steps of that beat filled. */
function lastScene(id: string, man: string, over: { readonly filled?: readonly string[]; readonly relics?: readonly string[] } = {}): GameState {
  return edit(start(noir, { case: id, deck: Array<string>(12).fill("jab"), hp: 400, ...(over.relics === undefined ? {} : { relics: [...over.relics] }) }), (x) => {
    const e = enc(x);
    e.progress.beats.forEach((b, i) => { for (const s of b.steps) if (i < e.progress.beats.length - 1 || over.filled?.includes(s.key) === true) { s.filled = true; s.placed = 99; } });
    e.player.energy = 9;
    for (const f of e.enemies) if (f.enemy === man) f.hp = 1;
  });
}
const uid = (s: GameState, man: string): number => enc(s).enemies.find((e) => e.enemy === man)!.uid;
const over = (s: GameState): boolean => s.screen.screen !== "encounter" || s.screen.enc.outcome !== null;
const says = (s: GameState): string[] => { const o = observe(noir, s).screen; return o.view === "encounter" ? o.beats.at(-1)!.steps.map((x) => x.onFill ?? "") : []; };

describe("his fall ends his case", () => {
  it("a boss: Captain Royce falls with his testimony unread and his patrolman standing, and that is all", () => {
    const s = lastScene("captain_royce", "captain_royce");
    expect(enc(s).enemies.length).toBe(2);
    expect(says(s)[1]).toBe("When it fills, everybody else runs and the case closes.");
    expect(over(play(noir, s, 1, uid(s, "captain_royce")))).toBe(true);
    expect(over(play(noir, s, 1, uid(s, "royces_patrolman")))).toBe(false);
  });

  it("an elite who gets up: Victor gets up once, and not at all once his straw has been turned over", () => {
    let s = lastScene("three_minutes_with_victor", "victor");
    expect(says(s)[1]).toBe("Once it fills, Victor stays down when beaten.");
    s = play(noir, s, 1, uid(s, "victor"));
    expect([over(s), enc(s).enemies.length]).toEqual([false, 0]);
    while (enc(s).enemies.length === 0) s = end(noir, s, []);
    s = edit(s, (x) => { enc(x).enemies[0]!.hp = 1; enc(x).player.energy = 9; });
    expect(over(play(noir, s, enc(s).piles.hand[0]!.uid, uid(s, "victor")))).toBe(true);
    const done = lastScene("three_minutes_with_victor", "victor", { filled: ["under_his_straw"] });
    expect(over(play(noir, done, 1, uid(done, "victor")))).toBe(true);
  });

  it("not where the case is about more than one man: Big Pat falls, and his brothers are still at the table", () => {
    const s = lastScene("ma_mulcahys_table", "big_pat");
    const after = play(noir, s, 1, uid(s, "big_pat"));
    expect([over(after), enc(after).enemies.map((e) => e.enemy)]).toEqual([false, ["francis_mulcahy", "little_pat"]]);
  });

  it("not before the last scene: Royce down with his drawer shut, the drawer is still to do", () => {
    const s = edit(lastScene("captain_royce", "captain_royce"), (x) => { for (const b of enc(x).progress.beats[0]!.steps) { b.filled = false; b.placed = 0; } });
    expect(over(play(noir, s, 1, uid(s, "captain_royce")))).toBe(false);
  });
});
