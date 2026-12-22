// Part P-trader's tests (ADDENDUM-12 part 2, 2026-12-19; LN538, LN541, LN546): Tansy's own cards, the trader's second
// shelf (content/pool/trader.ts). Each is its skeleton's card, says what it does at every tier and is raised by the forge,
// does what it says on a fake fight (test/pool/kit.ts) or a fight of the course's fixture, is sold on the second shelf at
// a fifth over a card's price, and is never a fight's reward, an event's, a first morning's or a start deck's.
//
// kit.ts comes first: it loads the Work, which loads the op registry (test/pool/neutral.test.ts).

import { M, STONE, built, inline, size, unwritten, workOnce } from "./kit.ts";
import { describe, expect, it } from "vitest";
import { cardsForSale, fenceOnlyCards, initialRun, newRun, rewardCards, rollFenceStock, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { EVENTS, betOf, givesOf } from "../../content/events.ts";
import { POOL, RUN_POOL, STARTER_DECK } from "../../content/pool/skeleton.ts";
import { STATUS_ID } from "../../content/statuses.ts";
import { TRADER_KINDS } from "../../content/pool/trader.ts";
import { course } from "../../mechanics/course/index.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { cardText } from "../../mechanics/course/words.ts";
import { callsOf, hitsBy, lay } from "../helpers/fake-port.ts";
import { deckOf, edit, fightOf, fixture, foeAt, read } from "../helpers/course-fixture.ts";

const KEYS = Object.keys(TRADER_KINDS) as (keyof typeof TRADER_KINDS)[];
const ids = KEYS.map((k) => kindId(k as KindKey) as string);
const text = (key: keyof typeof TRADER_KINDS, tier = STONE) => cardText(game, game.content.cards[kindId(key as KindKey)]!, tier);

const cairn = inline("cairn", { kind: "stands", feeds: "cairn", ops: [{ op: "tier", at: "right", n: 1 }] });
const wall = inline("wall", { kind: "stands", feeds: "wall", ops: [], wall: { health: size(2), mend: size(1) } });

describe("P-trader: Tansy's own cards, as the skeleton decides them", () => {
  it("every card the skeleton gives P-trader is written (content/pool/trader.ts), and each is sold at the door alone", () => {
    expect(unwritten("P-trader")).toEqual([]);
    expect([...KEYS].sort()).toEqual(Object.entries(POOL).filter(([, c]) => c.part === "P-trader").map(([k]) => k).sort());
    for (const k of KEYS) {
      const def = game.content.cards[kindId(k as KindKey)]!;
      if (def.type === "junk") throw new Error(`${k} is junk`);
      expect([k, def.fenceOnly, POOL[k].fenceOnly]).toEqual([k, true, true]);
      expect([k, def.name, def.base.cost, def.rarity, def.type]).toEqual([k, POOL[k].name, POOL[k].width, POOL[k].rarity, POOL[k].type]);
    }
  });

  it("each says at stone what it does, from its data", () => {
    expect(KEYS.map((k) => [k, text(k)])).toEqual([
      ["throughstone", `Stays on its block. Each wall standing to its right gains ${M()} health. It counts as a Cairn. Width 1.`],
      ["cairnhammer", `Edge. Hit the front foe for ${M()}. Hit the front foe once, for ${M()} for each Cairn standing on the course. Width 1.`],
      ["claimcairn", "Stays on its block. The seam gains 2 ore; ore dug past the seam's own counts as beyond it. It counts as a Cairn. Width 1."],
      ["walling", `Edge. Hit the front foe for ${M()}. Every wall standing gains ${M()} health. Width 1.`],
      ["shalewall", `Wall ${M() + 2}, +${M()} each fire. A foe that hits it gains ${M()} Cracks. At 0 health it breaks. Width 1.`],
      ["mallet", `Edge. Hit the front foe for ${M()}. Every lit foe gains 1 Blinded. Width 1.`],
      ["prospector", "It is a light: every foe is lit. Leaves its block after its Work, still lit all fight. As you lay it, the seam gains 2 ore; ore dug past the seam's own counts as beyond it. Width 1."],
      ["flaws", `Every lit foe gains ${M()} Cracks. Width 1.`],
    ]);
  });

  // "Each has its upgraded form" (the brief): the forge raises a card whose words change a tier up (forge.ts `raisable`),
  // so every one of hers is raised to roots-metal, a number of it growing at each tier.
  it("each changes at every tier the forge raises it to: the forge raises every one", () => {
    for (const k of KEYS) for (let tier = 1; tier < 4; tier++) expect([k, tier, text(k, tier + 1) !== text(k, tier)]).toEqual([k, tier, true]);
  });
});

describe("P-trader: what each does in a Work", () => {
  it("Through-Stone mends each wall to its right at every Work, and counts as a Cairn", () => {
    const { c } = workOnce([lay(1, "throughstone" as KindKey, 0)], { cards: [wall], course: { built: [built(2, wall, 1, { health: 10 })] } });
    // The wall's own fire mends its own mend (M) too, after the Through-Stone's M.
    expect(c.built.find((b) => b.uid === 2)!.health).toBe(10 + M() + M());
    const counted = workOnce([lay(1, "throughstone" as KindKey, 0), lay(2, "drive", 1)], { foes: [{ hp: 999 }] });
    // Drive Home with one Cairn standing: 1 + rise(1) separate hits.
    expect(hitsBy(counted.f.calls, 2)).toHaveLength(2);
  });

  it("Cairn Hammer hits once for M, and once more for M for each Cairn standing", () => {
    const none = workOnce([lay(1, "cairnhammer" as KindKey, 0)], { foes: [{ hp: 999 }] });
    const two = workOnce([lay(3, "cairnhammer" as KindKey, 2)], { foes: [{ hp: 999 }], cards: [cairn], course: { built: [built(1, cairn, 0), built(2, cairn, 1)] } });
    expect(callsOf(none.f.calls, "hit").map((h) => h.amount)).toEqual([M()]);
    // Each Cairn lifts the cards to its right a tier, so the hammer fires two tiers up.
    expect(callsOf(two.f.calls, "hit").map((h) => h.amount)).toEqual([M(STONE + 2), 2 * M(STONE + 2)]);
  });

  it("Claim Cairn puts D ore in the seam at every Work it stands, and counts as a Cairn", () => {
    const first = workOnce([lay(1, "claimcairn" as KindKey, 0)]);
    expect(first.c.seam.ore).toBe(first.c.seam.start + 2);
    const again = workOnce([], { course: { ...first.c, built: first.c.built.map((b) => ({ ...b })) } });
    expect(again.c.seam.ore).toBe(first.c.seam.start + 4);
    const counted = workOnce([lay(1, "claimcairn" as KindKey, 0), lay(2, "drive", 1)], { foes: [{ hp: 999 }] });
    expect(hitsBy(counted.f.calls, 2)).toHaveLength(2);
  });

  it("Walling Hammer hits the front foe and mends every wall, the ones to its left among them", () => {
    const { c, f } = workOnce([lay(2, "walling" as KindKey, 1)], { foes: [{ hp: 999 }], cards: [wall], course: { built: [built(1, wall, 0, { health: 10 })] } });
    expect(callsOf(f.calls, "hit").map((h) => h.amount)).toEqual([M()]);
    // The wall to its left fired first (its own mend), then the hammer mended it M more.
    expect(c.built.find((b) => b.uid === 1)!.health).toBe(10 + M() + M());
  });

  it("Burnished Mallet blinds the lit foes only: none with no light, every one with a light standing", () => {
    const lamp = inline("lamp", { kind: "stands", beside: true, ops: [{ op: "light" }] });
    const blinds = (r: ReturnType<typeof workOnce>) => callsOf(r.f.calls, "pool").filter((c) => c.verb === "status");
    const dark = workOnce([lay(1, "mallet" as KindKey, 0)], { place: "hall", foes: [{ hp: 999 }, { hp: 999 }] });
    const lit = workOnce([lay(2, "mallet" as KindKey, 0)], { place: "hall", foes: [{ hp: 999 }, { hp: 999 }], cards: [lamp], course: { built: [built(1, lamp, -1)] } });
    expect([callsOf(dark.f.calls, "hit").length, blinds(dark).length, blinds(lit).length]).toEqual([1, 0, 2]);
  });

  it("Prospector's Lamp lights every foe, puts D ore in the seam once as it is set, and stands beside the course", () => {
    const first = workOnce([lay(1, "prospector" as KindKey, 0)], { place: "hall", foes: [{}] });
    expect(first.c.seam.ore).toBe(first.c.seam.start + 2);
    expect(first.c.built.map((b) => [b.uid, b.at])).toEqual([[1, -1]]);
    const second = workOnce([], { place: "hall", course: { ...first.c, built: first.c.built.map((b) => ({ ...b })) }, foes: [{}] });
    expect(second.c.seam.ore).toBe(first.c.seam.ore);
  });

  it("Look for Flaws cracks every lit foe by M, and no foe in the dark", () => {
    const lamp = inline("lamp", { kind: "stands", beside: true, ops: [{ op: "light" }] });
    const cracks = (r: ReturnType<typeof workOnce>) => callsOf(r.f.calls, "pool").filter((c) => c.verb === "status").map((c) => c.args);
    const dark = workOnce([lay(1, "flaws" as KindKey, 0)], { place: "hall", foes: [{ hp: 999 }, { hp: 999 }] });
    const lit = workOnce([lay(2, "flaws" as KindKey, 0)], { place: "hall", foes: [{ hp: 999 }, { hp: 999 }], cards: [lamp], course: { built: [built(1, lamp, -1)] } });
    expect(cracks(dark)).toEqual([]);
    expect(cracks(lit)).toHaveLength(2);
    for (const args of cracks(lit)) expect(args).toContain(M());
  });

  it("Shale Wall: the foe whose hit it takes gains Cracks M, and none when no wall takes it", () => {
    // The course's fixture with the pack's own statuses, Cracks among them.
    const g = { ...fixture, statuses: game.statuses! };
    const hitOn = (stands: boolean) => {
      const s = fightOf("tor", ["shalewall" as KindKey, "brace", "brace", "brace", "brace", "brace"], { game: g });
      const shale = deckOf(s, "shalewall" as KindKey)[0]!;
      return edit(
        s,
        (es, c) => {
          if (stands) c.built.push({ uid: shale, card: es.run.deck[shale]!.card, tier: 1, at: 1, width: 1, health: 7, flat: false, n: 0 });
          es.enc.player.block = 0;
          // The status the wall gives is told once the hit has landed (ADDENDUM-13 item 2).
          const hit = { amount: 3, attack: true, flags: [], source: { src: "enemy" as const, enemy: foeAt(s, 0, g) } };
          course.beforeBlock!(es, c as never, hit);
          course.afterHit!(es, c as never, hit);
        },
        g,
      );
    };
    const cracks = (s: ReturnType<typeof hitOn>) => (read(s, g).enc.enemies[0]!.statuses as Readonly<Record<string, number>>)[STATUS_ID.cracks] ?? 0;
    expect([cracks(hitOn(true)), cracks(hitOn(false))]).toEqual([M(), 0]);
  });
});

describe("P-trader: sold on her second shelf alone", () => {
  it("two of them stand on her second shelf at a fifth over a card's price, and the visits do not all show the same two", () => {
    const t = (n: number, visit: number) => rollFenceStock(game, { ...initialRun(game, { seed: seed(n), difficulty: "regular" }), fenceVisits: visit });
    const pairs = new Set<string>();
    for (let n = 1; n <= 12; n++)
      for (const visit of [1, 2]) {
        const stock = t(n, visit);
        const second = stock.secondShelf ?? [];
        expect(second).toHaveLength(2);
        for (const c of second) {
          expect(ids).toContain(c.offer.card);
          const base = game.content.economy.cardPrice[KINDS[(c.offer.card as string).slice(6) as KindKey].rarity as "uncommon" | "rare"];
          expect(c.price).toBe(base + base / 5);
        }
        // The first shelf holds none of hers: five cards a fight would offer, one at half price.
        expect(stock.cards).toHaveLength(5);
        for (const c of stock.cards) expect(ids).not.toContain(c.offer.card);
        expect(stock.cards.filter((c) => c.price < game.content.economy.cardPrice[KINDS[(c.offer.card as string).slice(6) as KindKey].rarity as "common"]).length).toBe(1);
        expect(cardsForSale(stock)).toHaveLength(7);
        pairs.add(second.map((c) => c.offer.card).sort().join());
      }
    expect(pairs.size).toBeGreaterThan(6);
  });

  it("never a fight's reward, an event's, the first morning's, the bench's or a start deck's", () => {
    expect(fenceOnlyCards(game).map((c) => c.id as string).sort()).toEqual([...ids].sort());
    for (const c of rewardCards(game)) expect(ids).not.toContain(c.id);
    for (const id of ids) {
      expect(game.content.starterDeck).not.toContain(id);
      expect(game.content.firstChoice?.cards ?? []).not.toContain(id);
    }
    for (const k of [...STARTER_DECK, ...RUN_POOL.seeds, ...Object.values(RUN_POOL.partners).flat(), ...RUN_POOL.bench]) expect(KEYS as readonly string[]).not.toContain(k);
    // An event makes a card by its kind (content/events.ts `card`): none of hers.
    for (const ev of EVENTS)
      for (const ch of ev.choices) {
        const changes = [...ch.pays, ...givesOf(ch), ...(betOf(ch) ?? []).flatMap((o) => o.gets)];
        for (const x of changes) if (x.k === "card") expect(KEYS as readonly string[], ev.id).not.toContain(x.kind);
      }
    // A run starts with the pack as it is: core's `economyFaults` refuses a shop-only card in any of these.
    expect(() => newRun(game, { seed: seed(1), difficulty: "regular" })).not.toThrow();
  });
});
