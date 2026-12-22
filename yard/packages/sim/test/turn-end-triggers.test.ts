// "At the end of your turn, gain 5 Block" on a relic or a Power did nothing in any game whose module did not think to
// fire it. Here every game's pack is read for the pieces that carry one, and each is held: it fires once an end of turn,
// before the enemies act, whatever end is chosen, and not where an end leaves the turn going on.

import { expect, it } from "vitest";
import type { CardDef, Game, GameEvent, GameState, LogEntry, RelicDef, RelicId, Trigger } from "@yard/core";
import { cardUid, createLog, encSim, payloadsOf, relicId, step } from "@yard/core";
import { gameIds, packUrl, readManifest } from "../../core/node/manifest.ts";
import { encounterState, rand, randomEncounterSetup } from "../src/index.ts";

/** What a held trigger does here, so its condition or an effect that changes nothing never hides a firing. */
const seen = (t: Trigger): Trigger => (t.on === "turnEnd" ? { on: "turnEnd", when: null, effect: [{ op: "block", amount: 1 }] } : t);
const ends = (ts: readonly Trigger[] | undefined): number => (ts ?? []).filter((t) => t.on === "turnEnd").length;

/** The relic no pack holds yet, so a game with no such piece of its own is held too. */
const MADE: RelicId = relicId("test_five_block");
const made: RelicDef = { id: MADE, name: "Five", rarity: "common", passives: { triggers: [{ on: "turnEnd", when: null, effect: [{ op: "block", amount: 5 }] }], statics: [] } };

type Piece = { readonly name: string; readonly n: number; readonly relic?: RelicId; readonly card?: CardDef };

function piecesOf(game: Game): Piece[] {
  const relics = Object.values(game.content.relics).map((r): Piece => ({ name: r.id, n: ends(r.passives.triggers), relic: r.id }));
  const cards = Object.values(game.content.cards).map((c): Piece => ({ name: c.id, n: c.type === "junk" ? 0 : ends(c.base.passives?.triggers), card: c }));
  return [...relics, ...cards].filter((p) => p.n > 0);
}

/** The pack with every such trigger made plain to see, and the relic of this file in it. */
function plain(game: Game): Game {
  const relics = Object.fromEntries(Object.values(game.content.relics).map((r) => [r.id, { ...r, passives: { ...r.passives, triggers: r.passives.triggers.map(seen) } }]));
  const face = <F extends { readonly passives?: { readonly triggers: readonly Trigger[] } }>(f: F): F => (f.passives === undefined ? f : { ...f, passives: { ...f.passives, triggers: f.passives.triggers.map(seen) } });
  const cards = Object.fromEntries(Object.values(game.content.cards).map((c) => [c.id, c.type === "junk" ? c : { ...c, base: face(c.base), upgraded: face(c.upgraded) }]));
  return { ...game, content: { ...game.content, relics: { ...relics, [MADE]: made }, cards } } as Game;
}

/** A fight of the pack's with the piece in force. */
function fightWith(game: Game, p: Piece): GameState {
  for (let n = 1; ; n++) {
    const setup = randomEncounterSetup(game, rand(n));
    const deck = [...(p.card === undefined ? [] : [p.card.id]), ...game.content.starterDeck].map((card) => ({ card, upgraded: false }));
    const s = encounterState(game, { ...setup, deck, relics: p.relic === undefined ? [] : [p.relic], flags: [], hp: game.content.economy.maxHp }, n);
    if (s.screen.screen !== "encounter" || s.screen.enc.pending !== null) continue;
    if (p.card === undefined) return s;
    // The Power has been played.
    const { piles } = s.screen.enc;
    const uid = cardUid(Object.values(s.run.deck).find((c) => c.card === p.card!.id)!.uid);
    piles.hand = piles.hand.filter((h) => h.uid !== uid);
    for (const k of ["unseen", "window", "discard"] as const) piles[k] = piles[k].filter((u) => u !== uid);
    piles.habits.push(uid);
    return s;
  }
}

/** How often a turnEnd trigger fires as this end is pressed: in the turn's own end, and in all that follows it. */
function fired(game: Game, s: GameState, payload: string): readonly [number, number] {
  const r = step(game, s, { t: "endTurn", payload });
  if (!r.ok) throw new Error(`${payload}: ${r.rejected.reason}`);
  const flat = (xs: readonly LogEntry[]): GameEvent[] => xs.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
  const count = (own: boolean): number => flat(r.events.filter((b) => (b.block === "endTurn") === own)).filter((e) => e.e === "triggered" && e.on === "turnEnd").length;
  return [count(true), count(false)];
}

for (const m of gameIds().map(readManifest).filter((x) => x.rules !== "own")) {
  it(`${m.id}: each "At the end of your turn" of its relics and Powers happens once a turn`, async () => {
    const pack = ((await import(packUrl(m))) as Record<string, Game>)[m.pack.export]!;
    const game = plain(pack);
    for (const p of [{ name: MADE, n: 1, relic: MADE }, ...piecesOf(pack)] as Piece[]) {
      const s = fightWith(game, p);
      const es = encSim({ game, state: s, log: createLog(false) });
      const { menu, problem, goesOn } = payloadsOf(game);
      const offered = menu(es).filter((x) => problem(es, x) === null);
      expect(offered.some((x) => (goesOn?.(es, x) ?? null) === null), `${p.name}: an end of the turn`).toBe(true);
      for (const x of offered.slice(0, 6)) expect(fired(game, s, x), `${p.name}, end "${x}"`).toEqual([(goesOn?.(es, x) ?? null) === null ? p.n : 0, 0]);
    }
  });
}
