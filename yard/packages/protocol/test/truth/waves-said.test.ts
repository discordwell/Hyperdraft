// A wave that brings no one says nothing (game2-check, 2026-12-04). Rule 55's cap or a slot its flag leaves out can
// make a wave come in with nobody in it; the engine still counts it as come (rules 176, 180), and the words must not
// say "more come in" over an empty doorway. The maintainer's ruling 20 (2026-12-04): "Words that say something happened
// when nothing did are a lie."

import { describe, expect, it } from "vitest";
import { cardUid, enemyUid, observe, spendAction } from "@yard/core";
import { narrate } from "../../src/index.ts";
import { wayOut } from "../../../content-noir/test/verify/way-out.ts";
import { act, edit, enc, flat, noir, start } from "./helpers.ts";

describe("a wave with no one in it is not said to come in", () => {
  it("the Jungle without fire_unanswered: the cleared room skips the Goon's empty wave in silence and says the bull once", () => {
    // The razor man's wave (rule 185's, empty before day 9) and the first Yard Bull's have come and gone, and the Buzzard
    // stands alone at 1 HP; the Goon's wave is empty without its flag.
    const s = edit(start(noir, { case: "the_jungle_under_the_viaduct", deck: Array<string>(10).fill("jab") }), (c) => {
      const e = enc(c);
      e.enemies = [{ ...e.enemies[0]!, hp: 1, block: 0 }];
      e.waves[0]!.came = 1;
      e.waves[1]!.came = 1;
    });
    const before = observe(noir, s);
    const r = act(noir, s, { t: "play", card: cardUid(1), target: enemyUid(1) });
    const events = flat(r.events);
    // The last wave, a bull and his stoolie (tune-attrition, 2026-12-05).
    expect(events.filter((e) => e.e === "waveIn").map((e) => (e.e === "waveIn" ? e.wave : -1))).toEqual([2, 3]);
    expect(events.filter((e) => e.e === "arrived")).toHaveLength(2);
    const lines = narrate(r.events, before, observe(noir, r.state));
    expect(lines.filter((l) => l.startsWith("The room is cleared"))).toEqual(["The room is cleared: more come in."]);
    expect(lines).toContain("Yard Bull arrives (HP 24).");
  });

  it("the wine cellar's last wave on its turn with six rats standing brings no one and says nothing", () => {
    const s = edit(start(noir, { case: "wine_cellar", deck: Array<string>(10).fill("duck"), hp: 200 }), (c) => {
      const e = enc(c);
      const rat = e.enemies[0]!;
      e.enemies = Array.from({ length: 6 }, (_, i) => ({ ...rat, uid: enemyUid(i + 1) }));
      e.waves[0]!.due = e.turn + 1;
    });
    const before = observe(noir, s);
    const r = act(noir, s, spendAction([]));
    const events = flat(r.events);
    expect(events.filter((e) => e.e === "waveIn")).toHaveLength(1);
    expect(events.filter((e) => e.e === "arrived" && enc(r.state).enemies.length > 6)).toHaveLength(0);
    const lines = narrate(r.events, before, observe(noir, r.state));
    expect(lines.filter((l) => l === "More come in.")).toEqual([]);
  });

  it("a wave that comes in as the case closes, in one spend, is named by its kind: the Jungle's bull is a Yard Bull, not an enemy", () => {
    // Beat 2's symbols set up as held (rule 28; since ruling 16 play holds them only behind a Defeat): two lips fill Not a
    // bull, the jungle scatters, the cleared room brings the first bull, and the held symbols close the case in the same
    // spend, so no screen ever shows him. A spend that carries enough symbols on (rule 33) does the same.
    const s = edit(start(noir, { case: "the_jungle_under_the_viaduct", deck: ["sweet_talk", "sweet_talk", ...Array<string>(8).fill("duck")] }), (c) => {
      // The way out asks 5 since tune-attrition (2026-12-05).
      enc(c).progress.held = { symbols: ["lens", "lens", "key", "key", "key", "key", "key"], wilds: 0 };
    });
    const before = observe(noir, s);
    const r = act(noir, s, spendAction([cardUid(1), cardUid(2)]));
    expect(r.state.screen.screen).not.toBe("encounter");
    const lines = narrate(r.events, before, observe(noir, r.state));
    expect(lines).toContain("Yard Bull arrives (HP 24).");
    expect(lines.some((l) => /enemy 3/i.test(l))).toBe(false);
  });

  it("held symbols placed as a kill opens the next beat are said as held, not as a Fill (rule 28)", () => {
    // The Ledger Cage with a way out after him and every step but the Ragman done and the rag chute's two held: the kill opens the last beat.
    const s = edit(start(wayOut, { case: "the_ledger_cage", deck: Array<string>(10).fill("jab") }), (c) => {
      const e = enc(c);
      for (const b of e.progress.beats.slice(0, 2)) for (const st of b.steps) Object.assign(st, { filled: true, placed: 3 });
      const page = e.progress.beats[2]!.steps.find((st) => st.key === "dots_page")!;
      Object.assign(page, { filled: true, placed: 3 });
      e.progress.held = { symbols: ["boot", "key"], wilds: 0 };
      const ragman = e.enemies.find((x) => x.enemy === "ragman")!;
      ragman.hp = 1;
      e.enemies = [ragman];
    });
    const before = observe(wayOut, s);
    const ragman = enc(s).enemies[0]!.uid;
    const r = act(wayOut, s, { t: "play", card: cardUid(1), target: ragman });
    const lines = narrate(r.events, before, observe(wayOut, r.state));
    expect(lines).toContain("Held: 2 on Out the rag chute (2).");
    expect(lines.some((l) => l.startsWith("Fill:"))).toBe(false);
  });
});

// Ruling 20 (2026-12-04): "'Hair of the Dog triggers.' prints on drinks that give nothing back. A relic's trigger is
// narrated only when it changes something."
describe("a trigger that changes nothing is not said", () => {
  it("Hair of the Dog on a Shot of Rye with no card whose symbols are dead says nothing of the relic; with one, it says it", () => {
    const begin = () => start(noir, { case: "wine_cellar", deck: ["shot_of_rye", "snoop", ...Array<string>(8).fill("duck")], relics: ["hair_of_the_dog"] });
    const said = (s: ReturnType<typeof begin>) => {
      const r = act(noir, s, { t: "play", card: cardUid(1), target: null });
      return narrate(r.events, observe(noir, s), observe(noir, r.state));
    };
    expect(said(begin()).filter((l) => l.includes("Hair of the Dog"))).toEqual([]);
    const dead = edit(begin(), (c) => void (enc(c).piles.hand.find((h) => h.uid === cardUid(2))!.dead = true));
    expect(said(dead)).toContain("Hair of the Dog triggers.");
  });
});
