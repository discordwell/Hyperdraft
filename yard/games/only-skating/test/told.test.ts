// What a player is told before it happens: a foe whose hit grows by itself says what it will be the next time
// (mechanics/line/grows.ts), in every fight of the game, and a god's feat landed while his Bailiff is away says why it pays
// nothing (mechanics/debt/away.ts).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS, FIGHT_KEYS, fight, foe } from "../content/keys.ts";
import { awayWords } from "../mechanics/debt/away.ts";
import { landPrice } from "../mechanics/line/observe.ts";
import type { DebtRun, Kind } from "../mechanics/types.ts";
import { DEBT, DEBT_EV, KINDS } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, flat, inHand, lineIn, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { marked, viewOf } from "./helpers/proof.ts";

/** Every foe whose hit is harder the next time by itself. */
const GROW = ["bailiff_flip", "bailiff_grind", "bailiff_hands", "bailiff_spin", "cook", "huntsman", "knight_captain", "lord", "marshal", "oathless", "old_no", "pay_wagon", "rails_bailiff", "shrine_walker", "swarm_mother", "velvet"];

type Shown = { readonly uid: number; readonly enemy: string; readonly intent: { readonly parts: readonly { readonly part: string; readonly perHit?: number }[] } | null };
const foesSeen = (s: GameState): readonly Shown[] => (observe(game, s).screen as unknown as { enemies: readonly Shown[] }).enemies;
const hitOf = (e: Shown | undefined): number | null => e?.intent?.parts.find((p) => p.part === "hit")?.perHit ?? null;
/** The move a foe shows, by its name: its cursor's action. */
const moveOf = (s: GameState, uid: number): string | null => {
  const e = read(game, s).enc.enemies.find((x) => (x.uid as number) === uid);
  const a = e === undefined || e.intent === null ? undefined : game.content.enemies[e.enemy]!.pattern.actions.find((x) => x.id === e.intent!.action);
  return a?.name ?? null;
};

/** Her turn begun with health for all they do and a Grip for each turn; Velvet hangs at 1 from the start, so her arm is out. */
const rested = (s: GameState): GameState =>
  edit(game, marked(s, { grip: 9, closing: 0 }), (es) => {
    es.run.hp = es.run.maxHp = 1e6;
    for (const e of es.enc.enemies) if (e.enemy === foe("velvet")) e.hp = 1;
  });

/** A fight with each of its rooms standing, first to last: landings of three kinds and more points than anybody has clear the one before. */
function roomsOf(k: string, difficulty: "regular" | "hard"): GameState[] {
  const out = [rested(fightOf(game, fight(k), Array.from({ length: 10 }, () => "ollie"), { act: FIGHTS[k]!.act, difficulty }))];
  const toCome = (s: GameState): number => read(game, s).enc.waves.filter((w) => w.came === 0).length;
  while (toCome(out.at(-1)!) > 0) {
    let s = out.at(-1)!;
    // Some places keep a foe out of reach until those before him are down, or the row's thing is over.
    while (toCome(s) === toCome(out.at(-1)!)) {
      const on = plantHand(game, s, ["ollie"]);
      s = marked(play(game, on, inHand(game, on, "ollie")[0]!).state, { bar: { spin: 1, grind: 1, hands: 1, flip: 0 }, trickPoints: 1e6, sand: 0, grabbedBy: null });
      const { lands, thing } = viewOf(s);
      const first = read(game, s).enc.enemies[0]!.uid as number;
      s = rested(endTurn(game, s, thing !== null && !lands.some((l) => l.foe === first) ? "thing" : `land:${(lands.find((l) => l.foe === first) ?? lands[0]!).foe}`).state);
    }
    out.push(s);
  }
  return out;
}

