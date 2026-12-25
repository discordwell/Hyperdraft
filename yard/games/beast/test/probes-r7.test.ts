// T5 r7 p0 (beast's probes, round 7, a look-fix round): one test for each defect this round's lookers found on the
// screen the text game draws (results/T5/r7/p0/looker-screen.md S1 to S11, looker-first-timer.md F1 to F15), played on
// the pack through the engine and read as the text game narrates it. Each fails on the lane's head a56ded4aa for the
// reason its name gives.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { caseId, createLog, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { relicFeatures } from "../../../packages/sim/src/policy.ts";
import { PRIOR_RATES } from "../../../packages/sim/src/run-policy.ts";
import { REFERENCE } from "../players/forks.ts";
import { game as pack } from "./helpers/as-it-was.ts";
import { PREFIX, trophyId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { cageObserve } from "../mechanics/cage/words.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { TROPHY_KEYS } from "../mechanics/types.ts";
import { cageIn, edit, putIn, read } from "./helpers/cage-fixture.ts";

/** A fight of the pack: the case by its key (content/fights.ts), the deck these kinds in order, trophies, at full health; its start's log kept. */
function packFight(deck: readonly KindKey[], o: { readonly fight?: string; readonly relics?: readonly TrophyKey[]; readonly hp?: number; readonly log?: ReturnType<typeof createLog> } = {}): GameState {
  return encounterState(
    pack,
    { caseId: caseId(`${PREFIX}${o.fight ?? "moths"}`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: (o.relics ?? []).map(trophyId), flags: [], hp: o.hp ?? pack.content.economy.maxHp },
    1,
    o.log,
  );
}

const ed = (s: GameState, f: Parameters<typeof edit>[1]): GameState => edit(s, f, pack);
const uidOf = (s: GameState, i: number): number => read(s, pack).enc.enemies[i]!.uid;

/** The legal action whose key `pick` takes, stepped: its state and the text game's lines for it. */
function told(s: GameState, pick: (key: string) => boolean): { readonly state: GameState; readonly lines: readonly string[] } {
  const obs = observe(pack, s);
  const l = legalActions(pack, s).find((x) => pick(x.key));
  if (l === undefined) throw new Error(`no such action among ${legalActions(pack, s).map((x) => x.key).join(", ")}`);
  const r = step(pack, s, l.action, { events: true });
  if (!r.ok) throw new Error(`refused: ${l.key}`);
  return { state: r.state, lines: narrate(r.events, obs, observe(pack, r.state)) };
}

/** The cage's view and its lines in the text game. */
const viewOf = (s: GameState): CageView => cageObserve(read(s, pack), cageIn(s, pack)) as unknown as CageView;

/** The first moth in the cage on `bars` bars. */
const mothIn = (bars: number, deck: readonly KindKey[] = STARTER, relics: readonly TrophyKey[] = []): GameState =>
  ed(packFight(deck, { relics }), (es, c) => {
    putIn(es, c, es.enc.enemies[0]!.uid);
    c.bars = bars;
  });

describe("T5 r7: the screen's defects the lookers found", () => {
  // S1: "End turn" typed alone played the burst on a short cage whose control offered a hold too.
  it("S1: a typed bare End turn is refused where the control offers a burst and a hold, naming both; where it offers one end, it ends the turn", () => {
    const short = mothIn(1);
    const obs = observe(pack, short);
    const parsed = parseCommand("End turn", actionNames(obs), obs, pack);
    expect(parsed.ok).toBe(true);
    const r = step(pack, short, parsed.ok ? parsed.legal.action : (undefined as never));
    expect(r.ok).toBe(false);
    const why = r.ok ? "" : JSON.stringify(r);
    const price = 6 * CAGE_TUNING.doorPrice / 2;
    expect(why).toContain("End turn: the cage bursts (1 gets out)");
    expect(why).toContain(`End turn: hold the door (take ${price})`);
    // Bars that hold: one end, and End turn shuts the door.
    const holds = mothIn(20);
    const o2 = observe(pack, holds);
    const p2 = parseCommand("End turn", actionNames(o2), o2, pack);
    const r2 = p2.ok ? step(pack, holds, p2.legal.action) : null;
    expect(r2?.ok).toBe(true);
    expect(r2?.ok === true ? read(r2.state, pack).enc.defeated.length : 0).toBe(1);
  });

  // S5, F6: once a twin was shut in, the cage's lines dropped the other's number while the Enemies list kept it.
  it("S5: a thing keeps its number in the cage's lines once its twin is shut in", () => {
    const s = ed(packFight(STARTER), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      putIn(es, c, es.enc.enemies[1]!.uid);
      c.bars = 20;
    });
    const last = uidOf(s, 2);
    const after = told(s, (k) => k === "endTurn:press").state;
    expect(viewOf(after).things.map((x) => x.name)).toEqual([`D-Class ${last}`]);
  });

  // Looker-rules finding 6: the cage and the dare stated no trophy's worth (core `Mechanic.relicWorth`), so the run
  // policy scored all fifteen 0: no run bought one, and the opening's three went by the offer's order (The Biscuit Tin in 40 of 40).
  it("finding 6: every trophy states what it is worth a fight, and the run policy weighs it", () => {
    const mods = [pack.rules.mechanics.defining, pack.rules.mechanics.risk!];
    const worth = (k: TrophyKey): number => mods.reduce((n, m) => n + (m.relicWorth?.(pack, trophyId(k)) ?? 0), 0);
    // A3 r1: every trophy the pack holds (the pool's are added by their parts, and each must state its worth too). The
    // four core acts through its own passives (Snack Bag, Clipboard, Sticky Note, Reading Glasses) state no module worth:
    // the run policy weighs their passives, and a module worth on top would count each twice (P-trophies' report).
    const held = TROPHY_KEYS.filter((k) => trophyId(k) in pack.content.relics);
    const byCore = (k: TrophyKey): boolean => { const p = pack.content.relics[trophyId(k)]!.passives; return p.triggers.length + p.statics.length > 0; };
    const moduleRead = held.filter((k) => !byCore(k));
    expect(moduleRead.length).toBeGreaterThan(0);
    for (const k of moduleRead) expect([k, worth(k) > 0]).toEqual([k, true]);
    // Each trophy is read by one module, or by core's passives alone; the Stunt Mat by two, for its Block is the cage's and its forfeits are the dare's (2026-12-23).
    for (const k of moduleRead) expect([k, mods.filter((m) => (m.relicWorth?.(pack, trophyId(k)) ?? 0) > 0).length]).toEqual([k, k === "stunt_mat" ? 2 : 1]);
    for (const k of held.filter(byCore)) expect([k, worth(k)]).toEqual([k, 0]);
    expect(mods.reduce((n, m) => n + (m.relicWorth?.(pack, "beast_nothing" as never) ?? 0), 0)).toBe(0);
    const rates = { plays: 15, turns: 3, hooks: {} } as never;
    for (const k of moduleRead) expect([k, (relicFeatures(pack.content.relics[trophyId(k)]!, 15, rates, 0, pack)['misc'] ?? 0) > 0]).toEqual([k, true]);
    for (const k of held.filter(byCore)) expect([k, Object.values(relicFeatures(pack.content.relics[trophyId(k)]!, 15, PRIOR_RATES, 0, pack)).some((v) => v > 0)]).toEqual([k, true]);
  });

  // Looker-rules finding 1: the forks' reference was the turn search at its defaults, which a search five times as wide
  // beat on 5.1% of turns, while the gate's measuring player keeps one node of each outcome; round 5 closed every fork on
  // it.
  it("finding 1: the forks' reference player is the gate's trusted beam, with the boss searched four turns ahead", () => {
    expect(REFERENCE).toMatchObject({ bot: "t2", t2: { probes: true, distinct: true }, bossC3: { width: 4, rollouts: 6, horizon: 4 } });
  });
});
