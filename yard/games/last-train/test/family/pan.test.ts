// The train's side of the ash pan (mechanics/ash/pan.ts): what burns, counts, discards or plays Cinders takes the hand's
// first and then the pan's, and a Cinder of the pan is thrown at a foe with one act. Everything done is held to what the
// page said before it (card-fights.ts).

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, legalActions, mechActName } from "../../../../packages/core/src/index.ts";
import { CARD_KEYS, CINDER } from "../../content/keys.ts";
import { KINDS } from "../../mechanics/train/cards.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { playsAsSaid } from "../helpers/ahead.ts";
import type { After, Fight, Ride } from "../helpers/card-fights.ts";
import { end, playCard, ride } from "../helpers/card-fights.ts";
import { seen } from "../helpers/own-cards.ts";
import { edit, read, trainIn } from "../helpers/train-fixture.ts";

const enc = (f: Fight) => read(f.s, f.game).enc;
/** The Cinders in a pile, by their cards. */
const inPile = (f: Fight, pile: "discard" | "exhausted" | "unseen"): number => enc(f).piles[pile].filter((uid) => f.s.run.deck[uid]?.card === CINDER).length;
const flings = (game: Game, s: GameState): string[] => legalActions(game, s).flatMap((l) => (l.key.startsWith("mech:train:cinder:") ? [l.key] : []));

/** Every Cinder of the hand, then of the pan, at the first foe. */
function throwAll(f: Fight): Fight {
  for (let s = f.s; ; ) {
    const key = legalActions(f.game, s).map((l) => l.key).find((k) => k.startsWith("mech:train:cinder:") || (k.startsWith("play:") && (s.run.deck[Number(k.split(":")[1]) as never] as { readonly card: string }).card === CINDER));
    if (key === undefined) return { ...f, s };
    s = playsAsSaid(f.game, s, key);
  }
}

describe("the hand's Cinders first, then the pan's", () => {
  it("burning one: the hand's, and with none there the pan's; with neither the card does what it does without", () => {
    const both = playCard(ride({ hand: ["clinkers_rake", "cinder"], pan: 2 }), 0, 1);
    expect([both.dealt, both.cinders, both.pan]).toEqual([9, 0, 2]);
    const pan = playCard(ride({ hand: ["clinkers_rake"], pan: 2 }), 0, 1);
    expect([pan.dealt, pan.pan, inPile(pan, "exhausted")]).toEqual([9, 1, 1]);
    expect(playCard(ride({ hand: ["clinkers_rake"] }), 0, 1).dealt).toBe(3);
  });

  it("burning every one takes both, and each is heard", () => {
    const f = playCard(ride({ hand: ["ash_hopper", "cinder"], cars: ["ash_blanket"], pan: 3 }), 0, 1);
    expect([f.dealt, f.block, f.cinders, f.pan]).toEqual([4 * 18, 4 * 6, 0, 0]);
  });

  it("counting them counts both and takes none", () => {
    const f = playCard(ride({ hand: ["hot_hooves", "cinder"], pan: 2 }), 0, 1);
    expect([f.dealt, f.cinders, f.pan]).toEqual([4 + 3 * 4, 1, 2]);
  });

  it("the card in the hand says what the count comes to now", () => {
    const says = (f: Fight): string => seen(f.game, f.s).hand[0]!.text;
    const hooves = ride({ hand: ["hot_hooves", "cinder"], pan: 2 });
    expect(says(hooves)).toMatch(/^Play: Deal 16 damage: 4, plus 4 for each Cinder you have\. Couple/);
    expect(playCard(hooves, 0, 1).dealt).toBe(16);
    expect(says(ride({ hand: ["hot_hooves"] }))).toMatch(/^Play: Deal 4 damage, plus 4 for each Cinder you have\./);
    expect(says(ride({ hand: ["ash_hopper", "cinder"], pan: 2 }))).toMatch(/^Play: Burn all 3 Cinders you have\. Deal 18 damage for each; .* Couple: Burn every Cinder you have\./);
  });

  it("discarding one takes the pan's where the hand has none, and it lies in the discard pile", () => {
    const f = end(ride({ hand: [], cars: ["greener_grass"], pan: 2 }));
    expect([f.pan, inPile(f, "discard")]).toEqual([1, 1]);
  });

  it("a carriage burns one out of the pan in each pass", () => {
    const f = end(ride({ cars: ["clinkers_rake"], pan: 3 }), ":hb");
    // The Highball's pass burns one and drops one; the next turn's burns one more.
    expect([f.dealt, f.pan]).toEqual([14, 2]);
  });
});

describe("the pan and the draw", () => {
  it("a Highball drops its Cinders into the pan, the next hand is real cards, and a shuffle brings them back", () => {
    const f = end(ride({ hand: [], cars: ["brace", "brace", "brace"], pan: 1 }), ":hb");
    expect([f.pan, f.cinders, f.cards]).toEqual([4, 0, 5]);
    // The draw pile is down to three: the draw takes them, and the discard pile goes in with the pan's.
    const low = edit(f.s, (es) => {
      const { piles } = es.enc;
      const all = [...piles.window, ...piles.unseen];
      piles.window = [];
      piles.unseen = all.slice(0, 3);
      piles.discard = [...piles.discard, ...all.slice(3)];
    }, f.game);
    const next = end({ ...f, s: low });
    expect(next.pan).toBe(0);
    expect(next.cinders + inPile(next, "unseen")).toBe(4);
  });
});

