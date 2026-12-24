// The keepsakes once more (test/keepsakes.test.ts is the first), each against its own sentence beside cards made for the
// test, which say nothing themselves or one thing alone.

import { describe, expect, it } from "vitest";
import { packWith } from "./helpers/fight.ts";
import type { After, Given } from "./helpers/water.ts";
import { Water } from "./helpers/water.ts";

const mine = { of: "mine", least: 1, most: 1 } as const;
const pack = packWith({
  wee: { body: [1, 1], cost: { generic: 1, pips: {} } },
  plain: { body: [2, 2], cost: { generic: 2, pips: {} } },
  big: { body: [5, 5], cost: { generic: 5, pips: {} } },
  shoaler: { body: [1, 1], keywords: [{ kw: "shoal" }] },
  rider: { body: [0, 1], keywords: [{ kw: "guest" }] },
  greeter: { body: [1, 1], rule: ["joins: drop(1)"] },
  still: {},
  drown: { rule: ["cast: sink(aim)"], ask: mine },
  pull: { rule: ["cast: lift(aim)"], ask: mine },
  dim: { rule: ["cast: dazzle(aim)"], ask: { of: "foe", least: 1, most: 1 } },
  spill: { rule: ["cast: drop(2)"] },
  feed: { rule: ["cast: gulp(aim,2)"], ask: mine },
  swell: { rule: ["cast: grow(aim,1)"], ask: mine },
  boil: { rule: ["cast: vent(2)"] },
});

type Test = readonly [given: Given, does: (w: Water) => unknown, after: After];
/** Casts a guest on to a follower. */
const aboard = (w: Water, guest: string, host: string): Water => {
  const card = w.es.enc.piles.hand.find((h) => w.es.run.deck[h.uid]!.card === guest.replace("+", "").replaceAll("-", "_"))!.uid;
  w.take({ t: "play", card, target: null, how: `on=f${w.follower(host).id}` });
  return w;
};
const marks = (what: "stung" | "dazzled", is: Readonly<Record<string, number>>) => (w: Water) =>
  expect(Object.fromEntries(Object.keys(is).map((k) => [k, w.mark(k, what)]))).toEqual(is);
const S1 = "kin-squid-1";
const H1 = "kin-hagfish-1";
const TWO = ["nip", "scraps", "krill", "moray"];

