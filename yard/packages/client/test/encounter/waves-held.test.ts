// What the game check asked of the screen (game2-check, core2-client-asks "game2-check", 2026-12-04): an enemy that
// arrives in a spend that also closes the case is named by its kind, and held symbols placed as a kill opens the next
// beat fly from the held tray to their step while the log says "Held:". The owner will not playtest (2026-12-04), so
// what the screen shows must be what the rules did.
//
// Regressions (screen M3, 2026-12-04): the client named an enemy no observation showed "Enemy 3" (its plate's
// tooltip, the inspect panel, the heart tag), and a kill's open beat filled the step's rings with nothing flying, the
// tray emptied at the press because it read the newest observation, not the replay.

import { describe, expect, it } from "vitest";
import type { CardSymbol, Game, GameState } from "@yard/core";
import { legalActions, parseSpendPayload } from "@yard/core";
import { noir } from "@yard/content-noir";
import { EncounterFx } from "../../src/encounter/fx/fx.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { Rect } from "../../src/shared/layout/screens.ts";
import { testStore } from "../shared/store-runs.ts";
import { edit, enc, start } from "../../../protocol/test/truth/helpers.ts";
import { wayOut } from "../../../content-noir/test/verify/way-out.ts";
import { tellChip } from "../../src/encounter/chips.ts";
import { assets, frameAt, render, tagsWith } from "./helpers.ts";