describe("a Cinder of the pan thrown at a foe", () => {
  it("is one Cinder played: for nothing, for what Cinders deal, counted, and gone", () => {
    const f = ride({ hand: ["brace"], cars: ["slingshot"], pan: 2, foes: 2, energy: 1 });
    const [first, second] = enc(f).enemies;
    expect(flings(f.game, f.s)).toEqual([first!, second!].map((e) => `mech:train:cinder:${e.uid}`));
    expect(mechActName(read(f.s, f.game), TRAIN, `cinder:${second!.uid}`)).toBe("Throw a Cinder from your ash pan at Second Post");
    const s = playsAsSaid(f.game, f.s, flings(f.game, f.s)[1]!);
    const after = { ...f, s };
    expect([second!.hp - enc(after).enemies[1]!.hp, first!.hp - enc(after).enemies[0]!.hp]).toEqual([7, 0]);
    expect([enc(after).player.energy, trainIn(s, f.game).turn.count.played, inPile(after, "exhausted"), inPile(after, "discard")]).toEqual([1, 1, 1, 0]);
    expect(flings(f.game, playsAsSaid(f.game, s, flings(f.game, s)[0]!)), "the pan is empty").toEqual([]);
  });

  it("is not in the list while the hand holds one, for that goes first; it may be done all the same", () => {
    const f = ride({ hand: ["cinder"], cars: ["slingshot"], pan: 2 });
    expect(flings(f.game, f.s)).toEqual([]);
    expect(legalAction(f.game, f.s, `mech:train:cinder:${enc(f).enemies[0]!.uid}`)).not.toBeNull();
  });

  it("is refused where nothing lets her play a Cinder, and at a foe that is not there", () => {
    const without = ride({ hand: [], pan: 2 });
    expect([flings(without.game, without.s), legalAction(without.game, without.s, `mech:train:cinder:${enc(without).enemies[0]!.uid}`)]).toEqual([[], null]);
    const f = ride({ hand: [], cars: ["slingshot"], pan: 2 });
    expect(legalAction(f.game, f.s, "mech:train:cinder:99")).toBeNull();
  });
});

// Every card of the pack that burns, counts, discards or plays Cinders does the same with three in the pan as with three in
// the hand. A new card is in the table by what it does.
describe("three in the pan are worth three in the hand", () => {
  const reaches = (acts: readonly unknown[]): boolean => /"do":"burn"|"per":"cinders"|"what":"cinder"/.test(JSON.stringify(acts));
  const shoots = (acts: readonly unknown[]): boolean => /"what":"playCinders"/.test(JSON.stringify(acts));
  const sides = CARD_KEYS.flatMap((k) => ([k, `${k}+`] as const).map((name, tier) => ({ name, aimed: KINDS[k].aimed[tier]!, played: KINDS[k].played[tier]!, coupled: KINDS[k].coupled[tier]! })));
  const three = ["cinder", "cinder", "cinder"] as const;
  /** What it did and what is left of the three, wherever they were. */
  const did = (f: After) => ({ each: f.each, block: f.block, energy: f.energy, heat: f.heat, cinders: f.cinders + f.pan, others: f.cards - f.cinders });

  it.each(sides.filter((c) => reaches(c.played)).map((c) => c.name))("%s, played", (name) => {
    const played = (o: Ride) => did(playCard(ride({ ...o, foes: 2, energy: 3 }), 0, sides.find((c) => c.name === name)!.aimed ? 1 : undefined));
    const [hand, pan, none] = [played({ hand: [name, ...three] }), played({ hand: [name], pan: 3 }), played({ hand: [name] })];
    expect(pan).toEqual(hand);
    expect(pan, "it does more than with none").not.toEqual({ ...none, cinders: pan.cinders });
  });

  it.each(sides.filter((c) => reaches(c.coupled)).map((c) => c.name))("%s, coupled, in the pass that starts the next turn", (name) => {
    const [hand, pan] = [end(ride({ cars: [name], draw: three, foes: 2 })), end(ride({ cars: [name], pan: 3, foes: 2 }))];
    // The three drawn took the places of three cards.
    expect({ ...did(pan), others: did(pan).others - 3 }).toEqual(did(hand));
    expect(did(pan).cinders).toBeLessThan(3);
  });

  it.each(sides.flatMap((c) => [...(shoots(c.played) ? [{ name: c.name, side: "played" }] : []), ...(shoots(c.coupled) ? [{ name: c.name, side: "coupled" }] : [])]))("$name, $side: each of the three is thrown for the same", ({ name, side }) => {
    const all = (o: Ride): Fight => {
      let f = ride({ ...o, ...(side === "coupled" ? { cars: [name] } : { hand: [name, ...(o.hand ?? [])] }), foes: 2, energy: 3 }) as Fight;
      if (side === "played") f = playCard(f, 0);
      return throwAll(f);
    };
    const [hand, pan] = [all({ hand: three }), all({ pan: 3 })];
    expect(enc(hand).enemies.map((e) => e.hp)).toEqual(enc(pan).enemies.map((e) => e.hp));
    expect([hand, pan].map((f) => [enc(f).player.energy, inPile(f, "exhausted")])).toEqual([[enc(hand).player.energy, inPile(hand, "exhausted")], [enc(hand).player.energy, inPile(hand, "exhausted")]]);
    expect(inPile(pan, "exhausted")).toBeGreaterThanOrEqual(3);
  });

  it("Asbestos Gloves throw the pan's as they play the hand's", () => {
    const foe = (f: Fight): number => enc(f).enemies[0]!.hp;
    const [hand, pan] = [throwAll(ride({ fittings: ["asbestos_gloves"], hand: three })), throwAll(ride({ fittings: ["asbestos_gloves"], pan: 3 }))];
    expect(foe(pan)).toBe(foe(hand));
    expect(foe(pan)).toBeLessThan(900);
  });
});
