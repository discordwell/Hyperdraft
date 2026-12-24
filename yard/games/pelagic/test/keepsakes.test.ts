// Every keepsake in the offers and the bosses' own, held on a made-up floor: what comes of it is what its sentence says. The
// sentence stands above each, and what is expected was worked out from it and the rules alone. A keepsake with no row fails.

import { describe, expect, it } from "vitest";
import { createLog, encSim, initialRun, legalActions, relicId, relicPool, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { HUNTER_SPECS } from "../content/foes.ts";
import { SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { STARTER } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { manaNow } from "../mechanics/fall/mana.ts";
import { fallView } from "../mechanics/fall/observe.ts";
import { kindOf } from "../mechanics/fall/verbs/card.ts";
import { fallOf, fallRunOf } from "../mechanics/state.ts";
import { STARTER_CARDS } from "../players/decks.ts";
import { fightStart } from "../players/record.ts";
import type { Given, Row } from "./helpers/water.ts";
import { Water, played, saidAs } from "./helpers/water.ts";

type Held = readonly [given: Omit<Given, "keepsakes">, does: Row[1], after: Row[2]];
const nothing = (): void => {};
/** Her mana, whatever it was: this much, of any colour. */
const leave = (w: Water, any: number): void => void (w.s.mana = { glow: 0, drift: 0, heat: 0, any });
/** All a hunter strikes for on a turn, as it is written. */
const strikesOf = (hunt: string, turn: number): number => HUNTER_SPECS[hunt]!.turns[turn - 1]!.reduce((n, m) => n + (m.does === "strike" ? m.n : 0), 0);
const six = Array(6).fill("moray") as string[];

const KEEPSAKES: Readonly<Record<string, readonly Held[]>> = {
  // ---- the run
  // +8 maximum health, and heal 8.
  "mussel-shell": [[{}, nothing, { also: () => expect(game.content.relics[relicId("mussel_shell")]?.maxHp).toBe(8) }]],
  // As a fight opens, take one of the top four cards of your deck.
  "fishing-float": [[{ first: "dealt", deck: Array(12).fill("nip") as string[] }, nothing, { also: (w) => {
    const four = legalActions(game, w.state).filter((l) => l.action.t === "scryPlace");
    expect(four).toHaveLength(4);
    const had = w.hand.length;
    w.take(four[0]!.action);
    expect(w.hand).toHaveLength(had + 1);
  } }]],
  // On your third turn of each fight, draw two more cards. (These fights are set out on turn 2.)
  "tide-table": [[{}, (w) => w.end(), { also: (w) => expect(w.hand).toHaveLength(2 + 2) }], [{}, (w) => w.end().end(), { also: (w) => expect(w.hand).toHaveLength(2 + 2 + 2) }]],
  // The first follower you cast each fight costs 1 less and is Quick.
  "ships-bell": [[{ hand: ["rockfish", "moray"] }, (w) => w.cast("rockfish"), { paid: 1 }], [{ hand: ["rockfish", "rockfish"] }, (w) => w.cast("rockfish").cast("rockfish"), { paid: 1 + 2 }], [{ hand: ["rockfish"] }, (w) => w.cast("rockfish").end([["rockfish", "s"]]), { dealt: 2 }]],
  // Each fight starts with a source from your deck laid. (The two she may lay on turn 1 come on top of it.)
  "manganese-heart": [
    [{ first: "dealt", deck: [...Array(4).fill("source-heat") as string[], ...Array(6).fill("nip") as string[]] }, (w) => w.cast("source-heat").cast("source-heat"), { sources: 3 }],
    [{ first: "dealt", deck: Array(8).fill("nip") as string[] }, nothing, { sources: 1, also: (w) => expect(w.hand).toEqual(Array(6).fill("nip")) }],
  ],
  // As each of your first three turns ends, every mana you leave unspent heals Maren 1. (It is turn 2; the hunter strikes for 4, then 8.)
  "sailors-ledger": [
    [{ mana: { any: 5 } }, (w) => { w.state.run.hp -= 30; w.end(); }, { hurt: 30 - 5 + 4 }],
    [{ mana: { any: 5 } }, (w) => { w.state.run.hp -= 60; expect([5, 3, 7].map((left) => { w.s.mana.any = left; const { heals } = fallView(w.es, w.s); w.end(); return heals ?? 0; })).toEqual([5, 3, 0]); }, {}],
  ],

  // ---- many small ones
  // Each fight starts with a fry on your floor.
  "bright-pebble": [[{ first: "dealt" }, nothing, { floor: ["fry 1/1"] }]],
  // When two or more followers strike together, nothing can block them.
  "sea-glass": [
    [{ floor: ["rockfish", "rockfish"], kin: ["kin-isopod-1"] }, (w) => w.end([["rockfish", "s"], ["rockfish", "s"]]), { dealt: 4 }],
    [{ floor: ["rockfish", "rockfish"], kin: ["kin-isopod-1"] }, (w) => w.end([["rockfish", "s"]]), { dealt: 0 }],
  ],
  // Every third follower to join in a fight has grown 2. (A Herring Ball brings two fry as it joins: here the third is itself, and they are the fourth and fifth.)
  "mermaids-purse": [
    [{ hand: ["rockfish", "rockfish", "rockfish"] }, (w) => w.cast("rockfish").cast("rockfish").cast("rockfish"), { floor: ["rockfish 2/2", "rockfish 2/2", "rockfish 4/4"] }],
    [{ hand: ["spawning-run", "spawning-run"] }, (w) => w.cast("spawning-run").cast("spawning-run"), { floor: ["fry 1/1", "fry 1/1", "fry 3/3", "fry 1/1"] }],
    [{ hand: ["spawning-run", "herring-ball"] }, (w) => w.cast("spawning-run").cast("herring-ball"), { floor: ["fry 1/1", "fry 1/1", "herring-ball 2/5", "fry 1/1", "fry 1/1"] }],
  ],
  // Once a turn, when a follower finds no room on your floor, draw a card.
  "full-net": [
    [{ floor: ["rockfish", "rockfish", "rockfish", "wreckfish", "wreckfish", "grouper"], hand: ["goatfish", "nip"], deck: ["scraps", "nip"] }, (w) => w.cast("goatfish", { on: "rockfish" }), { hand: ["nip", "scraps"] }],
    [{ floor: six, hand: ["krill", "krill"], deck: ["nip", "scraps"] }, (w) => w.cast("krill", { on: "moray" }).cast("krill", { on: "krill" }), { hand: ["nip"] }],
  ],
  // Your biggest follower has Shoal. Shoal gives +2 for each other striker, not +1.
  "lantern-shard": [
    [{ floor: ["rockfish", "wreckfish"] }, (w) => w.end([["rockfish", "s"], ["wreckfish", "s"]]), { dealt: 2 + 4 + 2 }],
    [{ floor: ["krill", "wreckfish"] }, (w) => w.end([["krill", "s"], ["wreckfish", "s"]]), { dealt: 1 + 2 + 4 + 2 }],
  ],

  // ---- up and back again
  // The first follower you cast each fight gains Rise. The first you take back each turn costs 1 less. (What rises costs 1 less each time by its own rule, and Undertow takes 2 off by itself.)
  "brass-pulley": [
    [{ hand: ["wreckfish", "rockfish"] }, (w) => { w.cast("wreckfish").cast("rockfish").end(); leave(w, 20); expect(() => w.rise("rockfish")).toThrow(); w.rise("wreckfish").cast("wreckfish"); }, { paid: 4 - 1 - 1, food: 2 + 2 }],
    [{ floor: ["wreckfish"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["wreckfish"] }).cast("wreckfish"), { paid: 4 - 2 - 1 }],
  ],
  // When you cast a follower, drop 1 food.
  "egg-case": [
    [{ hand: ["rockfish", "rockfish", "nip"] }, (w) => w.cast("rockfish").cast("nip", { at: "hunter" }).cast("rockfish"), { food: 2 }],
    [{ floor: ["rockfish"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["rockfish"] }).cast("rockfish"), { food: 1 }],
  ],
  // When a fourth follower joins in one turn, gain 2 mana of any colour and draw a card. (The second Spawning Run costs 0.)
  cork: [
    [{ hand: ["rockfish", "rockfish", "rockfish", "rockfish"], deck: ["nip", "scraps"] }, (w) => w.cast("rockfish").cast("rockfish").cast("rockfish").cast("rockfish"), { hand: ["nip"], paid: 8 - 2 }],
    [{ hand: ["spawning-run", "spawning-run"], deck: ["nip", "scraps"] }, (w) => w.cast("spawning-run").cast("spawning-run"), { hand: ["nip"], paid: 2 + 0 - 2 }],
  ],
  // The first follower to join each turn grows 1.
  barnacles: [
    [{ hand: ["rockfish", "goatfish"] }, (w) => w.cast("rockfish").cast("goatfish"), { floor: ["rockfish 3/3", "goatfish 1/2"] }],
    [{ hand: ["rockfish", "grenadier"] }, (w) => w.cast("rockfish").cast("grenadier"), { floor: ["rockfish 3/3", "grenadier 2/1"] }],
  ],
  // What the first follower you cast each fight does as it joins happens three times.
  "divers-weight": [[{ hand: ["wreckfish", "wreckfish"] }, (w) => w.cast("wreckfish"), { food: 6 }], [{ hand: ["wreckfish", "wreckfish"] }, (w) => w.cast("wreckfish").cast("wreckfish"), { food: 6 + 2 }]],

  // ---- mouths
  // The first time food drops each fight, 3 more drop.
  "lunch-tin": [[{ hand: ["scraps", "scraps"] }, (w) => w.cast("scraps").cast("scraps"), { food: 2 + 3 + 2 }]],
  // When a kin sinks, your smallest follower grows 1.
  "crab-claw": [
    [{ floor: ["wreckfish", "goatfish"], hand: ["nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }), { floor: ["wreckfish 4/4", "goatfish 2/3"] }],
    [{ floor: ["moray", "goatfish"], hand: ["nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }), { floor: ["moray 3/2", "goatfish 2/3"] }],
  ],
  // Your biggest follower gains Gulp 1. Every Gulp eats up to 1 more.
  jawbone: [
    [{ floor: ["rockfish", "goatfish"], food: 4 }, (w) => w.end([["rockfish", "s"], ["goatfish", "s"]]), { floor: ["rockfish 4/4", "goatfish 1/2"], food: 2, dealt: 4 + 1 }],
    [{ floor: ["wreckfish", "sea-cucumber"], food: 4 }, (w) => w.end([["sea-cucumber", "s"]]), { food: 1, dealt: 3 }],
  ],
  // Followers gulp as they guard or eat too, at least 1. Strikers gulp first.
  "gizzard-stone": [
    [{ floor: ["wreckfish^1", "rockfish"], food: 4 }, (w) => w.end([["wreckfish", "g>h"], ["rockfish", "e"]]), { floor: ["wreckfish 6/6", "rockfish 5/5"], food: 0 }],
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
  // As your turn ends, Vent the food that fell this turn. (Those told to eat have eaten by then; a squid sunk by Nip leaves 3.)
  kettle: [
    [{ hand: ["scraps"], food: 4 }, (w) => w.cast("scraps").end(), { dealt: 2 * 3, food: 4 }],
    [{ hand: ["nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }).end(), { dealt: 3 * 3, food: 0 }],
    [{ hand: ["scraps"], floor: ["rockfish"], food: 1 }, (w) => w.cast("scraps").end([["rockfish", "e"]]), { dealt: 3, food: 0, floor: ["rockfish 4/4"] }],
    // What falls in the hunter's turn lies there for her next.
    [{ floor: ["goatfish"] }, (w) => w.end([["goatfish", "g>h"]]).end(), { dealt: 0, food: 2 }],
    // Regression (the searching bot at Carmine, 2026-12-23): it burned the 20 food his fight begins with, he rose on turn 2 and she had no floor.
    [{ hunt: "boss-3", first: "dealt" }, (w) => w.end(), { also: (w) => expect(w.es.enc.enemies.map((e) => e.maxHp - e.hp).concat(w.food)).toEqual([0, 0, 0, 20]) }],
  ],
  // As your turn ends, drop 1 food for each mana you leave unspent.
  "cracked-jar": [[{ hand: ["scraps"] }, (w) => w.cast("scraps").end(), { food: 2 + 19 }]],
  // When a kin sinks, Vent 1. When you Vent, each kin takes 1 for every two food, at least 1. (A squid sunk by Nip leaves 3 food. The practised Eelpout of 5/5 Vents 5.)
  pumice: [
    [{ hand: ["nip"], kin: ["kin-squid-1", "kin-hagfish-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }), { kin: ["kin-hagfish-1 2/1"], dealt: 3, food: 3 - 1 }],
    [{ floor: ["eelpout+^3"], hand: ["let-go"], food: 9, kin: ["kin-hagfish-3"] }, (w) => w.cast("let-go", { name: ["eelpout"] }), { kin: ["kin-hagfish-3 3/2"] }],
  ],
  // If there is no food as your turn starts, drop 2.
  "ash-tray": [
    [{}, (w) => w.end().end(), { food: 2 }],
    [{ food: 1 }, (w) => w.end(), { food: 1 }],
  ],
  // When you lay a source, drop 2 food. Each food you Vent deals 1 more for each food Vented before it this turn. (Boil Up drops 1 and Vents 1, twice.)
  "warm-stone": [
    [{ hand: ["source-glow"] }, (w) => w.cast("source-glow"), { food: 2 }],
    [{ hand: ["hot-plume"], food: 5 }, (w) => w.cast("hot-plume"), { dealt: 3 + 4 + 5 + 6 + 7, food: 0 }],
    [{ hand: ["boil-up", "black-smoker"] }, (w) => w.cast("boil-up"), { dealt: 3 + 4 }],
    [{ hand: ["boil-up", "black-smoker"] }, (w) => w.cast("black-smoker").cast("boil-up"), { dealt: 3 + 5 }],
  ],

  // ---- the dead
  // The first follower to sink each fight leaves 3 more food.
  "glass-bottle": [
    [{ floor: ["goatfish"] }, (w) => w.end([["goatfish", "g>h"]]), { food: 2 + 3 }],
    [{ floor: ["goatfish", "goatfish"], hand: ["let-go", "let-go"] }, (w) => w.cast("let-go", { name: ["goatfish"] }).cast("let-go", { name: ["goatfish"] }), { food: 2 + 3 + 2 }],
  ],
  // Your followers leave 1 more food when they sink.
  "picked-bones": [
    [{ floor: ["goatfish"] }, (w) => w.end([["goatfish", "g>h"]]), { food: 2 + 1 }],
    [{ floor: ["goatfish"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["goatfish"] }), { food: 2 + 1 }],
  ],
  // The first time a follower sinks each turn, the hunter takes 2.
  "rusty-bell": [
    [{ floor: ["goatfish"] }, (w) => w.end([["goatfish", "g>h"]]), { dealt: 2 }],
    [{ floor: ["goatfish", "goatfish"], hand: ["let-go", "let-go"] }, (w) => w.cast("let-go", { name: ["goatfish"] }).cast("let-go", { name: ["goatfish"] }), { dealt: 1 + 2 + 1 }],
  ],
  // Each fight starts with the dearest follower you left at home in your hand, and the next dearest spent. (A trick is none. The hand beside it is the six of any fight.)
  "whale-rib": [
    [{ first: "dealt", home: ["rockfish", "wreckfish", "nip"] }, nothing, { spent: ["rockfish"], also: (w) => expect(w.hand).toHaveLength(6 + 1) }],
    [{ first: "dealt", home: ["krill", "wreckfish", "nip", "coelacanth"] }, nothing, { spent: ["wreckfish"], also: (w) => expect([w.hand.length, w.hand.includes("coelacanth")]).toEqual([6 + 1, true]) }],
  ],
  // As your fourth turn starts, the dearest spent follower joins. All that join from your spent pile are Quick and have grown 2.
  "rib-cage": [
    [{ spent: ["rockfish", "wreckfish", "nip"] }, (w) => { w.end(); expect(w.floor).toEqual([]); w.end().end([["wreckfish", "s"]]); }, { floor: ["wreckfish 6/6"], dealt: 6 }],
    [{ hand: ["boil-up"], spent: ["vent-shrimp"] }, (w) => w.cast("boil-up").end([["vent-shrimp", "s"]]), { dealt: 6 + 3 }],
  ],
  // Once a fight, as your turn starts, your biggest follower card that sank last round joins again.
  "bit-of-amber": [
    [{ floor: ["goatfish"] }, (w) => w.end([["goatfish", "g>h"]]), { floor: ["goatfish 1/2"] }],
    [{ floor: ["wreckfish", "goatfish"], hand: ["let-go", "let-go"] }, (w) => w.cast("let-go", { name: ["goatfish"] }).cast("let-go", { name: ["wreckfish"] }).end(), { floor: ["wreckfish 4/4"] }],
  ],
  // Once four followers have sunk in a fight, you have one more mana each turn of it.
  "grave-goods": [
    [{ floor: ["goatfish"], fight: { mysunk: 3 } }, (w) => w.end([["goatfish", "g>h"]]), { also: (w) => { w.take({ t: "endTurn", payload: "" }); expect(w.s.mana.any).toBe(1); } }],
    [{ floor: ["goatfish"], hand: ["let-go"], fight: { mysunk: 3 } }, (w) => w.cast("let-go", { name: ["goatfish"] }), { paid: 2 - 1, also: (w) => { w.take({ t: "endTurn", payload: "" }); expect(w.s.mana.any).toBe(1); } }],
    [{ floor: ["goatfish"], hand: ["let-go"], fight: { mysunk: 2 } }, (w) => w.cast("let-go", { name: ["goatfish"] }), { paid: 2, also: (w) => { w.take({ t: "endTurn", payload: "" }); expect(w.s.mana.any).toBe(0); } }],
  ],

  // ---- spines
  // The first time a follower is hit each round, the hunter takes 2.
  "spiny-shell": [[{ floor: ["wreckfish^2"] }, (w) => w.end([["wreckfish", "g>h"]]), { dealt: 2 }]],
  // When none of your guards sinks in a round, each of them grows 1.
  "iron-filings": [[{ floor: ["wreckfish^2", "goatfish"] }, (w) => w.end([["wreckfish", "g>h"]]), { floor: ["wreckfish 7/7", "goatfish 1/2"] }]],
  // The first foe to strike one of your guards each round is Stung 1.
  "loose-spine": [[{ floor: ["wreckfish^2"] }, (w) => w.end([["wreckfish", "g>h"]]), { also: (w) => expect(w.mark("hunter", "stung")).toBe(1) }]],
  // The first foe a follower hurts each turn is Stung 1. Every time a foe is Stung, it is 1 more. (One more for each Sting, not for each point of it; no follower of hers is a foe.)
  "jar-of-stings": [
    [{ floor: ["rockfish", "goatfish"] }, (w) => w.end([["rockfish", "s"], ["goatfish", "s"]]), { dealt: 2 + 1 + 2, also: (w) => expect(w.mark("hunter", "stung")).toBe(1) }],
    [{ floor: ["krill", "fry"], hand: ["trailing-threads", "trailing-threads"] }, (w) => { w.cast("trailing-threads", { at: "hunter" }); expect(w.mark("hunter", "stung")).toBe(2 + 1); w.cast("trailing-threads", { at: "hunter" }); }, { also: (w) => expect(w.mark("hunter", "stung")).toBe(3 + 2 + 1) }],
    [{ floor: ["krill"], hand: ["trailing-threads+"], kin: ["kin-squid-1"] }, (w) => w.cast("trailing-threads+"), { also: (w) => expect([w.mark("hunter", "stung"), w.mark("kin-squid-1", "stung")]).toEqual([2, 2]) }],
  ],

  // ---- guests
  // Your guards have +0/+1. A follower with a guest has +0/+2. (One guest or two, it is 2. The hunter strikes for 4.)
  "mooring-rope": [
    [{ floor: ["wreckfish"] }, (w) => w.end([["wreckfish", "g>h"]]), { floor: ["wreckfish 4/4"], hurt: 0 }],
    [{ floor: ["wreckfish", "krill"], hand: ["pilotfish"] }, (w) => w.board("wreckfish", "pilotfish"), { floor: ["wreckfish 5/7", "krill 1/1"] }],
    [{ floor: ["wreckfish"], hand: ["pilotfish", "anglers-mate"] }, (w) => w.board("wreckfish", "pilotfish", "anglers-mate"), { floor: ["wreckfish 5/8"] }],
  ],
  // If you leave 2 mana unspent, your biggest follower strikes once more. One with two guests always does. (4 and 1 is a strike of 5, twice, though it is the biggest too.)
  "rent-book": [
    [{ floor: ["wreckfish", "rockfish"] }, (w) => { leave(w, 2); w.end([["wreckfish", "s"], ["rockfish", "s"]]); }, { dealt: 4 + 4 + 2 }],
    [{ floor: ["wreckfish", "rockfish"] }, (w) => { leave(w, 1); w.end([["wreckfish", "s"], ["rockfish", "s"]]); }, { dealt: 4 + 2 }],
    [{ floor: ["wreckfish"], hand: ["pilotfish"] }, (w) => { w.board("wreckfish", "pilotfish"); leave(w, 0); w.end([["wreckfish", "s"]]); }, { dealt: 5 }],
    [{ floor: ["wreckfish"], hand: ["pilotfish", "anglers-mate"] }, (w) => { w.board("wreckfish", "pilotfish", "anglers-mate"); leave(w, 0); w.end([["wreckfish", "s"]]); }, { dealt: 5 + 5 }],
    [{ floor: ["wreckfish"], hand: ["pilotfish", "anglers-mate"] }, (w) => w.board("wreckfish", "pilotfish", "anglers-mate").end([["wreckfish", "s"]]), { dealt: 5 + 5 }],
  ],

  // ---- ink and tricks
  // The first trick you play each fight costs nothing and happens twice. (The second six of The Bloom find a full floor, and each fry that sinks is 1.)
  "message-in-a-bottle": [
    [{ hand: ["nip", "nip"] }, (w) => w.cast("nip", { at: "hunter" }).cast("nip", { at: "hunter" }), { paid: 1, dealt: 2 + 2 + 2 }],
    [{ hand: ["the-bloom"] }, (w) => w.cast("the-bloom"), { paid: 0, floor: Array(6).fill("fry 1/1") as string[], dealt: 6, food: 6 }],
  ],
  // When you ink, the dearest follower in your hand of cost 2 or less joins, free.
  "squid-pen": [[{ hand: ["scraps", "rockfish", "wreckfish"] }, (w) => w.ink("scraps:g"), { floor: ["rockfish 2/2"], hand: ["wreckfish"], paid: 0 }]],
  // When you ink, each foe takes 1 for each time you inked this fight.
  squirt: [[{ hand: ["scraps"], kin: ["kin-hagfish-1"] }, (w) => w.ink("scraps:g"), { dealt: 1, kin: ["kin-hagfish-1 2/1"] }]],
  // When you ink, take the dearest trick in your spent pile back to your hand.
  cuttlebone: [
    [{ hand: ["scraps"], spent: ["nip", "rockfish"] }, (w) => w.ink("scraps:g"), { hand: ["nip"], spent: ["rockfish", "scraps"] }],
    [{ hand: ["scraps"], spent: ["nip", "boil-up", "wreckfish"] }, (w) => w.ink("scraps:g"), { hand: ["boil-up"], spent: ["nip", "scraps", "wreckfish"] }],
    // Four runs by hand (2026-12-23): the dearest trick went into each ink and came straight back, so an ink cost a card less.
    [{ hand: ["the-bloom"], spent: ["nip"] }, (w) => w.ink("the-bloom"), { hand: ["nip"], spent: ["the-bloom"] }],
  ],
  // Your first trick each turn costs 1 less.
  "music-box": [[{ hand: ["nip", "nip"] }, (w) => w.cast("nip", { at: "hunter" }).cast("nip", { at: "hunter" }), { paid: 1 }]],
  // When you play your third card in a turn, gain 2 mana of any colour. (The source gives its own as it is laid.)
  "moon-snail-collar": [[{ hand: ["nip", "scraps", "source-glow"] }, (w) => { w.cast("nip", { at: "hunter" }).cast("scraps"); expect(w.paid).toBe(2); w.cast("source-glow"); }, { paid: 2 - 2 - 1 }]],
  // A source you ink with does what all three colours do.
  inkwell: [[{ hand: ["source-glow"], kin: ["kin-squid-1", "kin-isopod-3"] }, (w) => w.ink("source-glow"), { floor: ["ghost 0/3"], dealt: 1, also: (w) => expect(w.mark("kin-isopod-3", "dazzled")).toBe(1) }]],
  // On a turn you ink, no foe eats, and no kin arrives as your next turn starts. (A Hagfish eats on turn 3.)
  blot: [
    [{ hand: ["grouper"], kin: ["kin-hagfish-1"], food: 3 }, (w) => w.end().ink("grouper").end(), { food: 3, kin: ["kin-hagfish-1 2/2"] }],
    // The Cold Squid goes without its own dead as well: it strikes no more for it.
    [{ hunt: "a2-first-cold", health: 90, hand: ["grouper", "jet"] }, (w) => { expect(saidAs(w, () => w.ink("grouper").cast("jet", { at: "kin-squid-2" }))).toContain("Blot: the hunter eats nothing this turn."); }, { also: (w) => expect(w.s.flags["own.dead"]).toBeUndefined() }],
    // Regression (who played a run by hand, 2026-12-23): Carmine ate all the same, and his pack as he fell.
    [{ hunt: "boss-3", health: 200, hand: ["grouper"], floor: ["krill"] }, (w) => { expect(saidAs(w, () => w.ink("grouper").end())).toContain("Blot: the hunter eats nothing this turn."); }, { floor: ["krill 1/1", "ghost 0/3"], also: (w) => expect(w.hurt).toBe(strikesOf("boss-3", 2) + 2 + 2) }],
    [{ hunt: "boss-3", health: 1, hand: ["grouper"], floor: ["rockfish^9", "fry", "fry"] }, (w) => w.ink("grouper").end([["fry", "s"], ["fry", "s"], ["rockfish", "s"]]), { also: (w) => expect(w.es.enc.enemies.map((e) => [e.hp, e.maxHp])).toEqual([[98, 98], [3, 3], [3, 3]]) }],
  ],

  // ---- sources and giants
  // When you lay a source, drop 1 food.
  "pearl-shell": [[{ hand: ["source-glow"] }, (w) => w.cast("source-glow"), { food: 1 }]],
  // When you lay a source, each foe takes 1.
  "cracked-stone": [[{ hand: ["source-glow"], kin: ["kin-hagfish-1"] }, (w) => w.cast("source-glow"), { dealt: 1, kin: ["kin-hagfish-1 2/1"] }]],
  // Each source you ink with, or that sinks, gives you 2 mana of any colour.
  driftwood: [
    [{ hand: ["source-glow", "scraps"], fight: { inks: 1 } }, (w) => w.ink("source-glow", "scraps:g"), { paid: -2 }],
    [{ hand: ["squat-lobster"], sources: ["source-glow", "source-heat"] }, (w) => w.cast("squat-lobster", { name: ["source-glow"] }), { floor: ["squat-lobster 5/5"], sources: 1, paid: 2 - 2 }],
  ],
  // You can lay one more source each turn.
  cairn: [[{ hand: ["source-glow", "source-drift"] }, (w) => w.cast("source-glow").cast("source-drift"), { sources: 2 }]],
  // Your Young need 2 less food to grow up.
  "leather-trunk": [[{ hand: ["wreckfish"], food: 1 }, (w) => w.cast("wreckfish", { young: true }).end().end([["wreckfish", "e"]]), { floor: ["wreckfish 4/4"], food: 2 }]],
  // When the hunter takes exactly 1, draw a card. (With Nine Brains each card drawn is 1 more: the whole deck comes, and there it ends.)
  ambergris: [
    [{ floor: ["fry", "fry", "rockfish"] }, (w) => w.end([["fry", "s"], ["fry", "s"], ["rockfish", "s"]]), { dealt: 1 + 1 + 2, also: (w) => expect(w.hand).toHaveLength(2 + 2) }],
    [{ hand: ["nine-brains", "little-fry"], deck: Array(9).fill("nip") as string[] }, (w) => w.cast("nine-brains").cast("little-fry"), { dealt: 9, hand: Array(9).fill("nip") as string[] }],
  ],
  // The first follower you cast each fight with a printed cost of 4 or more joins with a twin, even cast young.
  "twin-pearl": [[{ hand: ["rockfish", "wreckfish", "wreckfish"] }, (w) => w.cast("rockfish").cast("wreckfish").cast("wreckfish"), { floor: ["rockfish 2/2", "wreckfish 4/4", "wreckfish 4/4", "wreckfish 4/4"], paid: 2 + 4 + 4 }]],

  // All followers keep their growth all fight, wherever they go.
  "whale-tooth": [
    [{ floor: ["rockfish^1"], deck: [] }, (w) => { w.end([["rockfish", "g>h"]]); expect(w.floor).toEqual([]); w.cast("rockfish"); }, { floor: ["rockfish 3/3"] }],
    [{ floor: ["wreckfish^4"], hand: ["let-go"], deck: [] }, (w) => w.cast("let-go", { name: ["wreckfish"] }).end().cast("wreckfish"), { floor: ["wreckfish 8/8"] }],
    [{ floor: ["rockfish^5"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["rockfish"] }).cast("rockfish"), { floor: ["rockfish 7/7"] }],
    // For this fight and no longer: what outlasts it would be worth staying in a won fight for (the owner, 2026-12-24).
    [{ floor: ["rockfish^5"], health: 7 }, (w) => { w.end([["rockfish", "s"]]); expect(fallRunOf(w.state.run).grown).toBeUndefined(); }, {}],
  ],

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
  "torn-sail": [
    [{ floor: ["rockfish", "goatfish"], deck: ["nip", "scraps", "nip"] }, (w) => w.end([["rockfish", "g>h"], ["goatfish", "g>h"]]).cast("rockfish"), { paid: 0, hand: ["nip", "scraps"] }],
    [{ floor: ["fry", "rockfish", "goatfish"], hand: ["let-go", "let-go", "let-go"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("let-go", { name: ["fry"] }).cast("let-go", { name: ["rockfish"] }).cast("let-go", { name: ["goatfish"] }).end().cast("rockfish"), { paid: 0, hand: ["nip", "scraps"] }],
  ],
  // If the hunter has lost health this turn, each of your guards bites it for 2.
  "silkys-tooth": [
    [{ floor: ["rockfish", "grouper"] }, (w) => w.end([["rockfish", "s"], ["grouper", "g>h"]]), { dealt: 2 + 2 }],
    [{ floor: ["grouper"] }, (w) => w.end([["grouper", "g>h"]]), { dealt: 0 }],
  ],
  // If you lost 3 health or less last turn, any follower that joins is Quick and has grown 1.
  "white-glove": [
    // Regression (a stranger, 2026-12-24): the fry of The Bloom, grown as they joined, sank the four cards that stood there.
    [{ hand: ["the-bloom"], floor: ["krill", "krill", "nautilus"] }, (w) => w.cast("the-bloom"), { floor: ["krill 1/1", "krill 1/1", "nautilus 2/3", ...(Array(3).fill("fry 2/2") as string[])] }],
    [{ hand: ["grouper"] }, (w) => w.cast("grouper").end([["grouper", "s"]]), { dealt: 3 }],
    [{ hand: ["grouper"], last: { bled: 3 } }, (w) => w.cast("grouper").end([["grouper", "s"]]), { dealt: 3 }],
    [{ hand: ["grouper"], last: { bled: 4 } }, (w) => w.cast("grouper"), { also: (w) => expect(() => w.end([["grouper", "s"]])).toThrow() }],
  ],
  // As your turn ends, the most expensive card still in your hand costs 2 less for the rest of the fight. (Bosun costs 2, a Vampire Squid 3.)
  "long-whisker": [[{ hand: ["nip", "grouper"] }, (w) => w.end().cast("grouper"), { paid: 2 - 2 }], [{ hand: ["vampire-squid", "rockfish"] }, (w) => w.end().cast("vampire-squid"), { paid: 3 - 2 }]],
  // The first turn you start with the hunter at half its health or less, draw 3 more cards. They cost nothing.
  // If a follower of yours sank last turn, all of yours have +1 power this turn. (The hunter of the water strikes for 4.)
  "blue-string": [[{ floor: ["goatfish", "rockfish", "rockfish"] }, (w) => w.end([["goatfish", "g>h"]]), { floor: ["rockfish 3/2", "rockfish 3/2"] }]],
  // If you have four or more followers as your turn starts, draw a card.
  "pink-sail": [[{ floor: ["rockfish", "rockfish", "rockfish", "rockfish"], deck: Array(12).fill("nip") as string[] }, (w) => w.end(), { hand: Array(3).fill("nip") as string[] }]],
  "stolen-catch": [[{ health: 4, floor: ["rockfish"], deck: Array(8).fill("grouper") as string[] }, (w) => w.end([["rockfish", "s"]]).cast("grouper"), { paid: 0, hand: Array(4).fill("grouper") as string[] }]],
  // Each turn, the first kin you Dazzle joins you, and the first time you Dazzle the hunter a fry joins.
  "scrap-of-glims-light": [
    [{ hand: ["source-glow"], kin: ["kin-squid-1", "kin-isopod-1"] }, (w) => w.ink("source-glow"), { floor: ["fry 1/1", "kin-squid-1 2/2"], kin: ["kin-isopod-1 1/4"] }],
    [{ hand: ["bomber-worm"], kin: ["kin-squid-1", "kin-isopod-1"] }, (w) => w.cast("bomber-worm", { at: "kin-squid-1" }), { floor: ["bomber-worm 1/2", "kin-squid-1 2/2"], kin: ["kin-isopod-1 1/4"] }],
    // Regression (who played a run by hand, 2026-12-23): an Isopod that came over lost its shell, and nothing said so.
    [{ hand: ["bomber-worm"], kin: ["kin-isopod-1"] }, (w) => w.cast("bomber-worm", { at: "kin-isopod-1" }).end([["kin-isopod-1", "g>h"]]), { floor: ["bomber-worm 1/2", "kin-isopod-1 1/4"], hurt: 0 }],
  ],
  // As your turn starts, Dazzle the biggest kin, or the hunter if it is alone.
  "glims-rod": [
    [{ kin: ["kin-squid-1", "kin-isopod-1"] }, (w) => w.end(), { also: (w) => expect(["kin-squid-1", "kin-isopod-1", "hunter"].map((who) => w.mark(who, "dazzled"))).toEqual([0, 1, 0]) }],
    [{}, (w) => w.end(), { also: (w) => expect(w.mark("hunter", "dazzled")).toBe(1) }],
  ],
  // Your biggest follower to wait each turn strikes twice the next.
  "rolled-up-arm": [[{ floor: ["grouper", "wreckfish"] }, (w) => w.end().end([["grouper", "s"], ["wreckfish", "s"]]), { dealt: 2 + 4 + 4 }]],
  // It holds up to two mana you leave unspent, for your next turn.
  "black-eyelid": [[1, 1], [2, 2], [5, 2]].map(([left, held]) => [{}, (w) => { w.s.mana = { glow: 0, drift: left!, heat: 0, any: 0 }; w.take({ t: "endTurn", payload: "" }); }, { also: (w) => expect(w.s.mana).toEqual({ glow: 0, drift: 0, heat: 0, any: held }) }] as const),
  // Each turn your first Glow card, your first Drift card and your first Heat card cost 1 less. (A Moray is Glow and costs 3, a Bosun Drift and 2, a Glass Shrimp both and 2; a Nip has no colour.)
  "lemon-lamp": [
    [{ hand: ["nip", "grouper"] }, (w) => w.cast("nip", { at: "hunter" }).cast("grouper"), { paid: 1 + 1 }],
    [{ hand: ["nip", "moray", "moray", "grouper"] }, (w) => w.cast("nip", { at: "hunter" }).cast("moray").cast("moray").cast("grouper"), { paid: 1 + 2 + 3 + 1 }],
    [{ hand: ["glass-shrimp", "moray", "grouper"] }, (w) => w.cast("glass-shrimp").cast("moray").cast("grouper"), { paid: 0 + 3 + 2 }],
    // A source is no card of its colour, and the next turn has its own first ones.
    [{ hand: ["source-glow", "moray", "moray"] }, (w) => w.cast("source-glow").cast("moray"), { paid: 2 - 1 }],
    [{ hand: ["moray", "moray"] }, (w) => w.cast("moray").end().cast("moray"), { paid: 2 }],
  ],
  // The first turn you start with the hunter at half its health or less, a copy of your biggest follower joins. (It has 8 here, and then none again.)
  "torn-ring": [
    [{ health: 8, floor: ["rockfish^2", "goatfish"] }, (w) => w.end([["rockfish", "s"]]), { floor: ["rockfish 4/4", "goatfish 1/2", "rockfish 4/4"] }],
    [{ health: 9, floor: ["rockfish^2"] }, (w) => w.end([["rockfish", "s"]]), { floor: ["rockfish 4/4"] }],
    [{ health: 60, floor: ["rockfish^18"] }, (w) => w.end([["rockfish", "s"]]), { floor: ["rockfish 20/20"] }],
    [{ health: 60, floor: ["rockfish^18"] }, (w) => w.end([["rockfish", "s"]]).end([["rockfish", "s"]]).end(), { floor: ["rockfish 20/20", "rockfish 20/20"] }],
  ],
  // If the hunter lost 20 health or more last turn, gain 2 mana of any colour and draw a card.
  "stray-spark": [[20, 2, 3], [19, 0, 2]].map(([power, mana, hand]) => [{ floor: [`rockfish^${power! - 2}`], deck: Array(12).fill("nip") as string[] }, (w) => { const f = w.follower("rockfish").id; w.take({ t: "endTurn", payload: `${f}:s` }); }, { also: (w) => expect([w.s.mana.any, w.hand.length]).toEqual([mana, hand]) }] as const),
  // The first of your followers to sink each turn does again what it did as it joined. (Let Go drops 3 for each; a Wreckfish 2 as it joins.)
  "yellow-bell": [
    [{ floor: ["wreckfish"] }, (w) => w.end().end([["wreckfish", "g>h"]]), { food: 3 + 2 }],
    [{ floor: ["wreckfish", "wreckfish"], hand: ["let-go", "let-go"] }, (w) => w.cast("let-go", { name: ["wreckfish"] }).cast("let-go", { name: ["wreckfish"] }), { food: 3 + 2 + 3 }],
  ],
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

// Regression (one of four players at a whole run, 2026-12-23): a ghost, the biggest there, was said to have Gulp 2.
it("Jawbone gives no Gulp to a ghost, which eats nothing", () => {
  const w = new Water({ floor: ["ghost^2", "krill"], keepsakes: ["jawbone"] });
  expect(fallView(w.es, w.s).followers.map((f) => [f.name, f.gulp])).toEqual([["Ghost", 0], ["Krill", 0]]);
});

// Regression (one of four players at a whole run, 2026-12-23): nothing told a Sword Tip already used from one still to come.
it("the Manganese Nodule's source is any of her deck's, gives its mana on turn 1, and takes nothing from the hand or from what she may lay", () => {
  const laid = new Set<string>();
  for (let n = 1; n <= 12; n++) {
    const state = fightStart(game, { fight: "a1-mackerel", seed: n, deck: { cards: STARTER_CARDS, keepsakes: ["manganese-heart"], act: 1 } });
    const es = encSim({ game, state, log: createLog(false) });
    const s = fallOf(es)!;
    const sources = es.enc.piles.hand.filter((h) => kindOf(es, h.uid) === "source").length;
    expect([es.enc.piles.hand.length, s.sources.length, manaNow(s), s.lays]).toEqual([6, 1, 1, 2]);
    expect([2, 3]).toContain(sources);
    laid.add(s.sources[0]!.colours.join());
  }
  expect(laid.size).toBeGreaterThan(1);
});

describe("a keepsake that does nothing more this turn is seen as spent", () => {
  const spent = (w: Water): readonly string[] => fallView(w.es, w.s).keepsakes.flatMap((k) => (k.spent ? [k.name] : []));
  it("for a turn, or for the fight", () => {
    const w = new Water({ floor: ["pup^3"], hand: ["krill", "nip", "sinking"], keepsakes: ["music-box", "ships-bell", "rusty-bell", "torn-sail", "bill-chip", "squid-pen"] });
    expect(spent(w)).toEqual([]);
    expect(spent(w.cast("nip", { at: "hunter" }))).toEqual(["Music Box"]);
    expect(spent(w.cast("krill"))).toEqual(["Music Box", "Ship's Bell"]);
    expect(spent(w.cast("sinking", { name: ["krill"] }))).toEqual(["Music Box", "Ship's Bell", "Rusty Bell", "Torn Sail"]);
    expect(spent(w.end([["pup", "s"]]))).toEqual(["Ship's Bell"]);
  });
  it("the Sword Tip too, once a strike has landed in her own turn", () => {
    const w = new Water({ floor: ["pup^3"], hand: ["punch"], keepsakes: ["bill-chip"] });
    expect(spent(w)).toEqual([]);
    expect(spent(w.cast("punch", { name: ["pup"] }))).toEqual(["Sword Tip"]);
  });
});

// The owner, 2026-12-23: "they generally shouldn't be one-trick-combo-ponies". So each has a row above in which nothing but
// what she starts with is on the table, and which comes out otherwise without the keepsake.
describe("each keepsake is of use before she has found a card for it", () => {
  const hers: ReadonlySet<string> = new Set([...STARTER, "source-glow", "source-drift", "source-heat", "fry"]);
  const common = ({ floor = [], hand = [], deck = [], spent = [], sources = [], home = [] }: Held[0]): boolean => [...floor, ...hand, ...deck, ...spent, ...sources, ...home].every((k) => hers.has(k.replace(/\^\d+$/, "")));
  const holds = ([given, does, after]: Held, keepsakes: readonly string[]): boolean => {
    try {
      const { is, said } = played([{ ...given, keepsakes }, does, after]);
      return JSON.stringify(is) === JSON.stringify(said);
    } catch {
      return false;
    }
  };
  // Her most health is read as she gets it, so no fight shows it.
  for (const k of KEYS.filter((x) => x !== "mussel-shell"))
    it(SLICE_KEEPSAKES[k]!.name, () => {
      expect(KEEPSAKES[k]!.some((row) => common(row[0]) && holds(row, [k]) && !holds(row, []))).toBe(true);
    });
});

// The owner's rule, 2026-12-23: a pair that breaks the game keeps its strength, and its halves are met far apart. The other half
// of each is a card of Act 1's first pages: Vampire Squid for the Inkwell, a swarm for the Hollow Stone, Orange Roughy for the
// Lantern Shard, the Ship's Stove for the Warm Stone, Nine Brains for the Ambergris.
it("the second half of a pair that breaks the game is in no offer before Act 2", () => {
  const run = initialRun(game, { deck: [], seed: seed(1), difficulty: "regular", forced: {}, hp: 80, gold: 0, relics: [], flags: [] });
  const offered = (act: 1 | 2 | 3): readonly string[] => relicPool(game, Object.assign(run, { act }), ["common", "uncommon", "rare"]);
  const late = ["ambergris", "hollow_stone", "inkwell", "lantern_shard", "warm_stone"];
  expect([1, 2, 3].map((act) => late.filter((k) => offered(act as 1 | 2 | 3).includes(k)))).toEqual([[], late, late]);
});