function storeOn(state: GameState, speed: "normal" | "instant" = "normal", game: Game = noir) {
  const t = testStore();
  t.store.setSettings({ speed });
  t.store.load(new Session(game, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  t.clock.advance(400);
  return t;
}

const keyOf = (state: GameState, pred: (a: ReturnType<typeof legalActions>[number]["action"]) => boolean, game: Game = noir): string => {
  const l = legalActions(game, state).find((x) => pred(x.action));
  if (l === undefined) throw new Error("no such legal action");
  return l.key;
};

describe("an enemy that comes in as the case closes", () => {
  it("is named by its kind, Yard Bull, wherever the screen names him, though no observation ever shows him", async () => {
    await assets();
    // The Jungle with beat 2 pre-loaded by held symbols (rule 28): two lips fill Not a bull, the jungle scatters, the
    // cleared room brings the first bull, and the held symbols close the case in the same spend.
    const s = edit(start(noir, { case: "the_jungle_under_the_viaduct", deck: ["sweet_talk", "sweet_talk", ...Array<string>(8).fill("duck")] }), (c) => {
      enc(c).progress.held = { symbols: ["lens", "lens", "key", "key", "key"], wilds: 0 };
    });
    const t = storeOn(s);
    expect(t.store.press(keyOf(s, (a) => a.t === "endTurn" && a.payload === "1,2"))).toBeNull();
    let named: string | null = null;
    for (let i = 0; i < 400 && t.store.timeline.busy(); i++) {
      t.clock.advance(16);
      const m = encounterModel(t.store.getSnapshot(), frameAt(1440, 900), noir.content);
      if (m !== null && m.pv.enemies.some((e) => e.uid === 3)) named = m.enemyName(3);
    }
    // Numbered only beside another of his name (the words build's lookers, 2026-12-09).
    expect(named).toBe("Yard Bull");
    expect(t.store.enemyName(3)).toBe("Yard Bull");
  });
});

describe("held symbols a kill's open beat takes", () => {
  it("fly from the held tray to the step that takes them, and the log says Held", async () => {
    await assets();
    // The Ledger Cage with every step but the Ragman done and the rag chute's two held (game2-check's case; the chute
    // asks 2 since tune-fights, 2026-12-06).
    const s = edit(start(wayOut, { case: "the_ledger_cage", deck: Array<string>(10).fill("jab") }), (c) => {
      const e = enc(c);
      for (const b of e.progress.beats.slice(0, 2)) for (const st of b.steps) Object.assign(st, { filled: true, placed: 3 });
      Object.assign(e.progress.beats[2]!.steps.find((st) => st.key === "dots_page")!, { filled: true, placed: 3 });
      e.progress.held = { symbols: ["boot", "key"], wilds: 0 };
      const ragman = e.enemies.find((x) => x.enemy === "ragman")!;
      ragman.hp = 1;
      e.enemies = [ragman];
    });
    const t = storeOn(s, "normal", wayOut);
    const asked: string[] = [];
    const fx = new EncounterFx(t.store, (sel): Rect => (asked.push(sel), sel === "[data-held]" ? { x: 40, y: 600, w: 60, h: 24 } : { x: 300, y: 40, w: 120, h: 60 }));
    const ragman = enc(s).enemies[0]!.uid;
    // The tray holds the three as the kill is played, from the presented View: the newest observation's is already empty.
    const before = encounterModel(t.store.getSnapshot(), frameAt(1440, 900), wayOut.content)!;
    expect(before.pv.held).toEqual({ symbols: ["boot", "key"], wilds: 0 });
    expect(t.store.press(keyOf(s, (a) => a.t === "play" && a.target === ragman, wayOut))).toBeNull();
    const during = encounterModel(t.store.getSnapshot(), frameAt(1440, 900), wayOut.content)!;
    expect(during.pv.held.symbols).toEqual(["boot", "key"]);
    const flown = new Map<string, { sym: CardSymbol; from: Rect; step: string | null }>();
    for (let i = 0; i < 400 && t.store.timeline.busy(); i++) {
      t.clock.advance(16);
      for (const it of fx.active())
        if (it.kind === "token" && !flown.has(it.id)) flown.set(it.id, { sym: it.sym, from: it.keys[0]!.r, step: it.step });
        else if (it.kind === "token" && it.step !== null) flown.get(it.id)!.step = it.step;
    }
    expect(asked).toContain("[data-held]");
    expect(encounterModel(t.store.getSnapshot(), frameAt(1440, 900), wayOut.content)?.pv.held ?? { symbols: [], wilds: 0 }).toEqual({ symbols: [], wilds: 0 });
    const tokens = [...flown.values()];
    expect(tokens.map((x) => x.sym).sort()).toEqual(["boot", "key"]);
    // Out of the tray, onto the rag chute.
    for (const x of tokens) {
      expect(x.from.y).toBeGreaterThan(560);
      expect(x.step).toBe("out_the_rag_chute");
    }
    expect(t.store.getSnapshot().announce).toContain("Held: 2 on Out the rag chute (2).");
    expect(t.store.getSnapshot().announce.some((l) => l.startsWith("Fill:"))).toBe(false);
  });

  it("fly from the spend into the tray when a spend holds them for a later beat", async () => {
    await assets();
    // The Ledger Cage with the page found and the Ragman standing: the open beat is his Defeat alone, so two Jabs' boots
    // are held for the rag chute (rule 28) and go into the tray.
    const cage = edit(start(wayOut, { case: "the_ledger_cage", deck: Array<string>(10).fill("jab") }), (c) => {
      const e = enc(c);
      for (const b of e.progress.beats.slice(0, 2)) for (const st of b.steps) Object.assign(st, { filled: true, placed: 3 });
      Object.assign(e.progress.beats[2]!.steps.find((st) => st.key === "dots_page")!, { filled: true, placed: 3 });
      e.enemies = e.enemies.filter((x) => x.enemy === "ragman");
    });
    const t = storeOn(cage, "normal", wayOut);
    const tray = { x: 40, y: 600, w: 60, h: 24 };
    const fx = new EncounterFx(t.store, (sel): Rect => (sel === "[data-held]" || sel === "[data-region=clip-rows]" ? tray : { x: 300, y: 40, w: 120, h: 60 }));
    expect(t.store.press(keyOf(cage, (a) => a.t === "endTurn" && parseSpendPayload(a.payload)!.spend.length === 2, wayOut))).toBeNull();
    const ended = new Map<string, { sym: CardSymbol; to: Rect }>();
    for (let i = 0; i < 600 && t.store.timeline.busy(); i++) {
      t.clock.advance(16);
      for (const it of fx.active()) if (it.kind === "token") ended.set(it.id, { sym: it.sym, to: it.keys[it.keys.length - 1]!.r });
    }
    expect([...ended.values()].filter((x) => x.to.y > 560).map((x) => x.sym)).toEqual(["boot", "boot"]);
    expect(t.store.getSnapshot().announce).toContain("2 held for a later step (boot, boot in all).");
  });
});

describe("the tell with a spend staged", () => {
  // The game check's question 2 (2026-12-04): the tell was read before the end-of-turn spend, so blocking the coal chute
  // in the turn of the tell stopped the room's rat and the wave brought 3 where the tell said 2. Ruling 24 (2026-12-04,
  // built in the retuning's engine) fixes who a told wave brings as its tell first shows, with rule 55's cap where it can
  // still cut them, so the screen draws the observation's tell whatever is staged.
  it("draws who the wave brings as its tell named them, the count a bound under the cap, the same with the chute blocked in the spend", async () => {
    await assets();
    const s = edit(start(noir, { case: "rats_in_the_coal_cellar_act1", deck: Array<string>(10).fill("jab"), hp: 200 }), (c) => {
      const e = enc(c);
      // Block the chute at 2 of 4, three rats on the coal, and the last wave (three rats, up to 4 since tune-summons,
      // 2026-12-06) told for next turn
      // (wave 1: wave 0 is the picker the calendar brings from day 9, rule 185).
      e.progress.beats[0]!.steps[0]!.placed = 2;
      e.waves[0]!.due = null;
      e.waves[1]!.due = e.turn + 1;
    });
    const t = storeOn(s, "instant");
    const o = t.store.getSnapshot().obs;
    const tell = o?.screen.view === "encounter" ? o.screen.scene.tell : null;
    // The room's rat comes before the wave if nothing is spent, so the cap can cut it: three, at most.
    expect(tell?.upTo).toBe(4);
    expect(tellChip(tell!).n).toBe("≤3");
    const drawn = (markup: string) => tagsWith(markup, { "data-tell-wave": "1" }).map((tag) => [tag.match(/data-tell-count="(\d+)"/)?.[1], tag.match(/data-tell="([^"]*)"/)?.[1]]);
    const before = drawn(render(t.store));
    expect(before).toEqual([["3", "3 Sewer Rats come in, up to 4 Sewer Rats on the board"]]);
    // Two Jabs' boots fill Block the chute: the room's rat does not come, the tell is as it was, and the wave fills the
    // room to its cap.
    for (const uid of enc(s).piles.hand.slice(0, 2).map((h) => h.uid)) t.store.stage(uid);
    expect(drawn(render(t.store))).toEqual(before);
    expect(t.store.press(t.store.endTurnKey()!)).toBeNull();
    const after = t.store.getSnapshot().obs;
    expect(after?.screen.view === "encounter" ? after.screen.enemies.length : -1).toBe(4);
  });

  // Rule 54 (2026-12-06, BRIEF 5.8): one who comes in during your turn is just in and does not act in the enemy turn
  // that follows, so the bull the spend brings in walks in behind the just-in mark with his move for the turn after.
  it("is gone with a spend staged that brings its wave in now: Not a bull scatters the jungle and the bull comes through the arch at once, just in", async () => {
    await assets();
    const s = edit(start(noir, { case: "the_jungle_under_the_viaduct", deck: Array<string>(10).fill("sweet_talk"), hp: 200 }), (c) => {
      const e = enc(c);
      // The bull at the arch told for next turn (wave 1; wave 0 is the razor man the calendar brings from day 9).
      e.waves[0]!.due = null;
      e.waves[1]!.due = e.turn + 1;
    });
    const t = storeOn(s, "instant");
    expect(tagsWith(render(t.store), { "data-tell-wave": "1" })).toHaveLength(1);
    // Two Sweet Talks' lips fill Not a bull: the Buzzard and the kid walk off, the room is clear, and the bull comes now.
    for (const uid of enc(s).piles.hand.slice(0, 2).map((h) => h.uid)) t.store.stage(uid);
    const markup = render(t.store);
    expect(tagsWith(markup, { "data-tell-wave": "1" })).toHaveLength(0);
    const plan = t.store.currentSession()!.plan(enc(s).piles.hand.slice(0, 2).map((h) => h.uid), false)!;
    expect(plan.actors.filter((a) => a.arrival?.enemy === "yard_bull").map((a) => [a.acts, a.justIn, a.hits])).toEqual([[false, true, 0]]);
    const bull = tagsWith(markup, { "data-arrival-of": "yard_bull" });
    expect(bull).toHaveLength(1);
    expect(bull[0]).toContain('data-just-in="true"');
    expect(tagsWith(markup, { "data-just-in-mark": "true" })).toHaveLength(1);
  });
});
