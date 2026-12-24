// What a card's page says it is good with is played: for each card a floor, what is done on it, and what comes of it
// (helpers/water.ts), with the cards its line names. A line and its proof are changed together.

import { describe, expect, it } from "vitest";
import { DECK_CARDS } from "../content/index.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { STEPS_IN } from "../content/pool.ts";
import { manaNow } from "../mechanics/fall/mana.ts";
import { fallRunOf } from "../mechanics/state.ts";
import { NAMED_KEEPSAKES } from "../content/keepsakes.ts";
import { KEEPSAKE_WITH } from "../wiki/keepsakes.ts";
import { GOOD_WITH } from "../wiki/cards.ts";
import { packWith } from "./helpers/fight.ts";
import type { Row } from "./helpers/water.ts";
import { played } from "./helpers/water.ts";

/** A deck to draw five from and more. */
const DEEP = ["scraps", "scraps", "scraps", "scraps", "scraps", "scraps", "scraps", "scraps", "scraps", "scraps"];

const PLAYS: Readonly<Record<string, readonly Row[]>> = {
  // ---- the starter
  grouper: [[{ floor: ["grouper"], hand: ["nip", "scraps", "little-fry"] }, (w) => w.cast("nip", { at: "hunter" }).cast("scraps").cast("little-fry").end([["grouper", "s"]]), { dealt: 2 + 5 }]],
  goatfish: [
    [{ floor: ["goatfish"], hand: ["undertow"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("undertow", { name: ["goatfish"] }).cast("goatfish").pick("scraps"), { hand: ["scraps"] }],
    [{ floor: ["goatfish"], hand: ["argonaut"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("argonaut", { name: ["goatfish"] }).pick("scraps"), { hand: ["scraps"] }],
    [{ floor: ["goatfish"], hand: ["jet-away"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("jet-away", { name: ["goatfish"] }).cast("goatfish").pick("nip"), { hand: ["nip"] }],
  ],
  rockfish: [[{ floor: ["rockfish^3"] }, (w) => w.end([["rockfish", "g>h"]]).end([["rockfish", "g>h"]]), { dealt: 2, hurt: 0 }]],
  wreckfish: [
    [{ hand: ["wreckfish", "scraps", "stir-the-silt"] }, (w) => w.cast("wreckfish", { young: true }).cast("scraps").cast("stir-the-silt").end().end([["wreckfish", "e"]]).end([["wreckfish", "e"]]), { floor: ["wreckfish 7/7"] }],
    [{ floor: ["pyrosome"], hand: ["wreckfish"] }, (w) => w.cast("wreckfish"), { food: 4 }],
  ],
  nip: [[{ floor: ["grouper"], hand: ["nip"], kin: ["kin-squid-1"] }, (w) => w.cast("nip", { at: "kin-squid-1" }), { kin: [], food: 2 + 1, floor: ["grouper 3/3"] }]],
  scraps: [
    [{ floor: ["ventworm"], hand: ["scraps"] }, (w) => w.cast("scraps").end(), { dealt: 6 }],
    [{ floor: ["sea-cucumber"], hand: ["scraps"] }, (w) => w.cast("scraps").end([["sea-cucumber", "s"]]), { floor: ["sea-cucumber 2/4"] }],
  ],
  // ---- Glow
  krill: [
    [{ hand: ["spawning-run", "krill"] }, (w) => w.cast("spawning-run").cast("krill"), { floor: ["fry 1/1", "fry 1/1", "krill 1/1", "fry 1/1"] }],
    [{ hand: ["reef-edge", "krill"] }, (w) => w.cast("reef-edge").cast("krill"), { floor: ["fry 1/1", "krill 1/1", "fry 1/1"] }],
    [{ floor: ["krill", "fry", "fry"] }, (w) => w.end([["krill", "s"], ["fry", "s"], ["fry", "s"]]), { dealt: 3 + 1 + 1 }],
  ],
  lanternfish: [[{ hand: ["false-bottom", "lanternfish", "comb-jelly"] }, (w) => w.cast("false-bottom").cast("lanternfish").end().rise("lanternfish").cast("lanternfish"), { dealt: 2, floor: ["lanternfish 3/3"] }]],
  "homesick-eel": [
    [{ floor: ["homesick-eel"], hand: ["pilotfish"], home: ["wreckfish"] }, (w) => w.board("homesick-eel", "pilotfish").act("homesick-eel", { name: ["wreckfish"] }).end([["homesick-eel", "g>h"]]), { hurt: 0, also: (w) => expect(w.hand).toContain("wreckfish") }],
    [{ floor: ["homesick-eel"], home: ["wreckfish"] }, (w) => w.act("homesick-eel", { name: ["wreckfish"] }), { also: (w) => expect(() => w.end([["homesick-eel", "g>h"]])).toThrow("refused") }],
  ],
  "little-fry": [[{ floor: ["grouper"], hand: ["little-fry", "krill", "comb-jelly", "spawning-run"], deck: ["nip"] }, (w) => w.cast("little-fry").cast("krill"), { floor: ["grouper 3/3", "fry 1/1", "krill 1/1", "fry 1/1"], hand: ["comb-jelly", "nip", "spawning-run"], paid: 2 }]],
  moray: [
    [{ floor: ["sea-cucumber"], hand: ["moray"], food: 4 }, (w) => w.cast("moray"), { dealt: 2 }],
    [{ floor: ["sea-cucumber"], hand: ["moray"], food: 4 }, (w) => w.cast("moray").end([["sea-cucumber", "s"]]), { dealt: 2 + 4, food: 0 }],
  ],
  bristlemouth: [
    [{ floor: ["bristlemouth", "bristlemouth", "bristlemouth"] }, (w) => w.end([["bristlemouth", "s"], ["bristlemouth", "s"], ["bristlemouth", "s"]]), { dealt: 15, floor: ["bristlemouth 3/3", "bristlemouth 3/3", "bristlemouth 3/3"] }],
  ],
  "bomber-worm": [
    [{ floor: ["bomber-worm"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["bomber-worm"] }).cast("bomber-worm", { at: "hunter" }), { also: (w) => expect(w.mark("hunter", "dazzled")).toBe(1) }],
    [{ hand: ["bomber-worm", "dim-water"] }, (w) => w.cast("bomber-worm", { at: "hunter" }).cast("dim-water", { name: ["bomber-worm"] }), { floor: [], hand: ["bomber-worm"] }],
  ],
  "spawning-run": [[{ hand: ["reef-edge", "krill", "spawning-run"] }, (w) => w.cast("reef-edge").cast("krill").cast("spawning-run"), { paid: 1 }]],
  "lantern-shark": [[{ floor: ["lantern-shark", "fry", "fry"] }, (w) => w.end([["lantern-shark", "s"], ["fry", "s"], ["fry", "s"]]), { dealt: 2 + 3 + 3 }]],
  "herring-ball": [
    [{ floor: ["sea-spider"], hand: ["herring-ball"] }, (w) => w.cast("herring-ball").act("sea-spider", { name: ["fry"] }), { floor: ["sea-spider 3/4", "herring-ball 1/4", "fry 1/1"] }],
    [{ floor: ["humboldt-squid"], hand: ["herring-ball"] }, (w) => w.cast("herring-ball").end([["humboldt-squid", "s"]]), { floor: ["humboldt-squid 4/4", "herring-ball 1/4", "fry 1/1"], dealt: 4 }],
  ],
  pyrosome: [
    [{ floor: ["pyrosome"], hand: ["wreckfish"] }, (w) => w.cast("wreckfish"), { food: 4 }],
    [{ floor: ["pyrosome"], hand: ["eelpout"], food: 4 }, (w) => w.cast("eelpout"), { dealt: 12, food: 0 }],
    [{ floor: ["pyrosome"], hand: ["comb-jelly", "wreckfish"] }, (w) => w.cast("comb-jelly").cast("wreckfish"), { paid: 2 - 2 + 4, food: 2 }],
  ],
  "cleaner-shrimp": [
    [{ floor: ["wreckfish"], hand: ["cleaner-shrimp"] }, (w) => w.cast("cleaner-shrimp", { name: ["wreckfish"] }).end([["wreckfish", "s"]]), { dealt: 8 }],
    [{ floor: ["sea-cucumber"], hand: ["cleaner-shrimp"], food: 4 }, (w) => w.cast("cleaner-shrimp", { name: ["sea-cucumber"] }).end([["sea-cucumber", "s"]]), { dealt: 2 + 4 }],
  ],
  "comb-jelly": [
    [{ hand: ["little-fry", "krill", "comb-jelly"] }, (w) => w.cast("little-fry").cast("krill").cast("comb-jelly"), { paid: 1 + 1 + 2 - 4 }],
    [{ hand: ["spawning-run", "comb-jelly"] }, (w) => w.cast("spawning-run").cast("comb-jelly"), { paid: 2 + 2 - 3 }],
  ],
  "spawn-and-die": [[{ floor: ["sea-cucumber^6"], hand: ["false-bottom", "spawn-and-die"] }, (w) => w.cast("false-bottom").cast("spawn-and-die", { name: ["sea-cucumber"] }), { floor: ["fry 7/7", ...(Array(5).fill("fry 1/1") as string[])], dealt: 6 }]],
  "follow-the-light": [
    [{ hand: ["wreckfish", "follow-the-light"] }, (w) => w.cast("wreckfish").cast("follow-the-light"), { food: 4 }],
    [{ hand: ["eelpout", "follow-the-light"], food: 4 }, (w) => w.cast("eelpout").cast("follow-the-light"), { dealt: 12 }],
    [{ hand: ["reef-edge", "krill", "follow-the-light"] }, (w) => w.cast("reef-edge").cast("krill").cast("follow-the-light"), { floor: ["fry 1/1", "krill 1/1", "fry 1/1", "fry 1/1"] }],
  ],
  hatchetfish: [
    [{ floor: ["hatchetfish", "moray", "moray"], hand: ["nip"], kin: ["kin-isopod-1"] }, (w) => w.cast("nip", { at: "hunter" }).end([["hatchetfish", "s"], ["moray", "s"], ["moray", "s"]]), { dealt: 2 + 4 + 3 }],
    [{ floor: ["hatchetfish"], hand: ["scraps"], kin: ["kin-isopod-1"] }, (w) => w.cast("scraps").end([["hatchetfish", "s"]]), { dealt: 2 }],
  ],
  "light-up": [[{ floor: ["grenadier", "moray"], hand: ["nip", "scraps", "light-up"] }, (w) => w.cast("nip", { at: "hunter" }).cast("scraps").cast("light-up"), { floor: ["grenadier 5/1", "moray 6/2"] }]],
  "flashlight-fish": [[{ floor: ["flashlight-fish"], hand: ["false-bottom", "little-fry"] }, (w) => { w.cast("false-bottom"); expect([w.dealt, w.floor.length]).toEqual([0, 2]); w.cast("little-fry"); }, { dealt: 2, floor: ["flashlight-fish 3/4", "fry 1/1", "fry 1/1", "fry 1/1"] }]],
  "orange-roughy": [
    [{ floor: ["orange-roughy"], hand: ["herring-ball", "spawning-run"] }, (w) => w.cast("herring-ball").cast("spawning-run"), { also: (w) => expect(w.floor.length).toBe(6) }],
    [{ floor: ["orange-roughy", "fry", "fry", "fry", "fry", "fry"] }, (w) => w.end([["orange-roughy", "s"], ...(Array(5).fill(["fry", "s"]) as [string, string][])]), { dealt: 8 + 5 * 6 }],
  ],
  "strawberry-squid": [[{ floor: ["strawberry-squid"], hand: ["little-fry", "light-up"] }, (w) => w.cast("little-fry").cast("light-up").end([["strawberry-squid", "s"]]), { dealt: 4 * 3 }]],
  "bait-ball": [[{ floor: ["wreckfish^1", "sea-cucumber^4"], hand: ["bait-ball"], kin: ["kin-light-1"] }, (w) => w.cast("bait-ball").end([["wreckfish", "s>h"], ["sea-cucumber", "s>kin-light-1"]]), { dealt: 5 + 4, hurt: 0, floor: ["wreckfish 5/5", "sea-cucumber 4/6"] }]],
  "alarm-jelly": [[{ floor: ["alarm-jelly", "wreckfish"] }, (w) => w.end([["alarm-jelly", "g>h"], ["wreckfish", "s"]]), { dealt: 4 + 4 }]],
  "trailing-threads": [[{ floor: ["krill", "fry", "fry", "fry", "fry", "fry"], hand: ["trailing-threads"] }, (w) => { w.cast("trailing-threads", { at: "hunter" }); for (let i = 0; i < 6; i++) w.end(); }, { dealt: 21 }]],
  pilotfish: [[{ floor: ["frilled-shark"], hand: ["pilotfish"] }, (w) => w.board("frilled-shark", "pilotfish").end([["frilled-shark", "s>h"]]), { dealt: 3 * 2, hurt: 0, floor: ["frilled-shark 2/6"] }]],
  "anglers-mate": [[{ floor: ["frilled-shark"], hand: ["anglers-mate"] }, (w) => w.board("frilled-shark", "anglers-mate").end([["frilled-shark", "s"]]), { dealt: 3, floor: ["frilled-shark 1/6", "fry 1/1", "fry 1/1", "fry 1/1"] }]],
  viperfish: [[{ floor: ["viperfish"], hand: ["source-glow"], kin: ["kin-squid-1", "kin-hagfish-1"] }, (w) => { w.ink("source-glow"); expect(w.dealt).toBe(2 + 2); w.end([["viperfish", "g>h"]]); }, { hurt: 0 }]],
  // ---- Drift
  "sea-cucumber": [
    [{ floor: ["sea-cucumber^4"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["sea-cucumber"] }).cast("sea-cucumber"), { floor: ["sea-cucumber 4/6"] }],
    [{ floor: ["sea-cucumber^4"], hand: ["let-go", "old-bones"] }, (w) => w.cast("let-go", { name: ["sea-cucumber"] }).cast("old-bones", { name: ["sea-cucumber"] }).cast("sea-cucumber"), { dealt: 4, floor: ["sea-cucumber 4/6"] }],
  ],
  "giant-larvacean": [
    [{ floor: ["ventworm", "giant-larvacean"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["giant-larvacean"] }).cast("giant-larvacean").end(), { dealt: 6, food: 2 }],
    [{ floor: ["ventworm", "giant-larvacean"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["giant-larvacean"] }).end(), { dealt: 3 * 3, food: 3 }],
  ],
  grenadier: [
    [{ floor: ["grenadier", "fry", "wreckfish"], hand: ["down-they-go"] }, (w) => w.cast("down-they-go", { name: ["fry", "wreckfish"] }), { floor: ["grenadier 4/3"] }],
    [{ floor: ["grenadier", "sea-spider", "fry"] }, (w) => w.act("sea-spider", { name: ["fry"] }), { floor: ["grenadier 3/2", "sea-spider 3/4"] }],
  ],
  "swimming-cucumber": [
    [{ floor: ["sea-spider", "swimming-cucumber"] }, (w) => w.act("sea-spider", { name: ["swimming-cucumber"] }).end(), { hand: ["nip", "swimming-cucumber"] }],
    [{ floor: ["swimming-cucumber"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["swimming-cucumber"] }).end(), { dealt: 2, hand: ["nip", "swimming-cucumber"] }],
    [{ floor: ["swimming-cucumber"], hand: ["barrel-shrimp"] }, (w) => w.cast("barrel-shrimp", { name: ["swimming-cucumber"] }).end(), { hand: ["nip", "swimming-cucumber"] }],
  ],
  "feather-star": [
    [{ hand: ["feather-star", "the-bones-rise"], deck: ["nip", "coelacanth", "scraps"] }, (w) => w.cast("feather-star").pick("nip").cast("the-bones-rise", { name: ["coelacanth"] }), { floor: ["feather-star 1/3", "coelacanth 7/6"] }],
    [{ floor: ["bone-worm"], hand: ["feather-star"], deck: ["nip", "wreckfish", "scraps"] }, (w) => w.cast("feather-star").pick("nip").end(), { floor: ["bone-worm 5/6", "feather-star 1/3"] }],
  ],
  undertow: [[{ hand: ["eelpout", "undertow"], food: 4 }, (w) => w.cast("eelpout").cast("undertow", { name: ["eelpout"] }).cast("eelpout"), { dealt: 12, paid: 2 }]],
  sinking: [
    [{ floor: ["sea-cucumber^6"], hand: ["sinking"], deck: ["nip", "scraps", "krill", "moray"] }, (w) => w.cast("sinking", { name: ["sea-cucumber"] }), { hand: ["krill", "nip", "scraps"] }],
    [{ floor: ["immortal-jelly"], hand: ["sinking"], deck: ["nip", "scraps"] }, (w) => w.cast("sinking", { name: ["immortal-jelly"] }), { floor: ["fry 1/1", "fry 1/1", "immortal-jelly 2/2"], hand: ["nip"] }],
  ],
  "old-bones": [[{ floor: ["moray", "wreckfish"], hand: ["down-they-go", "old-bones"], deck: ["nip", "scraps"] }, (w) => w.cast("down-they-go", { name: ["moray", "wreckfish"] }).cast("old-bones", { name: ["wreckfish"] }), { paid: 2, hand: ["nip", "scraps", "wreckfish"] }]],
  "splitting-star": [
    [{ floor: ["splitting-star^3"] }, (w) => w.act("splitting-star"), { floor: ["splitting-star 3/3", "splitting-star 3/3"] }],
    [{ floor: ["splitting-star^3"] }, (w) => w.act("splitting-star").end().act("splitting-star"), { also: (w) => expect(w.floor.length).toBe(3) }],
  ],
  "sea-lily": [
    [{ floor: ["sea-lily"], hand: ["spawning-run"] }, (w) => w.cast("spawning-run"), { food: 1 + 2 }],
    [{ floor: ["sea-lily"], hand: ["salp"] }, (w) => w.cast("salp"), { also: (w) => expect(w.floor.length).toBe(6) }],
  ],
  "bone-worm": [
    [{ floor: ["bone-worm"], spent: ["wreckfish"] }, (w) => w.end(), { floor: ["bone-worm 5/6"] }],
    [{ floor: ["bone-worm"], hand: ["feel-around", "wreckfish"] }, (w) => w.cast("feel-around", { name: ["wreckfish"] }).end(), { floor: ["bone-worm 5/6"] }],
  ],
  coelacanth: [[{ floor: ["fry", "fry", "fry", "fry"], hand: ["down-they-go"], deck: ["nip", "nip", "nip", "nip", "coelacanth"] }, (w) => w.cast("down-they-go", { name: ["fry", "fry", "fry", "fry"] }), { floor: ["coelacanth 7/6"] }]],
  "flapjack-octopus": [[{ hand: ["flapjack-octopus", "source-heat", "reef-edge"] }, (w) => w.cast("flapjack-octopus").cast("source-heat").cast("reef-edge"), { sources: 2, floor: ["flapjack-octopus 1/2", "fry 1/1"] }]],
  "handsaw-fish": [[{ floor: ["handsaw-fish"], kin: ["kin-squid-1"], hand: ["false-bottom"] }, (w) => w.cast("false-bottom").end([["handsaw-fish", "g>kin-squid-1"]]).cast("kin-squid-1"), { kin: [], floor: ["handsaw-fish 5/4", "kin-squid-1 2/2"], paid: 0, dealt: 1 }]],
  "brittle-star": [
    [{ floor: ["brittle-star^1", "tripod-fish"] }, (w) => w.end([["brittle-star", "g>h"]]), { floor: ["brittle-star 2/5", "tripod-fish 2/4"], food: 1 }],
    [{ floor: ["brittle-star^1", "sea-cucumber"] }, (w) => w.end([["brittle-star", "g>h"]]).end([["sea-cucumber", "s"]]), { dealt: 2, food: 0 }],
  ],
  "tripod-fish": [[{ floor: ["tripod-fish", "sea-lily"], hand: ["spawning-run"] }, (w) => w.cast("spawning-run").end([["tripod-fish", "s"]]), { dealt: 3, food: 1 }]],
  "stir-the-silt": [[{ floor: ["ventworm"], hand: ["nip", "scraps", "little-fry", "stir-the-silt"] }, (w) => w.cast("nip", { at: "hunter" }).cast("scraps").cast("little-fry").cast("stir-the-silt"), { food: 2 + 4 - 2 }]],
  "paid-in-fish": [
    [{ hand: ["paid-in-fish", "sperm-whale"], food: 7, mana: { drift: 2 } }, (w) => w.cast("paid-in-fish").cast("sperm-whale"), { floor: ["sperm-whale 9/9"], food: 0, also: (w) => expect(manaNow(w.s)).toBe(0) }],
    [{ hand: ["paid-in-fish", "sperm-whale"], food: 7, mana: { drift: 2 }, keepsakes: ["egg-case"] }, (w) => w.cast("paid-in-fish").cast("sperm-whale"), { food: 0 + 1 }],
  ],
  chum: [[{ hand: ["ocean-sunfish", "chum"] }, (w) => { w.cast("ocean-sunfish", { young: true }).cast("chum").end(); expect(w.food).toBe(4); w.end([["ocean-sunfish", "e"]]); }, { floor: ["ocean-sunfish 8/8"] }]],
  "marine-snow": [[{ hand: ["marine-snow", "hot-plume"] }, (w) => { w.cast("marine-snow").end().end().end().end(); expect(w.food).toBe(10); w.cast("hot-plume"); }, { dealt: 30 }]],
  "pelican-eel": [
    [{ floor: ["pelican-eel", "sea-cucumber"], food: 2 }, (w) => w.end([["sea-cucumber", "s"]]), { dealt: 4, floor: ["pelican-eel 1/4", "sea-cucumber 4/6"] }],
    [{ floor: ["pelican-eel", "krill"], hand: ["what-falls"], food: 7 }, (w) => w.cast("what-falls"), { floor: ["pelican-eel 15/18", "krill 15/15"] }],
  ],
  "whiptail-gulper": [[{ floor: ["whiptail-gulper", "tripod-fish"], hand: ["scraps", "stir-the-silt"] }, (w) => { w.cast("scraps").cast("stir-the-silt"); expect(w.floor[0]).toBe("whiptail-gulper 8/6"); w.end([["whiptail-gulper", "s"]]); }, { dealt: 8 }]],
  "basket-star": [
    [{ floor: ["basket-star", "tripod-fish"], hand: ["scraps"], deck: ["nip"] }, (w) => w.cast("scraps"), { hand: ["nip"] }],
    [{ floor: ["basket-star", "wreckfish"], hand: ["glass-shrimp"], food: 2, deck: ["nip"] }, (w) => w.cast("glass-shrimp"), { hand: ["nip"] }],
  ],
  "cough-it-up": [
    [{ floor: ["sea-cucumber^5"], hand: ["cough-it-up", "hot-plume"] }, (w) => { w.cast("cough-it-up", { name: ["sea-cucumber"] }); expect(w.food).toBe(10); w.cast("hot-plume"); }, { dealt: 30 }],
    [{ floor: ["sea-cucumber^5"], hand: ["cough-it-up", "hot-plume"] }, (w) => w.cast("cough-it-up", { name: ["sea-cucumber"] }).cast("hot-plume"), { dealt: 30 }],
  ],
  "frilled-shark": [
    [{ floor: ["frilled-shark"], hand: ["glass-shrimp"], food: 2 }, (w) => w.cast("glass-shrimp").end([["frilled-shark", "s"]]), { dealt: 9 }],
    [{ floor: ["frilled-shark"], hand: ["nip", "light-up"] }, (w) => w.cast("nip", { at: "hunter" }).cast("light-up").end([["frilled-shark", "s"]]), { dealt: 2 + 9 }],
  ],
  "tongue-louse": [[{ floor: ["sea-cucumber"], hand: ["tongue-louse"], food: 9 }, (w) => w.board("sea-cucumber", "tongue-louse").end([["sea-cucumber", "s"]]), { food: 6 }], [{ floor: ["sea-cucumber"], hand: ["tongue-louse", "pilotfish"], food: 9 }, (w) => w.board("sea-cucumber", "tongue-louse", "pilotfish").end([["sea-cucumber", "s"]]), { food: 5 }]],
  pearlfish: [[{ floor: ["wreckfish^5"], hand: ["pearlfish", "let-go"] }, (w) => w.board("wreckfish", "pearlfish").cast("let-go", { name: ["wreckfish"] }), { dealt: 4 + 5 + 1 + 1, floor: ["pearlfish 7/7"] }]],
  remora: [[{ floor: ["frilled-shark"], hand: ["remora"] }, (w) => w.board("frilled-shark", "remora").end([["frilled-shark", "s"]]), { dealt: 6, also: (w) => expect(w.hand.length).toBe(3 + 2) }]],
  // ---- Heat
  "vent-shrimp": [
    [{ floor: ["vent-shrimp"], hand: ["let-go", "boil-up"] }, (w) => w.cast("let-go", { name: ["vent-shrimp"] }).cast("boil-up"), { floor: ["vent-shrimp 1/1"], dealt: 1 + 6, paid: 4 }],
    [{ floor: ["ventworm", "sea-spider", "vent-shrimp"] }, (w) => w.act("sea-spider", { name: ["vent-shrimp"] }).end(), { floor: ["ventworm 1/4", "sea-spider 3/4", "vent-shrimp 1/1"] }],
  ],
  eelpout: [
    [{ floor: ["giant-tube-worm"], hand: ["eelpout", "let-go"], food: 2 }, (w) => { w.cast("eelpout"); expect(w.floor).toEqual(["giant-tube-worm 2/6", "eelpout 2/2"]); w.cast("let-go", { name: ["eelpout"] }); }, { floor: ["giant-tube-worm 4/8"] }],
    [{ floor: ["eelpout"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["eelpout"] }), { dealt: 6, food: 0 }],
    [{ floor: ["eelpout"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["eelpout"] }), { dealt: 2 + 6 }],
    [{ floor: ["sea-spider", "eelpout"] }, (w) => w.act("sea-spider", { name: ["eelpout"] }), { dealt: 6 }],
  ],
  "boil-up": [[{ hand: ["boil-up"], spent: ["vent-shrimp"] }, (w) => w.cast("boil-up"), { floor: ["vent-shrimp 1/1"], dealt: 6 }]],
  ventworm: [
    [{ floor: ["ventworm", "vent-skate"], hand: ["scraps"], spent: ["vent-shrimp"] }, (w) => w.cast("scraps").end(), { dealt: 6, floor: ["ventworm 1/4", "vent-skate 1/4", "pup 2/2", "vent-shrimp 1/1"] }],
    [{ floor: ["ventworm"], hand: ["wreckfish"], food: 4 }, (w) => w.cast("wreckfish").end(), { dealt: 4 * 3, food: 3 }],
  ],
  "vent-skate": [
    [{ floor: ["vent-skate", "eelpout"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["eelpout"] }), { floor: ["vent-skate 1/4", "fry 1/1", "fry 1/1", "pup 2/2"] }],
    [{ floor: ["vent-skate"], hand: ["boil-up"] }, (w) => w.cast("boil-up"), { floor: ["vent-skate 1/4", "pup 2/2", "pup 2/2"] }],
    [{ floor: ["vent-skate", "ventworm", "giant-tube-worm"], food: 2 }, (w) => w.end(), { floor: ["vent-skate 1/4", "ventworm 1/4", "giant-tube-worm 3/7", "pup 2/2", "pup 2/2"] }],
    [{ floor: ["vent-skate", "fry", "fry"], hand: ["down-they-go"] }, (w) => w.cast("down-they-go", { name: ["fry", "fry"] }), { floor: ["vent-skate 1/4", "pup 2/2", "pup 2/2"] }],
  ],
  cannonball: [[{ floor: ["sea-cucumber^9"], hand: ["cannonball", "old-bones"], kin: ["kin-isopod-1"] }, (w) => w.cast("cannonball", { name: ["sea-cucumber"] }).cast("old-bones", { name: ["sea-cucumber"] }).cast("sea-cucumber"), { dealt: 9, floor: ["fry 1/1", "fry 1/1", "sea-cucumber 9/11"] }]],
  "squat-lobster": [[{ hand: ["squat-lobster", "moray"], sources: ["source-glow", "source-heat", "source-drift"] }, (w) => w.cast("squat-lobster", { name: ["source-glow", "source-heat", "source-drift"] }).cast("moray"), { dealt: 11, sources: 0, floor: ["squat-lobster 11/11", "moray 3/2"] }]],
  "humboldt-squid": [
    [{ floor: ["humboldt-squid", "king-crab", "fry"] }, (w) => w.end([["humboldt-squid", "s"]]), { dealt: 4 + 2, floor: ["humboldt-squid 4/4", "king-crab 1/3"] }],
    [{ floor: ["humboldt-squid"], hand: ["reef-edge"] }, (w) => w.cast("reef-edge").end([["humboldt-squid", "s"]]), { dealt: 4 }],
  ],
  "giant-tube-worm": [[{ floor: ["giant-tube-worm"], spent: ["vent-shrimp"], food: 1 }, (w) => w.end(), { floor: ["giant-tube-worm 1/5", "vent-shrimp 1/1"] }], [{ floor: ["giant-tube-worm"], hand: ["boil-up", "spout", "let-go"], food: 2 }, (w) => { w.cast("boil-up").cast("spout"); expect(w.floor).toEqual(["giant-tube-worm 4/8"]); w.cast("let-go", { name: ["giant-tube-worm"] }); }, { dealt: 6 + 6 + 4 }]],
  "yeti-crab": [
    [{ floor: ["yeti-crab"], hand: ["boil-up"] }, (w) => w.cast("boil-up").act("yeti-crab"), { paid: 0 }],
    [{ floor: ["yeti-crab"], hand: ["spout"], food: 2 }, (w) => w.cast("spout").act("yeti-crab"), { paid: 1 - 2 }],
  ],
  "trench-amphipod": [
    [{ floor: ["trench-amphipod"], hand: ["nodule-field", "source-glow"] }, (w) => w.cast("nodule-field").cast("source-glow"), { floor: ["trench-amphipod 4/1"] }],
    [{ floor: ["trench-amphipod"], hand: ["carry-stones", "source-glow"], sources: ["source-heat", "source-drift"] }, (w) => w.cast("carry-stones", { name: ["source-heat", "source-drift"] }).cast("source-glow").cast("source-heat").cast("source-drift"), { floor: ["trench-amphipod 8/1"] }],
  ],
  spout: [
    [{ hand: ["spout"], deck: ["nip"] }, (w) => w.cast("spout"), { dealt: 3, hand: ["nip"] }],
    [{ hand: ["spout"], deck: ["nip"], food: 4 }, (w) => w.cast("spout"), { dealt: 6, food: 3, hand: ["nip"] }],
    [{ floor: ["opah"], hand: ["scraps", "spout"] }, (w) => w.cast("scraps").cast("spout").end([["opah", "s"]]), { dealt: 6 + 2 * 3 }],
  ],
  jet: [
    [{ floor: ["snapping-shrimp"], hand: ["hot-seep", "jet"], food: 2 }, (w) => w.cast("hot-seep").cast("jet", { at: "hunter" }).cast("jet", { at: "hunter" }), { dealt: 6 + 4 + 1 + 4 + 2, hand: ["jet"] }],
    [{ hand: ["boil-up", "jet"] }, (w) => w.cast("boil-up").cast("jet", { at: "hunter" }), { hand: ["jet"] }],
    [{ hand: ["spout", "jet"], food: 3 }, (w) => w.cast("spout").cast("jet", { at: "hunter" }), { hand: ["jet", "nip"] }],
  ],
  punch: [[{ floor: ["sea-cucumber"], hand: ["punch"], food: 4 }, (w) => w.cast("punch", { name: ["sea-cucumber"] }).end([["sea-cucumber", "s"]]), { dealt: 3 + 5, food: 0 }]],
  opah: [
    [{ floor: ["opah^1"], hand: ["boil-up"] }, (w) => w.cast("boil-up").end([["opah", "s"]]), { dealt: 6 + 3 * 4 }],
    [{ floor: ["opah"], hand: ["hot-seep"], food: 2 }, (w) => w.cast("hot-seep").end([["opah", "s"]]), { dealt: 6 + 2 * 3 }],
  ],
  "hot-plume": [
    [{ hand: ["hot-plume"], food: 12, kin: ["kin-thread-1"] }, (w) => w.cast("hot-plume"), { dealt: 36, kin: [] }],
    [{ hand: ["marine-snow", "hot-plume"] }, (w) => w.cast("marine-snow").end().end().cast("hot-plume"), { dealt: 9 }],
    [{ floor: ["wreckfish^2"], hand: ["cough-it-up", "hot-plume"] }, (w) => w.cast("cough-it-up", { name: ["wreckfish"] }).cast("hot-plume"), { dealt: 12 }],
  ],
  "scald-them": [[{ floor: ["opah"], hand: ["scald-them"], kin: ["kin-squid-1", "kin-light-1"] }, (w) => { w.cast("scald-them"); expect(w.dealt).toBe(2 + 6); w.end([["opah", "s"]]); }, { kin: [], dealt: 2 + 6 + 3 * 3 }]],
  "snapping-shrimp": [[{ floor: ["snapping-shrimp"], hand: ["nip", "scraps", "little-fry", "change-colour"] }, (w) => w.cast("nip", { at: "hunter" }).cast("scraps").cast("little-fry").cast("change-colour"), { dealt: 2 + 10 }]],
  manta: [
    [{ floor: ["manta", "wreckfish^1", "moray"], hand: ["pilotfish"] }, (w) => w.board("manta", "pilotfish").end([["moray", "s"], ["wreckfish", "s>h"], ["manta", "s"]]), { dealt: 3 + 5 + 3, hurt: 0 }],
    [{ floor: ["manta", "wreckfish", "rockfish"], hand: ["remora"], deck: ["nip", "scraps", "krill", "moray", "settle"] }, (w) => w.board("manta", "remora").end([["wreckfish", "s"], ["rockfish", "s"]]), { also: (w) => expect(w.hand.length).toBe(2 + 2) }],
  ],
  "loneliest-whale": [
    [{ floor: ["loneliest-whale"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["loneliest-whale"] }), { dealt: 11 }],
    [{ floor: ["loneliest-whale"], hand: ["pilotfish"] }, (w) => w.board("loneliest-whale", "pilotfish").end([["loneliest-whale", "s>h"]]), { dealt: 12, hurt: 0 }],
  ],
  "scaly-snail": [[{ floor: ["scaly-snail"], sources: ["source-heat", "source-heat", "source-heat"], hunt: "eater" }, (w) => w.end([["scaly-snail", "g>h"]]), { floor: ["scaly-snail 1/3"], hurt: 0 }]],
  "fire-urchin": [[{ floor: ["brittle-star"], hand: ["fire-urchin"] }, (w) => w.board("brittle-star", "fire-urchin").end([["brittle-star", "g>h"]]).end().end(), { dealt: 3, floor: ["brittle-star 1/6"] }]],
  "hoff-crab": [[{ floor: ["hoff-crab", "fry", "fry", "fry", "fry"], kin: ["kin-isopod-1"] }, (w) => w.end().end([["hoff-crab", "g>kin-isopod-1"], ["fry", "g>h"], ["fry", "g>h"], ["fry", "g>h"], ["fry", "g>h"]]), { kin: [] }], [{ floor: ["hoff-crab", "fry", "fry", "fry"], kin: ["kin-isopod-1"] }, (w) => w.end().end([["hoff-crab", "g>kin-isopod-1"], ["fry", "g>h"], ["fry", "g>h"], ["fry", "g>h"]]), { kin: ["kin-isopod-1 1/4"] }]],
  "deep-mantis-shrimp": [[{ floor: ["deep-mantis-shrimp"], hand: ["pilotfish", "remora"] }, (w) => w.board("deep-mantis-shrimp", "pilotfish", "remora").end([["deep-mantis-shrimp", "s>h"]]), { dealt: 3 * 5, hurt: 0, also: (w) => expect(w.hand.length).toBe(3 + 2) }]],
  "jelly-bloom": [[{ floor: ["blanket-octopus", "krill", "fry"], hand: ["jelly-bloom"] }, (w) => w.cast("jelly-bloom"), { also: (w) => expect(w.mark("hunter", "stung")).toBe(6) }]],
  "cloak-anemone": [[{ floor: ["wreckfish"], hand: ["cloak-anemone", "let-go"] }, (w) => w.board("wreckfish", "cloak-anemone").cast("let-go", { name: ["wreckfish"] }), { dealt: 4, floor: ["wreckfish 6/6"] }]],
  // ---- two colours
  "glass-shrimp": [[{ floor: ["sea-cucumber"], hand: ["glass-shrimp"], food: 4 }, (w) => w.cast("glass-shrimp").end().rise("glass-shrimp").cast("glass-shrimp"), { floor: ["sea-cucumber 4/6", "glass-shrimp 1/2"], food: 0 }]],
  "snipe-eel": [
    [{ floor: ["snipe-eel^3"] }, (w) => w.rise("snipe-eel"), { floor: ["fry 4/4"], hand: ["snipe-eel"] }],
    [{ floor: ["snipe-eel^3"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["snipe-eel"] }), { floor: ["fry 4/4"], dealt: 5 }],
  ],
  "sea-spider": [
    [{ floor: ["sea-spider", "eelpout"] }, (w) => w.act("sea-spider", { name: ["eelpout"] }), { dealt: 6, floor: ["sea-spider 4/5"] }],
    [{ floor: ["sea-spider", "giant-larvacean", "fry"] }, (w) => w.act("sea-spider", { name: ["giant-larvacean"] }).end().act("sea-spider", { name: ["fry"] }), { food: 3 + 2 + 1 }],
  ],
  "hot-light": [[{ floor: ["sea-lily"], hand: ["spawning-run", "hot-light"] }, (w) => w.cast("spawning-run").cast("hot-light"), { dealt: 6, food: 1 }]],
  nautilus: [[{ hand: ["nautilus", "undertow"], deck: ["nip", "scraps", "krill", "moray"] }, (w) => w.cast("nautilus").cast("undertow", { name: ["nautilus"] }).cast("nautilus"), { hand: ["krill", "nip", "scraps"] }]],
  "false-bottom": [
    [{ hand: ["false-bottom", "spawning-run"] }, (w) => w.cast("false-bottom").cast("spawning-run"), { dealt: 2 }],
    [{ hand: ["false-bottom", "salp"], food: 3 }, (w) => w.cast("false-bottom").cast("salp"), { dealt: 4 }],
    [{ floor: ["moray"], hand: ["false-bottom", "spawn-and-die"] }, (w) => w.cast("false-bottom").cast("spawn-and-die", { name: ["moray"] }), { dealt: 3 }],
  ],
  "octopus-squid": [[{ floor: ["octopus-squid"], hand: ["false-bottom"], kin: ["kin-squid-1"] }, (w) => w.cast("false-bottom").end([["octopus-squid", "g>kin-squid-1"]]).cast("octopus-squid"), { floor: ["octopus-squid 4/3"], dealt: 1, kin: [], hurt: 4 }]],
  salp: [
    [{ hand: ["salp"], food: 5 }, (w) => w.cast("salp"), { floor: Array(6).fill("salp 2/2").map((x, i) => (i === 5 ? "salp 1/1" : (x as string))), food: 0 }],
    [{ hand: ["salp", "comb-jelly"], food: 2 }, (w) => w.cast("salp").cast("comb-jelly"), { paid: 2 + 2 - 4 }],
  ],
  argonaut: [
    [{ floor: ["comb-jelly"], hand: ["argonaut"] }, (w) => w.cast("argonaut", { name: ["comb-jelly"] }), { paid: 3 - 2 }],
    [{ floor: ["sea-cucumber^4"], hand: ["argonaut"] }, (w) => w.cast("argonaut", { name: ["sea-cucumber"] }), { floor: ["argonaut 2/3", "sea-cucumber 4/6"] }],
  ],
  "king-crab": [
    [{ floor: ["king-crab", "wreckfish^4"], hand: ["let-go"] }, (w) => w.cast("let-go", { name: ["wreckfish"] }), { dealt: 16 }],
    [{ floor: ["king-crab", "fry"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["fry"] }), { dealt: 2 }],
  ],
  "sea-pigs": [[{ floor: ["sea-pigs", "wreckfish^2"], hand: ["sinking", "hot-plume"] }, (w) => w.cast("sinking", { name: ["wreckfish"] }).cast("hot-plume"), { dealt: 18 }]],
  "barrel-shrimp": [
    [{ floor: ["swimming-cucumber"], hand: ["barrel-shrimp"] }, (w) => w.cast("barrel-shrimp", { name: ["swimming-cucumber"] }).end().end(), { floor: ["barrel-shrimp 1/2", "fry 1/1", "fry 1/1"] }],
    [{ floor: ["fry", "humboldt-squid"], hand: ["barrel-shrimp"] }, (w) => w.cast("barrel-shrimp", { name: ["fry"] }).end().end([["humboldt-squid", "s"]]), { dealt: 4 }],
  ],
  "down-they-go": [[{ floor: ["fry", "vent-shrimp"], hand: ["down-they-go"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("down-they-go", { name: ["fry", "vent-shrimp"] }), { dealt: 6, hand: ["nip", "scraps"], food: 0 }]],
  "carve-the-marrow": [
    [{ floor: ["eelpout"], hand: ["carve-the-marrow"], food: 6 }, (w) => w.cast("carve-the-marrow", { name: ["eelpout"] }), { dealt: 18 }],
    [{ floor: ["wreckfish"], hand: ["carve-the-marrow"] }, (w) => w.cast("carve-the-marrow", { name: ["wreckfish"] }), { food: 2 + 2 + 3 }],
  ],
  "immortal-jelly": [[{ floor: ["sea-spider", "immortal-jelly", "king-crab", "grenadier"] }, (w) => w.act("sea-spider", { name: ["immortal-jelly"] }), { dealt: 2, floor: ["sea-spider 4/5", "king-crab 1/3", "grenadier 3/2", "immortal-jelly 2/2"] }]],
  "the-bones-rise": [[{ hand: ["feel-around", "coelacanth", "the-bones-rise"] }, (w) => w.cast("feel-around", { name: ["coelacanth"] }).cast("the-bones-rise", { name: ["coelacanth"] }), { floor: ["coelacanth 7/6"], paid: 1 + 4 }]],
  "scale-worm": [[{ floor: ["scale-worm", "giant-tube-worm"], food: 1 }, (w) => w.end().end().end(), { dealt: 9, floor: ["scale-worm 1/3", "giant-tube-worm 3/7"], food: 4 }]],
  "mauve-stinger": [[{ floor: ["mauve-stinger", "boxer-crab"] }, (w) => w.end([["mauve-stinger", "g>h"]]).end([["boxer-crab", "s"]]), { dealt: 1 + 4 }]],
  numb: [[{ hand: ["numb"], stung: 2 }, (w) => w.cast("numb", { at: "hunter" }).end(), { hurt: 0 }]],
  "blanket-octopus": [[{ floor: ["blanket-octopus", "krill", "fry", "fry"], hand: ["jelly-bloom"] }, (w) => w.cast("jelly-bloom"), { also: (w) => expect(w.mark("hunter", "stung")).toBe(7) }]],
  "sea-nettle": [[{ floor: ["sea-nettle", "fry", "fry", "fry", "fry", "krill"] }, (w) => w.end([["fry", "s"], ["fry", "s"], ["fry", "s"], ["fry", "s"], ["krill", "s"]]), { dealt: 4 + (1 + 4) + 5 }], [{ floor: ["sea-nettle", "frilled-shark"] }, (w) => w.end([["frilled-shark", "s"]]), { dealt: 3 + 3 }]],
  "boxer-crab": [[{ floor: ["boxer-crab", "fry", "fry", "fry", "krill"], hand: ["trailing-threads"] }, (w) => w.cast("trailing-threads", { at: "hunter" }).end([["boxer-crab", "s"]]), { dealt: 1 + 10 }]],
  mirrorbelly: [[{ floor: ["mirrorbelly"], hand: ["cloak-anemone"] }, (w) => w.board("mirrorbelly", "cloak-anemone").end().end([["mirrorbelly", "g>h"]]), { dealt: 8, floor: ["mirrorbelly 3/6"] }]],
  leatherback: [[{ hand: ["leatherback"], stung: 8 }, (w) => w.cast("leatherback"), { dealt: 36 }]],
  // ---- no colour
  "feel-around": [[{ floor: ["grouper", "bone-worm"], hand: ["feel-around", "wreckfish"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("feel-around", { name: ["wreckfish"] }), { floor: ["grouper 3/3", "bone-worm 1/2"], hand: ["nip", "scraps"], spent: ["feel-around", "wreckfish"] }]],
  "jet-away": [
    [{ floor: ["wreckfish"], hand: ["jet-away"] }, (w) => w.cast("jet-away", { name: ["wreckfish"] }).cast("wreckfish").end(), { food: 2, hurt: 0 }],
    [{ floor: ["moray", "grouper"], hand: ["jet-away"] }, (w) => w.cast("jet-away", { name: ["moray"] }).cast("moray"), { dealt: 3 }],
  ],
  "bloody-belly": [
    [{ hand: ["bloody-belly", "the-bones-rise", "undertow"], spent: ["coelacanth"] }, (w) => w.cast("bloody-belly").cast("undertow", { name: ["bloody-belly"] }), { floor: ["coelacanth 7/6"], paid: 2 }],
    [{ floor: ["sea-spider"], hand: ["wreckfish", "bloody-belly", "follow-the-light"] }, (w) => w.cast("wreckfish").cast("bloody-belly").act("sea-spider", { name: ["bloody-belly"] }), { food: 2 + 3 + 2 }],
  ],
  "change-colour": [[{ floor: ["snapping-shrimp", "turncoat-octopus"], hand: ["change-colour", "light-up"] }, (w) => { w.cast("change-colour"); expect([w.dealt, w.floor[1]]).toEqual([1, "turncoat-octopus 2/3"]); w.cast("light-up"); }, { floor: ["snapping-shrimp 3/2", "turncoat-octopus 6/3"], paid: 2 - 1 }]],
  grab: [
    [{ floor: ["wreckfish"], hand: ["grab"], kin: ["kin-hagfish-1"] }, (w) => w.cast("grab", { at: "kin-hagfish-1" }), { kin: [], also: (w) => expect(w.follower("wreckfish").damage).toBe(0) }],
    [{ floor: ["handsaw-fish"], hand: ["grab"], kin: ["kin-squid-1"] }, (w) => w.cast("grab", { at: "kin-squid-1" }), { kin: [], hand: ["kin-squid-1"] }],
  ],
  coffinfish: [[{ floor: ["coffinfish"], hand: ["coelacanth"], sources: ["source-drift", "source-drift", "source-glow"] }, (w) => { w.s.mana = { glow: 0, drift: 1, heat: 0, any: 2 }; w.take({ t: "endTurn", payload: "" }); w.cast("coelacanth"); }, { floor: ["coffinfish 1/4", "coelacanth 7/6"] }]],
  cuttlefish: [
    [{ floor: ["vampire-squid"], hand: ["cuttlefish"], fight: { inks: 2 } }, (w) => w.ink("cuttlefish:h"), { dealt: 6, hand: [], spent: ["cuttlefish"] }],
    [{ hand: ["cuttlefish", "black-water+"], fight: { inks: 2 } }, (w) => { w.ink("cuttlefish:g"); expect(w.s.ledger.fight.inkcards).toBe(3); w.cast("black-water+"); }, { dealt: 9 }],
  ],
  "carry-stones": [
    [{ hand: ["carry-stones"], sources: ["reef-edge", "drop-off"] }, (w) => w.cast("carry-stones", { name: ["reef-edge", "drop-off"] }).cast("reef-edge").cast("drop-off"), { floor: ["fry 1/1"], food: 2 }],
    [{ floor: ["trench-amphipod"], hand: ["carry-stones"], sources: ["hot-seep", "source-glow"], food: 2 }, (w) => w.cast("carry-stones", { name: ["hot-seep", "source-glow"] }).cast("hot-seep").cast("source-glow"), { dealt: 6, floor: ["trench-amphipod 4/1"] }],
  ],
  "turncoat-octopus": [[{ floor: ["turncoat-octopus"], hand: ["change-colour", "nip", "scraps"] }, (w) => w.cast("change-colour").cast("nip", { at: "hunter" }).cast("scraps").end([["turncoat-octopus", "s"]]), { dealt: 2 + 8 }]],
  "says-who": [
    [{ hunt: "a2-oarfish", floor: ["coelacanth"], hand: ["says-who", "cannonball"], deck: DEEP }, (w) => w.cast("says-who").cast("cannonball", { name: ["coelacanth"] }), { dealt: 7 }],
    [{ hunt: "a2-oarfish", floor: ["coelacanth"], hand: ["cannonball"], deck: DEEP }, (w) => w.cast("cannonball", { name: ["coelacanth"] }), { dealt: 4 }],
    [{ floor: ["snapping-shrimp", "grouper"], hand: ["says-who"], deck: DEEP }, (w) => w.cast("says-who"), { dealt: 1, floor: ["snapping-shrimp 1/2", "grouper 3/3"], also: (w) => expect(w.hand).toHaveLength(1) }],
  ],
  "no-vacancy": [
    // The turn itself has drawn two.
    [{ floor: ["strawberry-squid"], hand: ["no-vacancy"], deck: DEEP }, (w) => w.cast("no-vacancy", { name: ["place 3", "place 4", "place 5", "place 6"] }).end([["strawberry-squid", "s"]]), { dealt: 2 + 4 }],
    [{ hand: ["nine-brains", "no-vacancy"], deck: DEEP }, (w) => w.cast("nine-brains").cast("no-vacancy", { name: ["place 3", "place 4", "place 5", "place 6"] }), { dealt: 1 + 4 }],
    [{ floor: ["strawberry-squid"], hand: ["no-vacancy", "pilotfish"], deck: DEEP }, (w) => w.cast("no-vacancy", { name: ["place 2", "place 3", "place 4", "place 5", "place 6"] }).board("strawberry-squid", "pilotfish"), { floor: ["strawberry-squid 2/4"], also: (w) => expect(w.follower("strawberry-squid").guests).toHaveLength(1) }],
  ],
  "same-again": [
    [{ hand: ["same-again", "black-water"], fight: { inks: 2 } }, (w) => w.cast("same-again").cast("black-water"), { dealt: 2 * 6 }],
    [{ hand: ["same-again", "scraps"] }, (w) => w.cast("same-again").cast("scraps"), { food: 4 }],
  ],
  "black-water": [
    [{ hand: ["black-water"], fight: { inks: 3 } }, (w) => w.cast("black-water"), { dealt: 9, paid: 2 }],
    [{ hand: ["same-again", "black-water"], fight: { inks: 3 } }, (w) => w.cast("same-again").cast("black-water"), { dealt: 18 }],
  ],
  "vampire-squid": [
    [{ floor: ["vampire-squid"], hand: ["let-go"], kin: ["kin-isopod-1"] }, (w) => w.ink("let-go"), { kin: [], dealt: 2 }],
    [{ floor: ["vampire-squid"], hand: ["false-bottom", "settle"] }, (w) => w.cast("false-bottom").ink("settle"), { dealt: 2, floor: ["vampire-squid 4/6", "ghost 0/3", "ghost 0/3"] }],
  ],
  "nine-brains": [
    [{ hand: ["nine-brains", "feel-around", "moray", "moray"] }, (w) => w.cast("nine-brains").cast("feel-around", { name: ["moray", "moray"] }), { dealt: 1 + 3 }],
    [{ hand: ["nine-brains"], deck: ["nip", "scraps", "krill"], keepsakes: ["ambergris"] }, (w) => w.cast("nine-brains"), { dealt: 3, hand: ["krill", "nip", "scraps"] }],
  ],
  "leave-it-to-wait": [
    [{ hand: ["leave-it-to-wait", "wreckfish"] }, (w) => { w.cast("leave-it-to-wait", { name: ["wreckfish"] }); expect(w.paid).toBe(1); w.end().end(); }, { floor: ["wreckfish 4/4"], paid: 0 }],
    [{ hand: ["leave-it-to-wait", "the-bones-rise"], spent: ["coelacanth"] }, (w) => w.cast("leave-it-to-wait", { name: ["the-bones-rise"] }).end().end(), { floor: ["coelacanth 7/6"], paid: 0 }],
  ],
  "shape-in-the-ink": [[{ floor: ["wreckfish"], hand: ["shape-in-the-ink", "nip"] }, (w) => { w.cast("shape-in-the-ink").ink("nip:g"); expect(w.food).toBe(2); w.end().end([["wreckfish", "s"], ["wreckfish", "s"]]); }, { dealt: 4 + 4 }]],
  megamouth: [[{ floor: ["fry", "fry", "fry", "fry", "fry"], hand: ["megamouth"] }, (w) => w.cast("megamouth"), { floor: ["fry 2/2", "fry 2/2", "fry 2/2", "fry 2/2", "fry 2/2", "megamouth 4/5"] }]],
  "sixgill-shark": [[{ hand: ["sixgill-shark", "glass-shrimp"], food: 4, kin: ["kin-isopod-1"] }, (w) => { w.cast("sixgill-shark", { young: true }).cast("glass-shrimp"); expect(w.paid).toBe(1 + 2); w.end().end([["sixgill-shark", "e"]]); }, { kin: [], also: (w) => expect(w.floor).toContain("sixgill-shark 5/5") }]],
  // ---- the rares
  siphonophore: [[{ floor: ["siphonophore", "krill", "lanternfish", "whiptail-gulper"] }, () => 0, { also: (w) => expect(w.floor[0]).toBe("siphonophore 8/9") }]],
  hatching: [[{ floor: ["frilled-shark", "fry", "fry", "fry"], hand: ["hatching"] }, (w) => w.cast("hatching").end(Array(4).fill(["frilled-shark", "s"]) as [string, string][]), { dealt: 12 }]],
  "trade-teeth": [
    [{ floor: ["frilled-shark"], hand: ["trade-teeth"] }, (w) => w.end().cast("trade-teeth", { name: ["frilled-shark"] }).end([["frilled-shark", "s"]]), { dealt: 8 * 3 }],
    [{ hand: ["little-fry", "trade-teeth", "punch"] }, (w) => w.cast("little-fry").cast("trade-teeth", { name: ["fry"] }).cast("punch", { name: ["fry"] }), { dealt: 4 + 1 }],
  ],
  "the-shoal-turns": [[{ floor: Array(5).fill("krill") as string[], hand: ["the-shoal-turns"] }, (w) => { w.cast("the-shoal-turns"); expect(w.dealt).toBe(25); w.end(Array(5).fill(["krill", "s"]) as [string, string][]); }, { dealt: 50 }]],
  "the-bloom": [
    [{ floor: ["herring-ball"], hand: ["false-bottom", "the-bloom"] }, (w) => w.cast("false-bottom").cast("the-bloom"), { dealt: 6 + 1, also: (w) => expect(w.floor[0]).toBe("herring-ball 7/10") }],
    [{ hand: ["the-bloom"], keepsakes: ["message-in-a-bottle"] }, (w) => w.cast("the-bloom"), { paid: 0, dealt: 6, floor: Array(6).fill("fry 1/1") as string[] }],
  ],
  "black-swallower": [[{ floor: ["wreckfish^2"], hand: ["black-swallower"], kin: ["kin-isopod-1"] }, (w) => w.cast("black-swallower", { at: "kin-isopod-1" }).end([["wreckfish", "g>h"]]), { kin: [], floor: ["wreckfish 6/6", "black-swallower 3/4"], hurt: 0 }]],
  "what-falls": [[{ floor: ["pelican-eel", "rockfish", "krill"], hand: ["what-falls"], food: 5 }, (w) => w.cast("what-falls"), { floor: ["pelican-eel 11/14", "rockfish 12/12", "krill 11/11"] }]],
  "ocean-sunfish": [[{ hand: ["ocean-sunfish", "scraps"] }, (w) => { w.cast("ocean-sunfish", { young: true }).cast("scraps"); expect(w.paid).toBe(1 + 1); w.end().end([["ocean-sunfish", "e"]]); }, { floor: ["ocean-sunfish 8/8"] }]],
  "giant-oarfish": [[{ floor: ["giant-oarfish"], hand: ["let-go", "let-go", "let-go"] }, (w) => w.cast("let-go", { name: ["giant-oarfish"] }).cast("let-go", { name: ["giant-oarfish"] }).cast("let-go", { name: ["giant-oarfish"] }), { dealt: 18, floor: [] }]],
  "greenland-shark": [[{ hand: ["greenland-shark"], floor: ["rockfish"], health: 2 }, (w) => { w.cast("greenland-shark"); const card = w.follower("greenland-shark").card!; w.end([["rockfish", "s"]]); expect(fallRunOf(w.state.run).grown).toEqual({ [card]: 2 }); }, {}]],
  "whale-fall": [[{ hand: ["wreckfish", "eelpout", "down-they-go", "whale-fall"], food: 9 }, (w) => { w.cast("wreckfish").cast("eelpout").cast("down-they-go", { name: ["wreckfish", "eelpout"] }); const [dealt, food] = [w.dealt, w.food]; w.cast("whale-fall"); expect([w.dealt - dealt, w.food - food]).toEqual([6, 2 - 2]); }, {}]],
  "old-seep-worm": [[{ hand: ["old-seep-worm"] }, (w) => { w.cast("old-seep-worm").end().act("old-seep-worm"); expect(w.paid).toBe(-2); w.end().act("old-seep-worm"); expect(w.paid).toBe(-4); w.end().act("old-seep-worm"); }, { paid: -6 }]],
  "pearl-octopus": [
    [{ floor: ["pearl-octopus", "ventworm"], hand: ["spout"], food: 3 }, (w) => { w.cast("spout"); expect(w.dealt).toBe(6 + 6); }, {}],
    [{ floor: ["pearl-octopus", "bone-worm"], hand: ["spout"], spent: ["wreckfish"], food: 3 }, (w) => w.cast("spout"), { floor: ["pearl-octopus 1/4", "bone-worm 5/6"] }],
    [{ floor: ["pearl-octopus"], hand: ["marine-snow", "spout"], food: 2 }, (w) => w.cast("marine-snow").cast("spout"), { food: 2 }],
  ],
  "black-smoker": [
    [{ hand: ["black-smoker", "hot-plume"], food: 8 }, (w) => w.cast("black-smoker").cast("hot-plume"), { dealt: 52 }],
    [{ hand: ["hot-plume"], food: 8 }, (w) => w.cast("hot-plume"), { dealt: 24 }],
  ],
  "elephant-seal": [[{ hand: ["elephant-seal", "what-falls"], food: 5 }, (w) => { w.cast("elephant-seal").cast("what-falls").act("elephant-seal"); expect(w.paid).toBe(4 + 4 - 5); w.end().act("elephant-seal"); }, { paid: -5 }]],
  stargazer: [
    [{ floor: ["stargazer", "sea-cucumber^5"] }, (w) => w.end(), { dealt: 3 + 5, hurt: 4 }],
    [{ floor: ["stargazer", "fry"], hand: ["trade-teeth+"], hunt: "twice" }, (w) => { w.end(); expect([w.hurt, w.dealt]).toEqual([4, 4]); w.cast("trade-teeth+", { name: ["fry"] }).end(); }, { hurt: 4 + 1 + 1, dealt: 4 + 7 + 7 }],
  ],
  quake: [[{ hand: ["quake"], sources: Array(6).fill("source-heat") as string[] }, (w) => w.cast("quake", { name: Array(6).fill("source-heat") as string[] }), { dealt: 18, sources: 0 }]],
  "night-rise": [[{ hand: ["night-rise", "wreckfish"] }, (w) => { w.cast("night-rise").cast("wreckfish"); expect(w.food).toBe(2); w.rise("wreckfish").cast("wreckfish"); }, { food: 4, paid: 4 + 4 + 3 }]],
  upwelling: [[{ hand: ["ocean-sunfish", "giant-oarfish", "upwelling"] }, (w) => { w.cast("ocean-sunfish", { young: true }).cast("giant-oarfish", { young: true }); expect(w.paid).toBe(2); w.cast("upwelling", { name: ["ocean-sunfish", "giant-oarfish"] }); }, { paid: 2 + 4 - 12, hand: ["giant-oarfish", "ocean-sunfish"] }]],
  "beaked-whale": [[{ floor: ["wreckfish^1", "eelpout", "giant-larvacean"], hand: ["beaked-whale"] }, (w) => w.cast("beaked-whale"), { food: 2 + 3 - 2, dealt: 6, also: (w) => expect(w.floor).toContain("wreckfish 5/5") }]],
  "firefly-squid": [
    [{ hand: ["feel-around", "lanternfish", "sea-cucumber", "firefly-squid"] }, (w) => w.cast("feel-around", { name: ["lanternfish", "sea-cucumber"] }).cast("firefly-squid"), { also: (w) => expect([...w.floor].sort()).toEqual(["firefly-squid 2/2", "lanternfish 1/1", "sea-cucumber 0/2"]) }],
    [{ floor: ["king-crab"], hand: ["firefly-squid"], spent: ["lanternfish", "sea-cucumber"] }, (w) => w.cast("firefly-squid").end(), { dealt: 2 + 2 }],
  ],
  "the-feast": [[{ floor: ["rockfish", "krill"], hand: ["the-feast", "spawning-run", "down-they-go"] }, (w) => w.cast("the-feast").cast("spawning-run").cast("down-they-go", { name: ["fry", "fry"] }), { floor: ["rockfish 4/4", "krill 3/3"] }]],
  "lions-mane": [[{ floor: ["lions-mane", "krill", "fry"], hand: ["trailing-threads"] }, (w) => { w.cast("trailing-threads", { at: "hunter" }).end().end(); expect(w.dealt).toBe(3 + 4); w.end(); }, { dealt: 3 + 4 + 5 }]],
  "giant-squid": [[{ hand: ["source-glow", "giant-squid"], kin: ["kin-squid-1", "kin-hagfish-1"] }, (w) => w.ink("source-glow").cast("giant-squid"), { kin: [], floor: ["giant-squid 7/7", "kin-squid-1 2/2", "kin-hagfish-1 2/2"] }]],
  "eight-arms": [
    [{ hand: ["eight-arms", "scraps"] }, (w) => w.cast("eight-arms").end().cast("scraps"), { food: 4 }],
    [{ hand: ["eight-arms", "black-water"], fight: { inks: 2 } }, (w) => w.cast("eight-arms").end().cast("black-water"), { dealt: 6 * 2 }],
  ],
  "one-body": [[{ floor: ["frilled-shark", "wreckfish"], hand: ["one-body"] }, (w) => w.cast("one-body", { name: ["frilled-shark", "wreckfish"] }).end([["frilled-shark", "s"]]), { dealt: 3 * (1 + 4) }]],
  "mimic-octopus": [[{ floor: ["sea-cucumber^8"], hand: ["mimic-octopus"] }, (w) => w.cast("mimic-octopus", { name: ["sea-cucumber"] }), { floor: ["sea-cucumber 8/10", "sea-cucumber 8/10"], paid: 4 }]],
  "everything-she-knows": [[{ floor: ["rockfish"], hand: ["everything-she-knows"], spent: ["change-colour", "little-fry", "light-up"] }, (w) => w.cast("everything-she-knows").cast("change-colour").cast("little-fry").cast("light-up"), { floor: ["rockfish 6/2", "fry 5/1"], paid: 4 - 1 + 1 + 2 }]],
  "it-grows-back": [
    [{ hand: ["it-grows-back", "cloak-anemone"] }, (w) => w.cast("it-grows-back").board("arm", "cloak-anemone").end().end(), { floor: ["arm 8/8"], hurt: 10 + 4 + 8 }],
    [{ hand: ["it-grows-back", "shape-in-the-ink", "nip"] }, (w) => w.cast("it-grows-back").cast("shape-in-the-ink").ink("nip:g").end().end([["arm", "s"], ["arm", "s"]]), { dealt: 12 }],
  ],
  "open-arms": [[{ hand: ["open-arms"], kin: ["kin-squid-1", "kin-squid-1", "kin-squid-1"] }, (w) => w.cast("open-arms", { at: "kin-squid-1" }).end([["kin-squid-1", "g>h"]]), { kin: [], hurt: 1 }]],
  "sperm-whale": [[{ hand: ["sperm-whale", "what-falls"], food: 6 }, (w) => { w.cast("sperm-whale", { young: true }); expect(w.paid).toBe(1); w.cast("what-falls"); }, { dealt: 9, floor: ["sperm-whale 9/9"] }]],
  // ---- sources
  "reef-edge": [
    [{ hand: ["reef-edge", "krill"] }, (w) => w.cast("reef-edge").cast("krill"), { floor: ["fry 1/1", "krill 1/1", "fry 1/1"] }],
    [{ hand: ["reef-edge", "spawning-run"] }, (w) => w.cast("reef-edge").cast("spawning-run"), { paid: 1 }],
  ],
  "dim-water": [[{ hand: ["eelpout", "dim-water"], food: 4 }, (w) => w.cast("eelpout").cast("dim-water", { name: ["eelpout"] }).cast("eelpout"), { dealt: 12 }]],
  "warm-silt": [[{ floor: ["swimming-cucumber"], hand: ["warm-silt"] }, (w) => w.cast("warm-silt", { name: ["swimming-cucumber"] }).end(), { floor: [], hand: ["nip", "scraps", "swimming-cucumber"] }]],
  "nodule-field": [[{ hand: ["nodule-field", "reef-edge"] }, (w) => w.cast("nodule-field").cast("reef-edge"), { sources: 2, floor: ["fry 1/1"] }]],
  "king-tide": [
    [{ hand: ["king-tide", "coelacanth"], sources: ["source-glow"], first: "set" }, (w) => { w.s.mana = { glow: 1, drift: 0, heat: 0, any: 0 }; w.cast("king-tide").cast("coelacanth"); }, { floor: ["coelacanth 7/6"] }],
    [{ floor: ["coffinfish"], hand: ["king-tide"] }, (w) => { w.cast("king-tide").take({ t: "endTurn", payload: "" }); }, { also: (w) => expect(w.s.mana.any).toBe(3) }],
  ],
  "octopus-garden": [
    [{ hand: ["wreckfish", "octopus-garden"] }, (w) => w.cast("wreckfish").cast("octopus-garden"), { food: 4 }],
    [{ hand: ["eelpout", "octopus-garden"], food: 4 }, (w) => w.cast("eelpout").cast("octopus-garden"), { dealt: 12 }],
  ],
  "drop-off": [
    [{ floor: ["tripod-fish"], hand: ["drop-off"] }, (w) => w.cast("drop-off"), { floor: ["tripod-fish 2/4"], food: 1 }],
    [{ floor: ["ventworm"], hand: ["drop-off"] }, (w) => w.cast("drop-off").end(), { dealt: 6 }],
  ],
  "hot-seep": [
    [{ hand: ["drop-off", "hot-seep", "jet"] }, (w) => w.cast("drop-off").end().cast("hot-seep").cast("jet", { at: "hunter" }), { dealt: 6 + 4, also: (w) => expect(w.hand).toContain("jet") }],
    [{ floor: ["opah"], hand: ["hot-seep"], food: 2 }, (w) => w.cast("hot-seep").end([["opah", "s"]]), { dealt: 6 + 2 * 3 }],
  ],
  "warm-shallows": [[{ floor: ["boxer-crab"], hand: ["warm-shallows"] }, (w) => w.cast("warm-shallows", { at: "hunter" }).end([["boxer-crab", "s"]]), { dealt: 1 + 4 }]],
  "mussel-bed": [[{ hand: ["mussel-bed"], first: "set" }, (w) => w.cast("mussel-bed").end().end([["mussel-bed", "g>h"]]), { hurt: 0 }]],
  "whale-ribs": [[{ floor: ["fry", "krill", "fry"], hand: ["whale-ribs", "down-they-go"] }, (w) => w.cast("whale-ribs").cast("down-they-go", { name: ["fry", "krill", "fry"] }), { paid: 2 - 4 }]],
};

const WHOLE = packWith();
const PLAIN_SOURCES = ["source-glow", "source-drift", "source-heat"];

describe("what each card is good with", () => {
  it("is said and played for every card in the game but the plain sources", () => {
    const inGame = Object.keys(DECK_CARDS).filter((k) => !PLAIN_SOURCES.includes(k)).sort();
    expect(inGame.filter((k) => GOOD_WITH[k] === undefined)).toEqual([]);
    expect(Object.keys(PLAYS).sort()).toEqual(Object.keys(GOOD_WITH).sort());
  });

  it("names no card that is not in the game yet, or that comes a step after its own", () => {
    const all = Object.entries(NAMED_CARDS);
    const missed = Object.entries(GOOD_WITH).flatMap(([k, text]) => {
      const last = Math.max(...STEPS_IN, NAMED_CARDS[k]!.step ?? 0);
      // One of step 1 has left.
      const [there, away] = [true, false].map((is) => all.filter(([, c]) => (c.step !== 1 && (c.step ?? 0) <= last) === is).map(([, c]) => c.name));
      // A name that is there may hold one that is not, so those are taken out first.
      const rest = there!.reduce((t, name) => t.replaceAll(name, ""), text);
      return away!.filter((name) => new RegExp(`\\b${name}\\b`).test(rest)).map((name) => `${k}: ${name}`);
    });
    expect(missed).toEqual([]);
  });

  it("and each keepsake's are cards on offer, none twice", () => {
    expect(Object.keys(KEEPSAKE_WITH).filter((k) => NAMED_KEEPSAKES[k] === undefined)).toEqual([]);
    expect(Object.entries(KEEPSAKE_WITH).filter(([, cards]) => cards.length === 0 || cards.length > 4 || new Set(cards).size < cards.length || cards.some((c) => DECK_CARDS[c] === undefined)).map(([k]) => k)).toEqual([]);
  });

  for (const [key, rows] of Object.entries(PLAYS))
    it(NAMED_CARDS[key]!.name, () => {
      for (const row of rows) {
        const { is, said } = played(row, WHOLE);
        expect(is).toEqual(said);
      }
    });
});
