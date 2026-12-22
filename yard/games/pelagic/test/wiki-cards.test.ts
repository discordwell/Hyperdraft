// What a card's page says it is good with is played: for each card a floor, what is done on it, and what comes of it
// (helpers/water.ts), with the cards its line names. A line and its proof are changed together.

import { describe, expect, it } from "vitest";
import { DECK_CARDS } from "../content/index.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { GOOD_WITH } from "../wiki/cards.ts";
import type { Row } from "./helpers/water.ts";
import { played } from "./helpers/water.ts";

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
    [{ hand: ["wreckfish", "scraps", "settle"] }, (w) => w.cast("wreckfish", { young: true }).cast("scraps").cast("settle").end().end([["wreckfish", "e"]]).end([["wreckfish", "e"]]), { floor: ["wreckfish 5/5"] }],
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
  lanternfish: [[{ hand: ["false-bottom", "lanternfish", "comb-jelly"] }, (w) => w.cast("false-bottom").cast("lanternfish").end([["lanternfish", "r"]]).cast("lanternfish"), { dealt: 2, floor: ["lanternfish 2/2"] }]],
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
    [{ hand: ["bomber-worm", "dim-water"] }, (w) => w.cast("bomber-worm", { at: "hunter" }).cast("dim-water").end([["bomber-worm", "r"]]), { floor: [], hand: ["bomber-worm", "nip", "scraps"] }],
  ],
  "spawning-run": [[{ hand: ["reef-edge", "krill", "spawning-run"] }, (w) => w.cast("reef-edge").cast("krill").cast("spawning-run"), { paid: 1 }]],
  "lantern-shark": [[{ floor: ["lantern-shark", "fry", "fry"] }, (w) => w.end([["lantern-shark", "s"], ["fry", "s"], ["fry", "s"]]), { dealt: 2 + 3 + 3 }]],
  "herring-ball": [
    [{ floor: ["sea-spider"], hand: ["herring-ball"] }, (w) => w.cast("herring-ball").act("sea-spider", { name: ["fry"] }), { floor: ["sea-spider 3/4", "herring-ball 1/4", "fry 1/1"] }],
    [{ floor: ["humboldt-squid"], hand: ["herring-ball"] }, (w) => w.cast("herring-ball").end([["humboldt-squid", "s"]]), { floor: ["humboldt-squid 4/4", "herring-ball 1/4", "fry 1/1"], dealt: 4 }],
  ],
  pyrosome: [
    [{ floor: ["pyrosome"], hand: ["wreckfish"] }, (w) => w.cast("wreckfish"), { food: 4 }],
    [{ floor: ["pyrosome"], hand: ["kitefin-shark"], fight: { mysunk: 2 } }, (w) => w.cast("kitefin-shark"), { dealt: 4 }],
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
  "spawn-and-die": [[{ floor: ["sea-cucumber^6"], hand: ["false-bottom", "spawn-and-die"] }, (w) => w.cast("false-bottom").cast("spawn-and-die", { name: ["sea-cucumber"] }), { floor: Array(6).fill("fry 1/1") as string[], dealt: 6 }]],
  "follow-the-light": [
    [{ hand: ["wreckfish", "follow-the-light"] }, (w) => w.cast("wreckfish").cast("follow-the-light"), { food: 4 }],
    [{ hand: ["kitefin-shark", "follow-the-light"], fight: { mysunk: 3 } }, (w) => w.cast("kitefin-shark").cast("follow-the-light"), { dealt: 6 }],
    [{ hand: ["reef-edge", "krill", "follow-the-light"] }, (w) => w.cast("reef-edge").cast("krill").cast("follow-the-light"), { floor: ["fry 1/1", "krill 1/1", "fry 1/1", "fry 1/1"] }],
  ],
  // ---- Drift
  "sea-cucumber": [
    [{ floor: ["sea-cucumber^4"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["sea-cucumber"] }).cast("sea-cucumber"), { floor: ["sea-cucumber 4/6"] }],
    [{ floor: ["sea-cucumber^4"], hand: ["cannonball", "old-bones"] }, (w) => w.cast("cannonball", { name: ["sea-cucumber"] }).cast("old-bones", { name: ["sea-cucumber"] }).cast("sea-cucumber"), { dealt: 4, floor: ["sea-cucumber 4/6"] }],
  ],
  "giant-larvacean": [
    [{ floor: ["ventworm", "giant-larvacean"], hand: ["undertow"] }, (w) => w.cast("undertow", { name: ["giant-larvacean"] }).cast("giant-larvacean").end(), { dealt: 9 }],
    [{ floor: ["ventworm", "giant-larvacean"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["giant-larvacean"] }).end(), { dealt: 3 * (3 + 2) }],
  ],
  grenadier: [
    [{ floor: ["grenadier", "fry", "wreckfish"], hand: ["down-they-go"] }, (w) => w.cast("down-they-go", { name: ["fry", "wreckfish"] }), { floor: ["grenadier 4/3"] }],
    [{ floor: ["grenadier", "sea-spider", "fry"] }, (w) => w.act("sea-spider", { name: ["fry"] }), { floor: ["grenadier 3/2", "sea-spider 3/4"] }],
  ],
  "swimming-cucumber": [
    [{ floor: ["sea-spider", "swimming-cucumber"] }, (w) => w.act("sea-spider", { name: ["swimming-cucumber"] }).end(), { hand: ["nip", "swimming-cucumber"] }],
    [{ floor: ["swimming-cucumber"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["swimming-cucumber"] }).end(), { dealt: 2, hand: ["nip", "swimming-cucumber"] }],
    [{ floor: ["swimming-cucumber"], hand: ["barrel-shrimp"] }, (w) => w.cast("barrel-shrimp", { name: ["swimming-cucumber"] }).end(), { hand: ["nip", "swimming-cucumber"] }],
  ],
  "feather-star": [
    [{ hand: ["feather-star", "the-bones-rise"], deck: ["nip", "coelacanth", "scraps"] }, (w) => w.cast("feather-star").pick("nip").cast("the-bones-rise", { name: ["coelacanth"] }), { floor: ["feather-star 1/3", "coelacanth 7/6"] }],
    [{ floor: ["bone-worm"], hand: ["feather-star"], deck: ["nip", "wreckfish", "scraps"] }, (w) => w.cast("feather-star").pick("nip").end(), { floor: ["bone-worm 5/6", "feather-star 1/3"] }],
  ],
  undertow: [[{ hand: ["kitefin-shark", "undertow"], fight: { mysunk: 2 } }, (w) => w.cast("kitefin-shark").cast("undertow", { name: ["kitefin-shark"] }).cast("kitefin-shark"), { dealt: 4, paid: 5 }]],
  settle: [
    [{ floor: ["fry"], hand: ["cannonball", "settle"], deck: ["scraps"] }, (w) => w.cast("cannonball", { name: ["fry"] }).cast("settle"), { hand: ["scraps"] }],
    [{ floor: ["ventworm"], hand: ["settle"] }, (w) => w.cast("settle").end(), { dealt: 9 }],
  ],
  sinking: [
    [{ floor: ["sea-cucumber^6"], hand: ["sinking"], deck: ["nip", "scraps", "krill", "moray"] }, (w) => w.cast("sinking", { name: ["sea-cucumber"] }), { hand: ["krill", "nip", "scraps"] }],
    [{ floor: ["immortal-jelly"], hand: ["sinking"], deck: ["nip", "scraps"] }, (w) => w.cast("sinking", { name: ["immortal-jelly"] }), { floor: ["immortal-jelly 2/2"], hand: ["nip"] }],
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
  "handsaw-fish": [[{ floor: ["handsaw-fish"], kin: ["kin-squid-1"], hand: ["false-bottom"] }, (w) => w.cast("false-bottom").end([["handsaw-fish", "g>kin-squid-1"]]).cast("kin-squid-1"), { kin: [], floor: ["handsaw-fish 4/3", "kin-squid-1 2/2"], paid: 0, dealt: 1 }]],
  // ---- Heat
  "vent-shrimp": [
    [{ floor: ["vent-shrimp"], hand: ["cannonball", "boil-up"] }, (w) => w.cast("cannonball", { name: ["vent-shrimp"] }).cast("boil-up"), { floor: ["vent-shrimp 1/1"], dealt: 1 + 6, paid: 4 }],
    [{ floor: ["ventworm", "sea-spider", "vent-shrimp"] }, (w) => w.act("sea-spider", { name: ["vent-shrimp"] }).end(), { floor: ["ventworm 1/4", "sea-spider 3/4", "vent-shrimp 1/1"] }],
  ],
  eelpout: [
    [{ floor: ["eelpout"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["eelpout"] }), { dealt: 6, food: 0 }],
    [{ floor: ["eelpout"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["eelpout"] }), { dealt: 2 + 6 }],
    [{ floor: ["sea-spider", "eelpout"] }, (w) => w.act("sea-spider", { name: ["eelpout"] }), { dealt: 6 }],
  ],
  "kitefin-shark": [[{ hand: ["kitefin-shark", "undertow"], fight: { mysunk: 4 } }, (w) => w.cast("kitefin-shark").cast("undertow", { name: ["kitefin-shark"] }).cast("kitefin-shark"), { dealt: 8 }]],
  "boil-up": [[{ hand: ["boil-up"], spent: ["vent-shrimp"] }, (w) => w.cast("boil-up"), { floor: ["vent-shrimp 1/1"], dealt: 6 }]],
  ventworm: [
    [{ floor: ["ventworm", "vent-skate"], hand: ["scraps"] }, (w) => w.cast("scraps").end(), { dealt: 6, floor: ["ventworm 1/4", "vent-skate 1/4", "pup 2/2"] }],
    [{ floor: ["ventworm"], hand: ["wreckfish"] }, (w) => w.cast("wreckfish").end(), { dealt: 6 }],
  ],
  "vent-skate": [
    [{ floor: ["vent-skate", "eelpout"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["eelpout"] }), { floor: ["vent-skate 1/4", "pup 2/2"] }],
    [{ floor: ["vent-skate"], hand: ["boil-up"] }, (w) => w.cast("boil-up"), { floor: ["vent-skate 1/4"] }],
    [{ floor: ["vent-skate", "fry", "fry"], hand: ["down-they-go"] }, (w) => w.cast("down-they-go", { name: ["fry", "fry"] }), { floor: ["vent-skate 1/4"] }],
  ],
  cannonball: [[{ floor: ["sea-cucumber^9"], hand: ["cannonball", "old-bones"], kin: ["kin-isopod-1"] }, (w) => w.cast("cannonball", { name: ["sea-cucumber"] }).cast("old-bones", { name: ["sea-cucumber"] }).cast("sea-cucumber"), { dealt: 9, floor: ["sea-cucumber 9/11"] }]],
  "squat-lobster": [[{ hand: ["squat-lobster", "moray"], sources: ["source-glow", "source-heat", "source-drift"] }, (w) => w.cast("squat-lobster", { name: ["source-glow", "source-heat", "source-drift"] }).cast("moray"), { dealt: 11, sources: 0, floor: ["squat-lobster 11/11", "moray 3/2"] }]],
  "humboldt-squid": [
    [{ floor: ["humboldt-squid", "king-crab", "fry"] }, (w) => w.end([["humboldt-squid", "s"]]), { dealt: 4 + 2, floor: ["humboldt-squid 4/4", "king-crab 1/3"] }],
    [{ floor: ["humboldt-squid"], hand: ["reef-edge"] }, (w) => w.cast("reef-edge").end([["humboldt-squid", "s"]]), { dealt: 4 }],
  ],
  // ---- two colours
  "glass-shrimp": [[{ floor: ["sea-cucumber"], hand: ["glass-shrimp"], food: 4 }, (w) => w.cast("glass-shrimp").end([["glass-shrimp", "r"]]).cast("glass-shrimp"), { floor: ["sea-cucumber 4/6", "glass-shrimp 1/2"], food: 0 }]],
  "snipe-eel": [
    [{ floor: ["snipe-eel^3"] }, (w) => w.end([["snipe-eel", "r"]]), { floor: ["fry 4/4"], hand: ["nip", "scraps", "snipe-eel"] }],
    [{ floor: ["snipe-eel^3"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["snipe-eel"] }), { floor: ["fry 4/4"], dealt: 5 }],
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
  "octopus-squid": [[{ floor: ["octopus-squid"], hand: ["false-bottom"], kin: ["kin-squid-1"], hunt: "a1-first-fangs" }, (w) => w.cast("false-bottom").end([["octopus-squid", "g>kin-squid-1"]]).cast("octopus-squid"), { floor: ["octopus-squid 3/2"], dealt: 1, kin: [], hurt: 4 }]],
  salp: [
    [{ hand: ["salp"], food: 5 }, (w) => w.cast("salp"), { floor: Array(6).fill("salp 2/2").map((x, i) => (i === 5 ? "salp 1/1" : (x as string))), food: 0 }],
    [{ hand: ["salp", "comb-jelly"], food: 2 }, (w) => w.cast("salp").cast("comb-jelly"), { paid: 2 + 2 - 4 }],
  ],
  argonaut: [
    [{ floor: ["comb-jelly"], hand: ["argonaut"] }, (w) => w.cast("argonaut", { name: ["comb-jelly"] }), { paid: 3 - 2 }],
    [{ floor: ["sea-cucumber^4"], hand: ["argonaut"] }, (w) => w.cast("argonaut", { name: ["sea-cucumber"] }), { floor: ["argonaut 2/3", "sea-cucumber 4/6"] }],
  ],
  "king-crab": [
    [{ floor: ["king-crab", "wreckfish^4"], hand: ["cannonball"] }, (w) => w.cast("cannonball", { name: ["wreckfish"] }), { dealt: 16 }],
    [{ floor: ["king-crab", "fry"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["fry"] }), { dealt: 2 }],
  ],
  "sea-pigs": [[{ floor: ["sea-pigs", "ventworm", "wreckfish^2"], hand: ["sinking"] }, (w) => w.cast("sinking", { name: ["wreckfish"] }).end(), { dealt: 18 }]],
  "barrel-shrimp": [
    [{ floor: ["swimming-cucumber"], hand: ["barrel-shrimp"] }, (w) => w.cast("barrel-shrimp", { name: ["swimming-cucumber"] }).end().end(), { floor: ["barrel-shrimp 1/2", "fry 1/1", "fry 1/1"] }],
    [{ floor: ["fry", "humboldt-squid"], hand: ["barrel-shrimp"] }, (w) => w.cast("barrel-shrimp", { name: ["fry"] }).end().end([["humboldt-squid", "s"]]), { dealt: 4 }],
  ],
  "down-they-go": [[{ floor: ["fry", "vent-shrimp"], hand: ["down-they-go"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("down-they-go", { name: ["fry", "vent-shrimp"] }), { dealt: 6, hand: ["nip", "scraps"], food: 0 }]],
  "carve-the-marrow": [
    [{ floor: ["kitefin-shark"], hand: ["carve-the-marrow"], fight: { mysunk: 2 } }, (w) => w.cast("carve-the-marrow", { name: ["kitefin-shark"] }), { dealt: 6 }],
    [{ floor: ["wreckfish"], hand: ["carve-the-marrow"] }, (w) => w.cast("carve-the-marrow", { name: ["wreckfish"] }), { food: 2 + 2 + 3 }],
  ],
  "immortal-jelly": [[{ floor: ["sea-spider", "immortal-jelly", "king-crab", "grenadier"] }, (w) => w.act("sea-spider", { name: ["immortal-jelly"] }), { dealt: 2, floor: ["sea-spider 4/5", "king-crab 1/3", "grenadier 3/2", "immortal-jelly 2/2"] }]],
  "the-bones-rise": [[{ hand: ["feel-around", "coelacanth", "the-bones-rise"] }, (w) => w.cast("feel-around", { name: ["coelacanth"] }).cast("the-bones-rise", { name: ["coelacanth"] }), { floor: ["coelacanth 7/6"], paid: 1 + 4 }]],
  // ---- no colour
  "feel-around": [[{ floor: ["grouper", "bone-worm"], hand: ["feel-around", "wreckfish"], deck: ["nip", "scraps", "krill"] }, (w) => w.cast("feel-around", { name: ["wreckfish"] }), { floor: ["grouper 3/3", "bone-worm 1/2"], hand: ["nip", "scraps"], spent: ["feel-around", "wreckfish"] }]],
  "jet-away": [[{ floor: ["wreckfish"], hand: ["jet-away"] }, (w) => w.cast("jet-away", { name: ["wreckfish"] }).cast("wreckfish").end(), { food: 2, hurt: 0 }]],
  "bloody-belly": [
    [{ hand: ["bloody-belly", "the-bones-rise", "undertow"], spent: ["coelacanth"] }, (w) => w.cast("bloody-belly").cast("undertow", { name: ["bloody-belly"] }), { floor: ["coelacanth 7/6"], paid: 2 + 1 }],
    [{ floor: ["sea-spider"], hand: ["wreckfish", "bloody-belly", "follow-the-light"] }, (w) => w.cast("wreckfish").cast("bloody-belly").act("sea-spider", { name: ["bloody-belly"] }), { food: 2 + 3 + 2 }],
  ],
  // ---- sources
  "reef-edge": [
    [{ hand: ["reef-edge", "krill"] }, (w) => w.cast("reef-edge").cast("krill"), { floor: ["fry 1/1", "krill 1/1", "fry 1/1"] }],
    [{ hand: ["reef-edge", "spawning-run"] }, (w) => w.cast("reef-edge").cast("spawning-run"), { paid: 1 }],
  ],
  "dim-water": [[{ hand: ["kitefin-shark", "dim-water"], fight: { mysunk: 2 } }, (w) => w.cast("kitefin-shark").cast("dim-water").end([["kitefin-shark", "r"]]).cast("kitefin-shark"), { dealt: 4 }]],
  "warm-silt": [[{ floor: ["swimming-cucumber"], hand: ["warm-silt"] }, (w) => w.cast("warm-silt", { name: ["swimming-cucumber"] }).end(), { floor: [], hand: ["nip", "scraps", "swimming-cucumber"] }]],
  "nodule-field": [[{ hand: ["nodule-field", "reef-edge"] }, (w) => w.cast("nodule-field").cast("reef-edge"), { sources: 2, floor: ["fry 1/1"] }]],
  "octopus-garden": [
    [{ hand: ["wreckfish", "octopus-garden"] }, (w) => w.cast("wreckfish").cast("octopus-garden"), { food: 4 }],
    [{ hand: ["kitefin-shark", "octopus-garden"], fight: { mysunk: 2 } }, (w) => w.cast("kitefin-shark").cast("octopus-garden"), { dealt: 4 }],
  ],
};

const PLAIN_SOURCES = ["source-glow", "source-drift", "source-heat"];

describe("what each card is good with", () => {
  it("is said and played for every card in the game but the plain sources", () => {
    const inGame = Object.keys(DECK_CARDS).filter((k) => !PLAIN_SOURCES.includes(k)).sort();
    expect(Object.keys(GOOD_WITH).sort()).toEqual(inGame);
    expect(Object.keys(PLAYS).sort()).toEqual(inGame);
  });

  it("names no card that is not in the game yet", () => {
    // "Jet Away" is in the game and "Jet" is not, so the names in the game are taken out first.
    const rest = (text: string) => Object.values(DECK_CARDS).reduce((t, c) => t.replaceAll(c.name, ""), text);
    const away = Object.entries(NAMED_CARDS).filter(([k]) => DECK_CARDS[k] === undefined);
    expect(Object.entries(GOOD_WITH).flatMap(([k, text]) => away.filter(([, c]) => new RegExp(`\\b${c.name}\\b`).test(rest(text))).map(([, c]) => `${k}: ${c.name}`))).toEqual([]);
  });

  for (const [key, rows] of Object.entries(PLAYS))
    it(DECK_CARDS[key]?.name ?? key, () => {
      for (const row of rows) {
        const { is, said } = played(row);
        expect(is).toEqual(said);
      }
    });
});
