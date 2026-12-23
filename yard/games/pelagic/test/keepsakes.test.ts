// Every keepsake in the offers and the bosses' own, held on a made-up floor: what comes of it is what its sentence says. The
// sentence stands above each, and what is expected was worked out from it and the rules alone. A keepsake with no row fails.

import { describe, expect, it } from "vitest";
import { legalActions, relicId } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { fallRunOf } from "../mechanics/state.ts";
import type { Given, Row, Water } from "./helpers/water.ts";
import { played, saidAs } from "./helpers/water.ts";

type Held = readonly [given: Omit<Given, "keepsakes">, does: Row[1], after: Row[2]];
const nothing = (): void => {};
const six = Array(6).fill("moray") as string[];

const KEEPSAKES: Readonly<Record<string, readonly Held[]>> = {
  // ---- the run
  // +8 most health.
  "mussel-shell": [[{}, nothing, { also: () => expect(game.content.relics[relicId("mussel_shell")]?.maxHp).toBe(8) }]],
  // As a fight opens, look at the top four cards of your deck and take one.
  "fishing-float": [[{ first: "dealt", deck: Array(12).fill("nip") as string[] }, nothing, { also: (w) => {
    const four = legalActions(game, w.state).filter((l) => l.action.t === "scryPlace");
    expect(four).toHaveLength(4);
    const had = w.hand.length;
    w.take(four[0]!.action);
    expect(w.hand).toHaveLength(had + 1);
  } }]],
  // On your fourth turn of each fight, draw two more cards.
  "tide-table": [[{}, (w) => w.end(), { also: (w) => expect(w.hand).toHaveLength(2) }], [{}, (w) => w.end().end(), { also: (w) => expect(w.hand).toHaveLength(2 + 2 + 2) }]],
  // The first follower you cast each fight costs 1 less and is Quick.
  "ships-bell": [[{ hand: ["rockfish", "moray"] }, (w) => w.cast("rockfish"), { paid: 1 }], [{ hand: ["rockfish", "rockfish"] }, (w) => w.cast("rockfish").cast("rockfish"), { paid: 1 + 2 }], [{ hand: ["rockfish"] }, (w) => w.cast("rockfish").end([["rockfish", "s"]]), { dealt: 2 }]],
  // On your first turn you can lay two sources.
  "manganese-heart": [[{ first: "set", hand: ["source-glow", "source-drift"] }, (w) => w.cast("source-glow").cast("source-drift"), { sources: 2 }]],
  // As your turn ends, each mana you leave unspent heals Maren 1, up to 10 a fight. (The hunter strikes for 4, then 8.)
  "sailors-ledger": [[{}, (w) => { w.state.run.hp -= 30; w.end(); }, { hurt: 30 - 10 + 4 }], [{}, (w) => { w.state.run.hp -= 30; w.end().end(); }, { hurt: 30 - 10 + 4 + 8 }]],

  // ---- many small ones
  // Each fight starts with a fry on your floor.
  "bright-pebble": [[{ first: "dealt" }, nothing, { floor: ["fry 1/1"] }]],
  // When four or more followers strike together, nothing can block them.
  "sea-glass": [
    [{ floor: ["fry", "fry", "fry", "fry"], kin: ["kin-isopod-1"] }, (w) => w.end([["fry", "s"], ["fry", "s"], ["fry", "s"], ["fry", "s"]]), { dealt: 4 }],
    [{ floor: ["fry", "fry", "fry"], kin: ["kin-isopod-1"] }, (w) => w.end([["fry", "s"], ["fry", "s"], ["fry", "s"]]), { dealt: 2 }],
  ],
  // Every third fry that joins you in a fight is a 3/3 pup.
  "mermaids-purse": [[{ hand: ["spawning-run", "spawning-run"] }, (w) => w.cast("spawning-run").cast("spawning-run"), { floor: ["fry 1/1", "fry 1/1", "pup 3/3", "fry 1/1"] }]],
  // The first time each turn a follower finds no room on your floor, draw a card.
  "full-net": [[{ floor: six, hand: ["krill", "krill"], deck: ["nip", "scraps"] }, (w) => w.cast("krill").cast("krill"), { hand: ["nip"] }]],
  // Shoal gives +2 for each other striker, not +1.
  "lantern-shard": [[{ floor: ["krill", "wreckfish"] }, (w) => w.end([["krill", "s"], ["wreckfish", "s"]]), { dealt: 1 + 2 + 4 }]],

  // ---- up and back again
  // The first follower you take back each turn costs 1 less to cast. (Undertow takes 2 off by itself.)
  "brass-pulley": [[{ floor: ["wreckfish"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["wreckfish"] }).cast("wreckfish"), { paid: 4 - 2 - 1 }]],
  // When a follower goes back to your hand, drop 1 food.
  "egg-case": [[{ floor: ["rockfish"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["rockfish"] }), { food: 1 }]],
  // When a fourth follower joins in one turn, gain 2 mana of any colour and draw a card. (The second Spawning Run costs 0.)
  cork: [[{ hand: ["spawning-run", "spawning-run"], deck: ["nip", "scraps"] }, (w) => w.cast("spawning-run").cast("spawning-run"), { hand: ["nip"], paid: 2 + 0 - 2 }]],
  // The first follower to join each turn has grown 1.
  barnacles: [[{ hand: ["rockfish", "grenadier"] }, (w) => w.cast("rockfish").cast("grenadier"), { floor: ["rockfish 3/3", "grenadier 2/1"] }]],
  // What the first follower you cast each fight does as it joins happens three times.
  "divers-weight": [[{ hand: ["wreckfish", "wreckfish"] }, (w) => w.cast("wreckfish"), { food: 6 }], [{ hand: ["wreckfish", "wreckfish"] }, (w) => w.cast("wreckfish").cast("wreckfish"), { food: 6 + 2 }]],

  // ---- mouths
  // The first time food drops each fight, 3 more drop.
  "lunch-tin": [[{ hand: ["scraps", "scraps"] }, (w) => w.cast("scraps").cast("scraps"), { food: 2 + 3 + 2 }]],
  // When a kin sinks, your smallest follower grows 1.
  "crab-claw": [[{ floor: ["moray", "goatfish"], hand: ["nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }), { floor: ["moray 3/2", "goatfish 2/3"] }]],
  // Gulp eats up to 1 more.
  jawbone: [[{ floor: ["sea-cucumber"], food: 4 }, (w) => w.end([["sea-cucumber", "s"]]), { food: 1, dealt: 3 }]],
  // Gulp also works when a follower guards or eats. Strikers gulp first.
  "gizzard-stone": [
    [{ floor: ["sea-cucumber^3"], food: 4 }, (w) => w.end([["sea-cucumber", "g>h"]]), { food: 2 }],
    [{ floor: ["sea-cucumber"], food: 5 }, (w) => w.end([["sea-cucumber", "e"]]), { food: 1 }],
  ],
  // A follower told to eat takes up to 4 food, not 2.
  "sunken-log": [[{ floor: ["goatfish"], food: 5 }, (w) => w.end([["goatfish", "e"]]), { floor: ["goatfish 5/6"], food: 1 }]],
  // All followers gain Gulp 2.
  "hollow-stone": [[{ floor: ["wreckfish"], food: 3 }, (w) => w.end([["wreckfish", "s"]]), { floor: ["wreckfish 6/6"], food: 1, dealt: 6 }]],
  // The first time each follower grows in a turn, the hunter takes 1.
  "crossed-spines": [[{ floor: ["rockfish", "goatfish"], food: 4 }, (w) => w.end([["rockfish", "e"], ["goatfish", "e"]]), { dealt: 2 }]],

  // ---- fire
  // Your first Vent each turn burns as if there were 1 more food in the fall. (Boil Up drops 1 and Vents 1, twice.)
  kettle: [[{ hand: ["krill", "hot-light", "hot-light"] }, (w) => w.cast("krill").cast("hot-light"), { dealt: 3, food: 0 }], [{ hand: ["krill", "hot-light", "hot-light"] }, (w) => w.cast("krill").cast("hot-light").cast("hot-light"), { dealt: 3 }]],
  // As your turn ends, drop 1 food for each mana you leave unspent.
  "cracked-jar": [[{ hand: ["scraps"] }, (w) => w.cast("scraps").end(), { food: 2 + 19 }]],
  // When you Vent, each kin takes 1 for every two food burned, at least 1. (Boil Up Vents 1 twice; the practised Eelpout of 5/5 Vents 5.)
  pumice: [[{ hand: ["boil-up"], kin: ["kin-hagfish-1"] }, (w) => w.cast("boil-up"), { kin: [], dealt: 6 }], [{ floor: ["eelpout+^3"], hand: ["let-go"], food: 9, kin: ["kin-hagfish-3"] }, (w) => w.cast("let-go", { name: ["eelpout"] }), { kin: ["kin-hagfish-3 3/2"] }]],
  // For every three food you Vent at once, drop 1. (The practised Eelpout of 7/7 Vents 7 of the 9 as it sinks.)
  "ash-tray": [[{ floor: ["eelpout+^5"], hand: ["let-go"], food: 7 }, (w) => w.cast("let-go", { name: ["eelpout"] }), { food: 7 + 2 - 7 + 2 }]],
  // Vent deals 1 more for each food.
  "warm-stone": [[{ hand: ["boil-up"] }, (w) => w.cast("boil-up"), { dealt: 4 + 4 }]],

  // ---- the dead
  // The first follower to sink each fight leaves 3 more food.
  "glass-bottle": [[{ floor: ["goatfish", "goatfish"], hand: ["let-go", "let-go"] }, (w) => w.cast("let-go", { name: ["goatfish"] }).cast("let-go", { name: ["goatfish"] }), { food: 2 + 3 + 2 }]],
  // Your followers leave 1 more food when they sink.
  "picked-bones": [[{ floor: ["goatfish"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["goatfish"] }), { food: 2 + 1 }]],
  // The first time a follower sinks each turn, the hunter takes 2.
  "rusty-bell": [[{ floor: ["goatfish", "goatfish"], hand: ["let-go", "let-go"] }, (w) => w.cast("let-go", { name: ["goatfish"] }).cast("let-go", { name: ["goatfish"] }), { dealt: 1 + 2 + 1 }]],
  // Each fight starts with the two dearest followers you left at home in your spent pile. (A trick is none.)
  "whale-rib": [[{ first: "dealt", home: ["krill", "wreckfish", "nip", "coelacanth"] }, nothing, { spent: ["coelacanth", "wreckfish"] }]],
  // Followers that join from your spent pile are Quick and have grown 2.
  "rib-cage": [[{ hand: ["boil-up"], spent: ["vent-shrimp"] }, (w) => w.cast("boil-up").end([["vent-shrimp", "s"]]), { dealt: 6 + 3 }]],
  // Once a fight, as your turn starts, the biggest follower to sink last round joins again.
  "bit-of-amber": [[{ floor: ["wreckfish", "goatfish"], hand: ["let-go", "let-go"] }, (w) => w.cast("let-go", { name: ["goatfish"] }).cast("let-go", { name: ["wreckfish"] }).end(), { floor: ["wreckfish 4/4"] }]],
  // When four followers have sunk in a fight, you have one more mana each turn for that fight.
  "grave-goods": [
    [{ floor: ["goatfish"], hand: ["let-go"], fight: { mysunk: 3 } }, (w) => w.cast("let-go", { name: ["goatfish"] }), { paid: 2 - 1, also: (w) => { w.take({ t: "endTurn", payload: "" }); expect(w.s.mana.any).toBe(1); } }],
    [{ floor: ["goatfish"], hand: ["let-go"], fight: { mysunk: 2 } }, (w) => w.cast("let-go", { name: ["goatfish"] }), { paid: 2, also: (w) => { w.take({ t: "endTurn", payload: "" }); expect(w.s.mana.any).toBe(0); } }],
  ],

  // ---- spines
  // The first time a follower is hit each round, the hunter takes 2.
  "spiny-shell": [[{ floor: ["wreckfish^2"] }, (w) => w.end([["wreckfish", "g>h"]]), { dealt: 2 }]],
  // After a round in which none of your guards sank, each of them grows 1.
  "iron-filings": [[{ floor: ["wreckfish^2", "goatfish"] }, (w) => w.end([["wreckfish", "g>h"]]), { floor: ["wreckfish 7/7", "goatfish 1/2"] }]],
  // The first foe to strike one of your guards each round is Stung 1.
  "loose-spine": [[{ floor: ["wreckfish^2"] }, (w) => w.end([["wreckfish", "g>h"]]), { also: (w) => expect(w.mark("hunter", "stung")).toBe(1) }]],
  // Whenever a foe is Stung, it is Stung 1 more. (One for each Sting, not for each point of it; no follower of hers is a foe.)
  "jar-of-stings": [
    [{ floor: ["krill", "fry"], hand: ["trailing-threads", "trailing-threads"] }, (w) => { w.cast("trailing-threads", { at: "hunter" }); expect(w.mark("hunter", "stung")).toBe(2 + 1); w.cast("trailing-threads", { at: "hunter" }); }, { also: (w) => expect(w.mark("hunter", "stung")).toBe(3 + 2 + 1) }],
    [{ floor: ["krill"], hand: ["trailing-threads+"], kin: ["kin-squid-1"] }, (w) => w.cast("trailing-threads+"), { also: (w) => expect([w.mark("hunter", "stung"), w.mark("kin-squid-1", "stung")]).toEqual([2, 2]) }],
  ],

  // ---- guests
  // A follower with a guest has +0/+2. (One guest or two, it is 2; one that carries none has nothing.)
  "mooring-rope": [
    [{ floor: ["wreckfish", "krill"], hand: ["pilotfish"] }, (w) => w.board("wreckfish", "pilotfish"), { floor: ["wreckfish 5/7", "krill 1/1"] }],
    [{ floor: ["wreckfish"], hand: ["pilotfish", "anglers-mate"] }, (w) => w.board("wreckfish", "pilotfish", "anglers-mate"), { floor: ["wreckfish 5/8"] }],
  ],
  // A follower with two guests strikes once more. (4 and 1 is a strike of 5, twice.)
  "rent-book": [
    [{ floor: ["wreckfish"], hand: ["pilotfish"] }, (w) => w.board("wreckfish", "pilotfish").end([["wreckfish", "s"]]), { dealt: 5 }],
    [{ floor: ["wreckfish"], hand: ["pilotfish", "anglers-mate"] }, (w) => w.board("wreckfish", "pilotfish", "anglers-mate").end([["wreckfish", "s"]]), { dealt: 5 + 5 }],
  ],

  // ---- ink and tricks
  // The first trick you play each fight costs nothing.
  "message-in-a-bottle": [[{ hand: ["nip", "nip"] }, (w) => w.cast("nip", { at: "hunter" }).cast("nip", { at: "hunter" }), { paid: 1, dealt: 4 }]],
  // When you ink, a follower in your hand that costs 2 or less joins, free.
  "squid-pen": [[{ hand: ["scraps", "rockfish", "wreckfish"] }, (w) => w.ink("scraps:g"), { floor: ["rockfish 2/2"], hand: ["wreckfish"], paid: 0 }]],
  // When you ink, each foe takes 1 for each ink this fight.
  squirt: [[{ hand: ["scraps"], kin: ["kin-hagfish-1"] }, (w) => w.ink("scraps:g"), { dealt: 1, kin: ["kin-hagfish-1 2/1"] }]],
  // When you ink, take the dearest trick in your spent pile back to your hand.
  cuttlebone: [
    [{ hand: ["scraps"], spent: ["nip", "boil-up", "wreckfish"] }, (w) => w.ink("scraps:g"), { hand: ["boil-up"], spent: ["nip", "scraps", "wreckfish"] }],
    // Four runs by hand (2026-12-23): the dearest trick went into each ink and came straight back, so an ink cost a card less.
    [{ hand: ["the-bloom"], spent: ["nip"] }, (w) => w.ink("the-bloom"), { hand: ["nip"], spent: ["the-bloom"] }],
  ],
  // Your first trick each turn costs 1 less.
  "music-box": [[{ hand: ["nip", "nip"] }, (w) => w.cast("nip", { at: "hunter" }).cast("nip", { at: "hunter" }), { paid: 1 }]],
  // When you play your third trick in a turn, gain three mana of any colour.
  "moon-snail-collar": [[{ hand: ["nip", "nip", "scraps"] }, (w) => w.cast("nip", { at: "hunter" }).cast("nip", { at: "hunter" }).cast("scraps"), { paid: 3 - 3 }]],
  // A source you ink with does what all three colours do.
  inkwell: [[{ hand: ["source-glow"], kin: ["kin-squid-1", "kin-isopod-3"] }, (w) => w.ink("source-glow"), { floor: ["ghost 0/3"], dealt: 1, also: (w) => expect(w.mark("kin-isopod-3", "dazzled")).toBe(1) }]],
  // On a turn you ink, no foe eats, and no kin arrives as your next turn starts. (A Hagfish eats on turn 3.)
  blot: [
    [{ hand: ["grouper"], kin: ["kin-hagfish-1"], food: 3 }, (w) => w.end().ink("grouper").end(), { food: 3, kin: ["kin-hagfish-1 2/2"] }],
    // Regression (who played a run by hand, 2026-12-23): Carmine ate all the same, and his pack as he fell.
    [{ hunt: "boss-3", health: 200, hand: ["grouper"], floor: ["krill"] }, (w) => { expect(saidAs(w, () => w.ink("grouper").end())).toContain("Blot: the hunter eats nothing this turn."); }, { floor: ["krill 1/1", "ghost 0/3"], also: (w) => expect(w.hurt).toBe(5 + 3 + 2 + 2) }],
    [{ hunt: "boss-3", health: 1, hand: ["grouper"], floor: ["rockfish^9", "fry", "fry"] }, (w) => w.ink("grouper").end([["fry", "s"], ["fry", "s"], ["rockfish", "s"]]), { also: (w) => expect(w.es.enc.enemies.map((e) => [e.hp, e.maxHp])).toEqual([[98, 98], [3, 3], [3, 3]]) }],
  ],

  // ---- sources and giants
  // When you lay a source, drop 1 food.
  "pearl-shell": [[{ hand: ["source-glow"] }, (w) => w.cast("source-glow"), { food: 1 }]],
  // When you lay a source, each foe takes 1.
  "cracked-stone": [[{ hand: ["source-glow"], kin: ["kin-hagfish-1"] }, (w) => w.cast("source-glow"), { dealt: 1, kin: ["kin-hagfish-1 2/1"] }]],
  // When one of your sources sinks, take it back to your hand.
  driftwood: [[{ hand: ["squat-lobster"], sources: ["source-glow", "source-heat"] }, (w) => w.cast("squat-lobster", { name: ["source-glow"] }), { floor: ["squat-lobster 5/5"], hand: ["source-glow"], sources: 1 }]],
  // You can lay two sources a turn.
  cairn: [[{ hand: ["source-glow", "source-drift"] }, (w) => w.cast("source-glow").cast("source-drift"), { sources: 2 }]],
  // Your Young need 2 less food to grow up.
  "leather-trunk": [[{ hand: ["wreckfish"], food: 1 }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]), { floor: ["wreckfish 4/4"], food: 2 }]],
  // The first time each turn a follower hits the hunter for 6 or more, draw two cards.
  ambergris: [[{ floor: ["wreckfish^2", "wreckfish^2"] }, (w) => w.end([["wreckfish", "s"], ["wreckfish", "s"]]), { also: (w) => expect(w.hand).toHaveLength(2 + 2) }], [{ floor: ["wreckfish^1"] }, (w) => w.end([["wreckfish", "s"]]), { also: (w) => expect(w.hand).toHaveLength(2) }]],
  // The first follower you cast each fight that costs 5 or more joins with a twin. Its printed cost counts, also when you cast it young.
  "twin-pearl": [[{ hand: ["coelacanth", "moray"] }, (w) => w.cast("coelacanth"), { floor: ["coelacanth 7/6", "coelacanth 7/6"], paid: 6 }], [{ hand: ["wreckfish"] }, (w) => w.cast("wreckfish"), { floor: ["wreckfish 4/4"] }]],

  // Your biggest follower keeps half of what it has grown for the next fight it joins. (Of 5 that is 2.)
  "whale-tooth": [[{ floor: ["rockfish^5", "krill^3"], health: 7 }, (w) => { const card = w.follower("rockfish").card!; w.end([["rockfish", "s"]]); expect(fallRunOf(w.state.run).next).toEqual({ [card]: 2 }); }, {}]],

  // ---- the bosses' own
  // Your first strike each turn has Through, and +2 power for each turn of the fight so far. (It is turn 2.)
  "bill-chip": [
    [{ floor: ["goatfish", "goatfish"] }, (w) => w.end([["goatfish", "s"], ["goatfish", "s"]]), { dealt: 1 + 4 + 1 }],
    // Of the Grenadier's 6 a squid stops 2, and 1 is lost at it.
    [{ floor: ["grenadier"], kin: ["kin-squid-1"] }, (w) => w.end([["grenadier", "s"]]), { dealt: 2 + 4 - 2 - 1, kin: [], floor: [] }],
    // Four runs by hand (2026-12-23): it paid on every strike of one that strikes often. Now on the first.
    [{ floor: ["grenadier"], hand: ["cleaner-shrimp"] }, (w) => w.cast("cleaner-shrimp", { name: ["grenadier"] }).end([["grenadier", "s"]]), { dealt: 2 + 4 + 2 }],
  ],
  // The first of your follower cards to sink each turn comes back to your hand as your next turn starts, and costs nothing that turn. A fry has no card, so it is not the first.
  "torn-sail": [[{ floor: ["fry", "rockfish", "goatfish"], hand: ["let-go", "let-go", "let-go"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("let-go", { name: ["fry"] }).cast("let-go", { name: ["rockfish"] }).cast("let-go", { name: ["goatfish"] }).end().cast("rockfish"), { paid: 0, hand: ["nip", "scraps"] }]],
  // If the hunter has lost health this turn, each of your guards bites it for 2.
  "silkys-tooth": [
    [{ floor: ["rockfish", "grouper"] }, (w) => w.end([["rockfish", "s"], ["grouper", "g>h"]]), { dealt: 2 + 2 }],
    [{ floor: ["grouper"] }, (w) => w.end([["grouper", "g>h"]]), { dealt: 0 }],
  ],
  // If you lost no health last turn, your followers join Quick.
  "white-glove": [
    [{ hand: ["grouper"] }, (w) => w.cast("grouper").end([["grouper", "s"]]), { dealt: 2 }],
    [{ hand: ["grouper"], last: { bled: 3 } }, (w) => w.cast("grouper"), { also: (w) => expect(() => w.end([["grouper", "s"]])).toThrow() }],
  ],
  // Each turn, the first kin you Dazzle joins you. The first time you Dazzle the hunter, a fry joins.
  "scrap-of-glims-light": [[{ hand: ["bomber-worm"], kin: ["kin-squid-1", "kin-isopod-1"] }, (w) => w.cast("bomber-worm", { at: "kin-squid-1" }), { floor: ["bomber-worm 1/2", "kin-squid-1 2/2"], kin: ["kin-isopod-1 1/4"] }],
    // Regression (who played a run by hand, 2026-12-23): an Isopod that came over lost its shell, and nothing said so.
    [{ hand: ["bomber-worm"], kin: ["kin-isopod-1"] }, (w) => w.cast("bomber-worm", { at: "kin-isopod-1" }).end([["kin-isopod-1", "g>h"]]), { floor: ["bomber-worm 1/2", "kin-isopod-1 1/4"], hurt: 0 }]],
  // As your turn starts, Dazzle the biggest kin, or the hunter if it is alone.
  "glims-rod": [
    [{ kin: ["kin-squid-1", "kin-isopod-1"] }, (w) => w.end(), { also: (w) => expect(["kin-squid-1", "kin-isopod-1", "hunter"].map((who) => w.mark(who, "dazzled"))).toEqual([0, 1, 0]) }],
    [{}, (w) => w.end(), { also: (w) => expect(w.mark("hunter", "dazzled")).toBe(1) }],
  ],
  // Your biggest follower to wait each turn strikes twice the next.
  "rolled-up-arm": [[{ floor: ["grouper", "wreckfish"] }, (w) => w.end().end([["grouper", "s"], ["wreckfish", "s"]]), { dealt: 2 + 4 + 4 }]],
  // The first of your followers to sink each turn does again what it did as it joined. (Let Go drops 3 for each; a Wreckfish 2 as it joins.)
  "yellow-bell": [[{ floor: ["wreckfish", "wreckfish"], hand: ["let-go", "let-go"] }, (w) => w.cast("let-go", { name: ["wreckfish"] }).cast("let-go", { name: ["wreckfish"] }), { food: 3 + 2 + 3 }]],
};

const KEYS = Object.keys(SLICE_KEEPSAKES);

describe("each keepsake does what its sentence says", () => {
  it("each has its row here", () => {
    expect(KEYS.filter((k) => (KEEPSAKES[k] ?? []).length === 0)).toEqual([]);
  });
  for (const k of KEYS)
    for (const [i, [given, does, after]] of (KEEPSAKES[k] ?? []).entries())
      it(`${SLICE_KEEPSAKES[k]!.name}, ${i + 1}`, () => {
        expect(game.content.relics[relicId(idOf(k))]).toBeDefined();
        const { is, said } = played([{ ...given, keepsakes: [k] }, does, after]);
        expect(is).toEqual(said);
      });
});