/** Her second turn, as every floor here is; `opens` below holds the ones that work as a fight opens. */
const KEEPSAKES: Readonly<Record<string, readonly Test[]>> = {
  "ships-bell": [[{ hand: ["plain", "big"] }, (w) => w.cast("plain").cast("big"), { paid: 2 - 1 + 5, also: (w) => expect([w.follower("plain").quick, w.follower("big").quick]).toEqual([true, false]) }]],
  "sailors-ledger": [[{ mana: { any: 5 } }, (w) => { w.es.run.hp -= 20; const was = w.state.run.hp; w.end(); expect(w.state.run.hp).toBe(was + 5 - 4); }, {}]],
  "sea-glass": [[{ floor: ["wee", "wee"], kin: ["kin-isopod-1"] }, (w) => w.end(Array(2).fill(["wee", "s"]) as [string, string][]), { dealt: 2 }], [{ floor: ["wee"], kin: ["kin-isopod-1"] }, (w) => w.end([["wee", "s"]]), { dealt: 0 }]],
  "mermaids-purse": [[{ hand: ["wee", "plain", "big", "still"] }, (w) => w.cast("wee").cast("still").cast("plain").cast("big"), { floor: ["wee 1/1", "plain 2/2", "big 7/7"] }]],
  "full-net": [[{ floor: Array(6).fill("big") as string[], hand: ["wee", "wee"], deck: TWO }, (w) => w.cast("wee", { on: "big" }).cast("wee", { on: "wee" }), { hand: ["nip"] }]],
  "lantern-shard": [[{ floor: ["shoaler", "plain", "wee"] }, (w) => w.end([["shoaler", "s"], ["plain", "s"], ["wee", "s"]]), { dealt: 1 + 4 + 2 + 4 + 1 }]],
  "brass-pulley": [[{ floor: ["big", "plain"], hand: ["pull", "pull"] }, (w) => w.cast("pull", { name: ["big"] }).cast("pull", { name: ["plain"] }).cast("big").cast("plain"), { paid: 4 + 2 }]],
  "egg-case": [[{ floor: ["big"], hand: ["pull", "wee"] }, (w) => w.cast("pull", { name: ["big"] }).cast("big").cast("wee"), { food: 2 }]],
  cork: [[{ hand: ["wee", "wee", "wee", "wee"], deck: TWO }, (w) => w.cast("wee").cast("wee").cast("wee").cast("wee"), { paid: 4 - 2, hand: ["nip"] }]],
  barnacles: [[{ hand: ["wee", "plain"] }, (w) => w.cast("wee").cast("plain"), { floor: ["wee 2/2", "plain 2/2"] }]],
  "divers-weight": [[{ hand: ["greeter", "greeter"] }, (w) => w.cast("greeter").cast("greeter"), { food: 3 + 1 }]],
  "lunch-tin": [[{ hand: ["spill", "spill"] }, (w) => w.cast("spill").cast("spill"), { food: 2 + 3 + 2 }]],
  "crab-claw": [[{ floor: ["big", "wee"], hand: ["grab"], kin: [S1] }, (w) => w.cast("grab", { at: S1 }), { floor: ["big 5/5", "wee 2/2"] }]],
  jawbone: [[{ floor: ["whiptail-gulper"], food: 5 }, (w) => w.end([["whiptail-gulper", "s"]]), { floor: ["whiptail-gulper 3/6"], food: 3 }]],
  "gizzard-stone": [[{ floor: ["whiptail-gulper"], food: 5 }, (w) => w.end([["whiptail-gulper", "g>h"]]), { floor: ["whiptail-gulper 2/5"], food: 4 }]],
  "sunken-log": [[{ floor: ["big"], food: 5 }, (w) => w.end([["big", "e"]]), { floor: ["big 9/9"], food: 1 }]],
  "hollow-stone": [[{ floor: ["big"], food: 5 }, (w) => w.end([["big", "s"]]), { floor: ["big 7/7"], dealt: 7, food: 3 }]],
  "crossed-spines": [[{ floor: ["big", "wee"], hand: ["swell", "swell", "swell"] }, (w) => w.cast("swell", { name: ["big"] }).cast("swell", { name: ["big"] }).cast("swell", { name: ["wee"] }), { dealt: 2 }]],
  kettle: [[{ hand: ["boil", "scraps"], food: 5 }, (w) => w.cast("boil").cast("scraps").end(), { dealt: 6 + 6, food: 3 }]],
  "cracked-jar": [[{}, (w) => { w.s.mana.any = 3; w.end(); }, { food: 3 }]],
  pumice: [[{ hand: ["boil"], food: 2, kin: [S1] }, (w) => w.cast("boil"), { dealt: 6, kin: [`${S1} 2/1`] }]],
  "ash-tray": [[{ hand: ["hot-plume"], food: 7 }, (w) => w.cast("hot-plume").end(), { dealt: 21, food: 2 }]],
  "warm-stone": [[{ hand: ["boil"], food: 2 }, (w) => w.cast("boil"), { dealt: 3 + 4 }]],
  "glass-bottle": [[{ floor: ["wee", "wee"], hand: ["drown", "drown"] }, (w) => w.cast("drown", { name: ["wee"] }).cast("drown", { name: ["wee"] }), { food: 1 + 3 + 1 }]],
  "picked-bones": [[{ floor: ["wee", "big"], hand: ["drown", "drown"] }, (w) => w.cast("drown", { name: ["wee"] }).cast("drown", { name: ["big"] }), { food: 1 + 3 + 2 }]],
  "rusty-bell": [[{ floor: ["wee", "big"], hand: ["drown", "drown"] }, (w) => w.cast("drown", { name: ["wee"] }).cast("drown", { name: ["big"] }), { dealt: 2 }]],
  "rib-cage": [[{ hand: ["firefly-squid"], spent: ["wee"] }, (w) => w.cast("firefly-squid"), { floor: ["firefly-squid 2/2", "wee 3/3"], also: (w) => expect(w.follower("wee").quick).toBe(true) }]],
  "bit-of-amber": [[{ floor: ["big", "wee"] }, (w) => w.end([["big", "w"], ["wee", "g>h"]]).end(), { floor: ["big 5/5", "wee 1/1"], spent: [] }]],
  "grave-goods": [[{ floor: ["wee", "wee", "wee", "wee"], hand: ["drown", "drown", "drown", "drown"], fight: { mysunk: 0 } }, (w) => { for (let i = 0; i < 4; i++) w.cast("drown", { name: ["wee"] }); }, { paid: -1 }]],
  "spiny-shell": [[{ floor: ["big", "plain"], kin: [S1] }, (w) => w.end([["big", "g>h"], ["plain", `g>${S1}`]]), { dealt: 2 }]],
  "iron-filings": [[{ floor: ["big", "wee"], kin: [S1] }, (w) => w.end([["big", "g>h"], ["wee", "w"]]), { floor: ["big 6/6", "wee 1/1"] }], [{ floor: ["big", "wee"], kin: [S1] }, (w) => w.end([["big", "g>h"], ["wee", `g>${S1}`]]), { floor: ["big 5/5"] }]],
  "loose-spine": [[{ floor: ["big"] }, (w) => w.end([["big", "g>h"]]), { also: marks("stung", { hunter: 1 }) }]],
  "jar-of-stings": [[{ floor: ["wee"], hand: ["trailing-threads"] }, (w) => w.cast("trailing-threads", { at: "hunter" }), { also: marks("stung", { hunter: 1 + 1 }) }]],
  "message-in-a-bottle": [[{ hand: ["nip", "scraps"] }, (w) => w.cast("nip", { at: "hunter" }).cast("scraps"), { paid: 1 }]],
  "squid-pen": [[{ hand: ["nip", "plain", "big"] }, (w) => w.ink("nip:h"), { floor: ["plain 2/2"], hand: ["big"], paid: 0 }]],
  squirt: [[{ hand: ["nip", "scraps"], kin: [S1], fight: { inks: 1 } }, (w) => w.ink("nip:g", "scraps:g"), { dealt: 2, kin: [] }]],
  cuttlebone: [[{ hand: ["nip"], spent: ["black-water", "big", "still"] }, (w) => w.ink("nip:h"), { hand: ["black-water"], spent: ["big", "nip", "still"] }]],
  "music-box": [[{ hand: ["nip", "scraps"] }, (w) => w.cast("nip", { at: "hunter" }).cast("scraps"), { paid: 1 }]],
  "moon-snail-collar": [[{ hand: ["still", "still", "still"] }, (w) => w.cast("still").cast("still").cast("still"), { paid: -2 }]],
  inkwell: [[{ hand: ["source-glow"] }, (w) => w.ink("source-glow"), { dealt: 1, floor: ["ghost 0/3"], also: marks("dazzled", { hunter: 1 }) }]],
  "pearl-shell": [[{ hand: ["source-glow"] }, (w) => w.cast("source-glow"), { food: 1 }]],
  "cracked-stone": [[{ hand: ["source-glow"], kin: [S1] }, (w) => w.cast("source-glow"), { dealt: 1, kin: [`${S1} 2/1`] }]],
  driftwood: [[{ hand: ["quake"], sources: ["source-heat"] }, (w) => w.cast("quake", { name: ["source-heat"] }), { dealt: 3, hand: [], sources: 0 }]],
  cairn: [[{ hand: ["source-heat", "source-glow", "source-drift"] }, (w) => { w.end().cast("source-heat").cast("source-glow"); expect(() => w.cast("source-drift")).toThrow(); }, { sources: 2 }]],
  "mooring-rope": [[{ floor: ["big"], hand: ["rider"] }, (w) => aboard(w, "rider", "big"), { floor: ["big 5/8"] }]],
  "rent-book": [[{ floor: ["big"], hand: ["rider", "rider"] }, (w) => aboard(aboard(w, "rider", "big"), "rider", "big").end([["big", "s"]]), { dealt: 10 }]],
  "leather-trunk": [[{ hand: ["wreckfish", "feed"], food: 3 }, (w) => w.cast("wreckfish", { young: true }).cast("feed", { name: ["wreckfish"] }), { floor: ["wreckfish 5/5"] }]],
  ambergris: [[{ floor: ["wee"], hand: ["cannonball"], deck: TWO }, (w) => w.cast("cannonball", { name: ["wee"] }), { dealt: 1, hand: ["nip"] }]],
  "twin-pearl": [[{ hand: ["plain", "big", "big"] }, (w) => w.cast("plain").cast("big").cast("big"), { floor: ["plain 2/2", "big 5/5", "big 5/5", "big 5/5"] }]],
  "bill-chip": [[{ floor: ["big", "plain"] }, (w) => w.end([["big", "s"], ["plain", "s"]]), { dealt: 5 + 4 + 2 }]],
  "torn-sail": [[{ floor: ["big", "plain"], hand: ["drown", "drown"], deck: ["nip", "scraps"] }, (w) => w.cast("drown", { name: ["big"] }).cast("drown", { name: ["plain"] }).end().cast("big"), { hand: ["nip", "scraps"], paid: 0, floor: ["big 5/5"] }]],
  // It is the one that costs most as the turn ends, so a second turn may make another cheaper. One cast has it no more.
  "long-whisker": [
    [{ hand: ["plain", "big"] }, (w) => w.end().cast("big").cast("plain"), { paid: 3 + 2 }],
    [{ hand: ["plain", "big"] }, (w) => w.end().end().end().cast("big").cast("plain"), { paid: 1 + 0 }],
  ],
  // Of ten health, five are left as her turn starts: three cards more than she draws, free, and no more of them the turn after.
  "stolen-catch": [
    [{ floor: ["big"], health: 10, deck: Array(12).fill("big") as string[] }, (w) => w.end([["big", "s"]]).cast("big").cast("big").cast("big"), { paid: 0, hand: ["big", "big"], floor: Array(4).fill("big 5/5") as string[] }],
    [{ floor: ["big"], health: 12, deck: Array(12).fill("big") as string[] }, (w) => w.end([["big", "s"]]), { hand: ["big", "big"] }],
    [{ floor: ["big"], health: 10, deck: Array(12).fill("still") as string[] }, (w) => w.end([["big", "s"]]).end(), { hand: Array(2 + 3 + 2).fill("still") as string[] }],
  ],
  // For one turn and by 1, however many sank; one that joins in that turn has it too.
  "blue-string": [
    [{ hand: ["drown", "drown", "plain"], floor: ["wee", "plain", "big"] }, (w) => w.cast("drown", { name: ["wee"] }).cast("drown", { name: ["plain"] }), { floor: ["big 5/5"] }],
    [{ hand: ["drown", "drown", "plain"], floor: ["wee", "plain", "big"] }, (w) => w.cast("drown", { name: ["wee"] }).cast("drown", { name: ["plain"] }).end().cast("plain"), { floor: ["big 6/5", "plain 3/2"] }],
    [{ hand: ["drown"], floor: ["wee", "big"] }, (w) => w.cast("drown", { name: ["wee"] }).end().end(), { floor: ["big 5/5"] }],
  ],
  "pink-sail": [
    [{ floor: ["wee", "wee", "wee", "wee"], deck: Array(12).fill("still") as string[] }, (w) => w.end(), { hand: Array(3).fill("still") as string[] }],
    [{ floor: ["wee", "wee", "wee"], deck: Array(12).fill("still") as string[] }, (w) => w.end(), { hand: Array(2).fill("still") as string[] }],
  ],
  "scrap-of-glims-light": [
    [{ hand: ["dim", "dim"], kin: [S1, H1] }, (w) => w.cast("dim", { at: S1 }).cast("dim", { at: H1 }), { floor: [`${S1} 2/2`], kin: [`${H1} 2/2`] }],
    [{ hand: ["dim", "dim"], kin: [S1, H1] }, (w) => w.cast("dim", { at: S1 }).end().cast("dim", { at: H1 }), { kin: [] }],
    [{ hand: ["dim", "dim"] }, (w) => w.cast("dim", { at: "hunter" }).cast("dim", { at: "hunter" }), { floor: ["fry 1/1"] }],
  ],
  "glims-rod": [[{ floor: ["big"], kin: ["kin-isopod-1"] }, (w) => w.end().end([["big", "s"]]), { dealt: 5 }]],
};

describe("each keepsake does what its sentence says beside cards of any kind", () => {
  for (const [key, rows] of Object.entries(KEEPSAKES))
    rows.forEach(([given, does, after], i) =>
      it(`${key}, ${i + 1}`, () => {
        const w = new Water({ ...given, keepsakes: [key] }, pack);
        does(w);
        const { also, ...said } = after;
        expect(Object.fromEntries(Object.keys(said).map((k) => [k, w[k as keyof typeof said]]))).toEqual(said);
        also?.(w);
      }),
    );
});