describe("a hit that grows by itself", () => {
  it("is told ahead: in every fight, what a foe is told to hit for the next time is what it then hits for", () => {
    const told = new Set<string>();
    /** Those whose hit grew with nothing told: each grows by what she does or by who stands, and its trait says how. */
    const untold = new Set<string>();
    const wrong: string[] = [];
    for (const k of FIGHT_KEYS) {
      for (const difficulty of ["regular", "hard"] as const) for (const room of [...roomsOf(k, difficulty), ...(k === "a1-first-boots" ? KINDS.map((god) => rested(owing(god, false))) : [])]) {
        let s = room;
        /** By foe and move: the hit it was last shown with, and what it was told to be next. */
        const said = new Map<string, { readonly was: number; readonly to: number | null }>();
        for (let turn = 1; turn <= 7; turn++) {
          const grows = viewOf(s).grows;
          for (const e of foesSeen(s)) {
            const move = moveOf(s, e.uid);
            const hit = hitOf(e);
            if (move === null || hit === null) continue;
            const before = said.get(`${e.uid} ${move}`);
            const to = grows.find((x) => x.uid === e.uid)?.to ?? null;
            if (before !== undefined && before.to !== null && before.to !== hit) wrong.push(`${k}, ${difficulty}, turn ${turn}: ${e.enemy}'s ${move} was told to be ${before.to} and is ${hit}`);
            if (before !== undefined && before.to === null && hit > before.was) untold.add(e.enemy);
            if (to !== null) told.add(e.enemy);
            said.set(`${e.uid} ${move}`, { was: hit, to });
          }
          const next = endTurn(game, s, "ride").state;
          if (next.screen.screen !== "encounter") break;
          s = rested(next);
        }
      }
    }
    expect(wrong).toEqual([]);
    expect([...told].sort()).toEqual(GROW);
    expect([...untold].sort()).toEqual(["bedtime", "pay_wagon", "trooper"]);
  }, 240_000);
});

// ---- a god's feat with his Bailiff away ------------------------------------------------------------------------------------

/** Owing one god, his Bailiff standing or already out for the fight. */
const owing = (god: Kind, out: boolean): GameState => {
  const debt = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "regrowth", god, act: 1, debt: 1 }], owed: [{ id: 1, god, blessing: "regrowth", act: 1, from: "stash" }], nextId: 2 });
  const s = edit(game, fightOf(game, fight("a1-first-boots"), Array.from({ length: 12 }, () => "ollie"), { debt }), (es) => {
    for (const e of es.enc.enemies) e.hp = e.maxHp = 9999;
    es.enc.player.block = 99;
  });
  if (!out) return s;
  // He is knocked out by a landing that pays him nothing.
  const his = read(game, s).enc.enemies.find((e) => (e.enemy as string).includes("bailiff"))!;
  const weak = edit(game, s, (es) => void (es.enc.enemies.find((e) => e.uid === his.uid)!.hp = 1));
  return endTurn(game, play(game, weak, inHand(game, weak, "ollie")[0]!).state, `land:${his.uid}`).state;
};
const at = (s: GameState): number => read(game, s).enc.enemies[0]!.uid as number;
const says = (events: readonly unknown[], ev: string): number[] => flat(events as never).flatMap((e) => (e.e === "mech" && e.by === DEBT && e.ev === ev ? [e.n] : []));
const landWords = (s: GameState): string => landPrice(read(game, s), lineIn(game, s), at(s)).words;

describe("a god's feat landed while his Bailiff is away", () => {
  it.each(KINDS)("says before and as it lands that it pays nothing, and nothing of it while he stands (%s)", (god) => {
    const four = (s: GameState): GameState => marked(plantHand(game, s, ["ollie"], 3), { bar: { spin: 4, grind: 4, hands: 4, flip: 4 } });
    const gone = four(owing(god, true));
    expect(viewOf(gone).counter).toBe(awayWords(god));
    expect(landWords(gone)).toContain(awayWords(god));
    const landed = endTurn(game, play(game, gone, inHand(game, gone, "ollie")[0]!).state, `land:${at(gone)}`);
    expect(says(landed.events, DEBT_EV.away)).toEqual([KINDS.indexOf(god)]);
    expect(says(landed.events, DEBT_EV.letGo)).toEqual([]);

    const here = four(owing(god, false));
    expect([viewOf(here).counter, landWords(here)].join(" ")).not.toContain(awayWords(god));
    const paid = endTurn(game, play(game, here, inHand(game, here, "ollie")[0]!).state, `land:${at(here)}`);
    expect(says(paid.events, DEBT_EV.away)).toEqual([]);
    expect(says(paid.events, DEBT_EV.letGo)).toHaveLength(1);
  });
});
