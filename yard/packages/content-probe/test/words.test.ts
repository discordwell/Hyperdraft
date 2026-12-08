// The probe states its own words and statuses (BUILD.md X3): a fifth status, Rush, and other names for the four, with no
// edit to core. Core's machinery plays Rush from the table alone, the text game names everything in the probe's words,
// and the lab's games play exactly as they did under the classic table.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Action, CardUid, EventBlock, Game, GameEvent, GameState } from "@yard/core";
import { changeStacks, createLog, encSim, legalActions, newRun, observe, seed, statusTableFaults, step } from "@yard/core";
// The text game by path: this package's own dependencies are core and the mechanics.
import { actionNames, narrate, renderObservation } from "../../protocol/src/index.ts";
import { PROBE_RUSH, PROBE_STATUSES, probeFive, probeGame } from "../src/index.ts";

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error(`not in an encounter: ${s.screen.screen}`);
  return s.screen.enc;
};

/** A run of `game` whose first hand holds the Rush card. */
function withRushInHand(game: Game): { state: GameState; rush: CardUid } {
  const state = structuredClone(newRun(game, { seed: seed(1), difficulty: "regular" }));
  const uid = Number(Object.entries(state.run.deck).find(([, c]) => c.card === PROBE_RUSH)![0]) as CardUid;
  const piles = encOf(state).piles;
  if (!piles.hand.some((h) => h.uid === uid)) {
    const out = piles.hand[0]!.uid;
    for (const pile of [piles.window, piles.unseen, piles.discard]) {
      const at = pile.indexOf(uid);
      if (at >= 0) pile[at] = out;
    }
    piles.hand[0] = { ...piles.hand[0]!, uid };
  }
  return { state, rush: uid };
}

function act(game: Game, s: GameState, action: Action) {
  const r = step(game, s, action, { events: true });
  if (!r.ok) throw new Error(`rejected: ${r.rejected.reason}`);
  return r;
}

const stacks = (s: object, id: string) => (s as Record<string, number>)[id] ?? 0;

describe("the probe's statuses", () => {
  it("are five, each a behaviour of core's list, and the table plays", () => {
    expect(PROBE_STATUSES.map((d) => d.name)).toEqual(["Might", "Marked", "Rattled", "Burning", "Rush"]);
    expect(statusTableFaults(PROBE_STATUSES)).toEqual([]);
  });

  it("every unit starts a fight with all five at 0", () => {
    const s = newRun(probeFive, { seed: seed(1), difficulty: "regular" });
    expect(Object.keys(encOf(s).player.statuses)).toEqual(["grit", "exposed", "shaken", "bleeding", "rush"]);
    for (const e of encOf(s).enemies) expect(stacks(e.statuses, "rush")).toBe(0);
  });

  it("Rush adds to your hits, shows in the hand's numbers, fades by 1 as your turn ends, and stops at its cap", () => {
    const { state, rush } = withRushInHand(probeFive);
    const before = observe(probeFive, state);
    const r = act(probeFive, state, { t: "play", card: rush, target: null });
    expect(stacks(encOf(r.state).player.statuses, "rush")).toBe(3);
    const obs = observe(probeFive, r.state);
    expect(narrate(r.events, before, obs)).toContain("You have 3 Rush.");
    // The plain hit of 6 reads 9 in the hand (rule 47) and lands 9.
    const v = obs.screen.view === "encounter" ? obs.screen : null;
    const strike = v!.hand.find((h) => h.text === "Deal 9 damage.");
    expect(strike).toBeDefined();
    const target = encOf(r.state).enemies[0]!.uid;
    const hit = act(probeFive, r.state, { t: "play", card: strike!.uid as CardUid, target });
    const all = (x: EventBlock | GameEvent): GameEvent[] => ("block" in x ? x.children.flatMap(all) : [x]);
    const landed = hit.events.flatMap(all);
    expect(landed).toContainEqual(expect.objectContaining({ e: "hit", amount: 9, attack: true }));
    // It ticks at the end of its owner's side's turn.
    const ended = act(probeFive, hit.state, { t: "endTurn", spend: [], optionalFirst: false });
    expect(stacks(encOf(ended.state).player.statuses, "rush")).toBe(2);
    // Its stacks never pass 9.
    const es = encSim({ game: probeFive, state: structuredClone(r.state), log: createLog(false) });
    changeStacks(es, { unit: "player" }, "rush", 20);
    expect(stacks(es.enc.player.statuses, "rush")).toBe(9);
  });

  it("the text game names Rush and says what it does, from its behaviour, its ticks and its cap", () => {
    const { state, rush } = withRushInHand(probeFive);
    const s = act(probeFive, state, { t: "play", card: rush, target: null }).state;
    const text = renderObservation(observe(probeFive, s)).split("\n");
    expect(text.find((l) => l.startsWith("You: "))).toContain("Rush 3");
    expect(text).toContain("Note: Rush adds 1 damage per stack to each hit of its owner's attacks, and loses 1 stack at the end of its owner's side's turn. It never goes above 9.");
  });

  it("the four it shares with the classic table keep their behaviours: the lab's games play as they did", () => {
    // The probe under its own table, and the same probe under the classic four (no table stated): the same legal
    // actions and the same events at every step of a seeded run, so the names and the unused fifth change no play.
    for (const n of [1, 2, 3, 4]) {
      const own = probeGame(n).game;
      const { statuses: _s, words: _w, ...rest } = own;
      const classic: Game = rest;
      let a = newRun(own, { seed: seed(n), difficulty: "regular" });
      let b = newRun(classic, { seed: seed(n), difficulty: "regular" });
      let pick = n;
      for (let i = 0; i < 400 && a.screen.screen !== "over"; i++) {
        const la = legalActions(own, a);
        expect(legalActions(classic, b).map((l) => l.key)).toEqual(la.map((l) => l.key));
        pick = (pick * 1103515245 + 12345) % 2147483648;
        const action = la[pick % la.length]!.action;
        const ra = act(own, a, action);
        const rb = act(classic, b, action);
        expect(JSON.stringify(rb.events)).toBe(JSON.stringify(ra.events));
        a = ra.state;
        b = rb.state;
      }
    }
  });
});

