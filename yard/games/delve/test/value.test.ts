// The course's value: its fight state in Wren's health at a search's leaf (the contract's `value`, X4b;
// docs/yard/delve/mechanic/synthesis.md 6.1), sized from the rules and checked by behaviour, never by a win rate. The
// unit that owns mechanics/course/value.ts owns these examples: round 3's mend and round 4's term (16.1 item 5; LN64),
// and from T4 round 4 the leaf's terms for the three roads and the wave, each on a position (16.0 item 8; LN89, LN90,
// LN92 (5)), with what stands beside the course. A break is a leaf planted with one term off (a `Leaf`) or one line
// changed (a planted copy of value.ts).

import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { Entry } from "./helpers/course-fixture.ts";
import { edit, fightOf, fixture } from "./helpers/course-fixture.ts";

// ---- positions, leaves and the player --------------------------------------------------------------------------------

/** The searching player's row on a position: its payload. */
function chosen(game: Game, s: GameState): string {
  const player = makeBot(game, { bot: "t2" });
  player.reset();
  return player.decide(observe(game, s), publicModel(game, s)).key.replace(/^endTurn:/, "");
}

/** The searching player's row on a position, as the kinds it lays, left to right. */
function laid(game: Game, s: GameState): string[] {
  return chosen(game, s).split(",").filter((p) => p !== "").map((p) => s.run.deck[Number(p.split("@")[0]) as CardUid]!.card.replace(/^delve_/, ""));
}

/** A thing set standing for a position: its kind, a wall's health, a spike's number, or beside the course (a Lampstone, a Temper). */
type Stand = { readonly k: KindKey; readonly health?: number; readonly n?: number; readonly beside?: boolean };

/**
 * Sets `stands` on the course in order from block 0 (one beside the course holds no block), as the Work leaves them:
 * each card leaves its pile for the exhausted pile. The hand becomes `hand` and every other card goes to `rest`. A kind
 * is taken from the deck in uid order, so a deck lists first the copies a position stands or holds.
 */
function position(s: GameState, game: Game, stands: readonly Stand[], hand: readonly KindKey[], rest: "discard" | "unseen"): GameState {
  return edit(
    s,
    (es, c) => {
      const all = (Object.keys(s.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
      const used = new Set<CardUid>();
      const take = (k: KindKey): CardUid => {
        const u = all.find((x) => s.run.deck[x]!.card === kindId(k) && !used.has(x));
        if (u === undefined) throw new Error(`no ${k} left in the deck`);
        used.add(u);
        return u;
      };
      const p = es.enc.piles;
      p.hand = [];
      p.window = [];
      p.unseen = [];
      p.discard = [];
      p.exhausted = [];
      c.built = [];
      let at = 0;
      for (const x of stands) {
        const u = take(x.k);
        p.exhausted.push(u);
        const inst = s.run.deck[u]!;
        c.built.push({ uid: u, card: inst.card, tier: inst.tier, at: x.beside === true ? -1 : at++, width: x.beside === true ? 0 : 1, health: x.health ?? 0, flat: false, n: x.n ?? 0 });
      }
      c.built.sort((a, b) => a.at - b.at);
      for (const k of hand) p.hand.push({ uid: take(k), paired: false });
      for (const u of all) if (!used.has(u)) p[rest].push(u);
    },
    game,
  );
}

/** The fixture's Great Tor (999 health, so six Works are left) on a deck, with things standing and a hand; `tor` its health. */
function atTheTor(deck: readonly Entry[], stands: readonly Stand[], hand: readonly KindKey[], tor: number | null = null, game: Game = fixture): GameState {
  const s = position(fightOf("tor", deck, { game }), game, stands, hand, "unseen");
  return tor === null ? s : edit(s, (es) => void (es.enc.enemies[0]!.hp = tor), game);
}

// ---- round 3's mend (synthesis 6.1, 16.1 item 5, 16.3; LN64) ---------------------------------------------------------

// ---- the cairn road: Drive Home's count (round 4's term on round 5's count; round 6's road term; LN89, LN90) ----------

describe("the cairn road at the leaf: a Cairn standing is worth what a later Drive Home gets from it (rounds 4 to 6)", () => {

  // LN89 and LN92 (5): the owner, on the Cairn, "that had better be in the very first position". LN90: a measure of a
  // player that misses such a play is not trusted until it is mended.
  it("LN89: with two Cairns and a Drive Home in hand and three blocks free, the row is Cairn, Cairn, Drive Home", () => {
    const s = atTheTor(["drive", "cairn", "cairn", "wall", "pick", "chisel", "brace", "brace"], [{ k: "wall", health: 10 }], ["drive", "cairn", "cairn"]);
    expect(laid(fixture, s)).toEqual(["cairn", "cairn", "drive"]);
  });
});

// ---- the mason's road: the Fold's count (round 5's term; round 6's road term; finding 7) ------------------------------

// ---- the smith's road: Temper beside the course (round 5's term; round 6's road term) ---------------------------------

// ---- what stands beside the course: it holds no block and yields at every Work (T4 round 4; LN87, LN88) ---------------

// ---- the wave: a written wave still to come is priced as foes in the room (round 6) -----------------------------------

// ---- LN112: the run's price of ore ------------------------------------------------------------------------------------