describe("the probe's words", () => {
  it("a fight's screen is headed by the probe's word for a fight", () => {
    const s = newRun(probeFive, { seed: seed(1), difficulty: "regular" });
    expect(renderObservation(observe(probeFive, s)).split("\n")).toContain("Bout:");
  });

  it("the board names its days off and the actions between fights in the probe's words, and a bout begins from it", () => {
    // Enemies of 1 HP, so a seeded player reaches the board; the words are what this reads.
    const c = probeFive.content;
    const soft: Game = { ...probeFive, content: { ...c, enemies: Object.fromEntries(Object.entries(c.enemies).map(([k, e]) => [k, { ...e, hp: 1 }])) as typeof c.enemies } };
    for (let n = 1; n <= 20; n++) {
      let s = newRun(soft, { seed: seed(n), difficulty: "regular" });
      let pick = n;
      for (let i = 0; i < 2000 && s.screen.screen !== "over"; i++) {
        if (s.screen.screen === "board") {
          const obs = observe(soft, s);
          expect(renderObservation(obs)).toMatch(/^Leads \(\d+ spare days left/m);
          const named = actionNames(obs);
          for (const name of named.map((x) => x.name)) expect(["rest", "study", "fence", "walk the beat"]).not.toContain(name);
          // The first board that offers a lead: following it starts a bout.
          const follow = named.find((x) => x.name.startsWith("follow "));
          if (follow !== undefined) {
            const r = act(soft, s, follow.legal.action);
            expect(narrate(r.events, obs, observe(soft, r.state)).some((l) => l.startsWith("A bout begins: "))).toBe(true);
            return;
          }
          expect(named.map((x) => x.name).some((x) => x === "nap" || x === "idle")).toBe(true);
        }
        const legal = legalActions(soft, s);
        pick = (pick * 1103515245 + 12345) % 2147483648;
        // In a fight, a card aimed at an enemy when one is listed; elsewhere any listed action.
        const aimed = legal.filter((l) => l.action.t === "play" && l.action.target !== null);
        const from = s.screen.screen === "encounter" && aimed.length > 0 ? aimed : legal;
        s = act(soft, s, from[pick % from.length]!.action).state;
      }
    }
    throw new Error("no seeded run reached the board");
  });
});

describe("core holds none of the probe's words", () => {
  it("no file of core's source names Rush or the probe's words", () => {
    const words = [/\brush\b/i, /\bbouts?\b/, /spare days?/, /\bRattled\b/, /The prober/, /\bthe Stall\b/i];
    const root = new URL("../../core/src/", import.meta.url).pathname;
    const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(join(dir, d.name)) : d.name.endsWith(".ts") ? [join(dir, d.name)] : []));
    const found = files(root).flatMap((f) => words.filter((w) => w.test(readFileSync(f, "utf8"))).map((w) => `${f}: ${w}`));
    expect(found).toEqual([]);
  });
});
