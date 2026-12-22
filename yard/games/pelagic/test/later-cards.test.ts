// The cards of the later steps and the sources with two colours, each on a made-up floor against its own sentence, as
// test/cards.test.ts does for the first ones. What stands beside a card here is made for the test and says nothing itself.

import { describe, expect, it } from "vitest";
import { packWith } from "./helpers/fight.ts";
import type { After, Given } from "./helpers/water.ts";
import { Water } from "./helpers/water.ts";

const mine = { of: "mine", least: 1, most: 1 } as const;
const any = { of: "any", least: 1, most: 1 } as const;
const pack = packWith({
  wee: { body: [1, 1], cost: { generic: 1, pips: {} } },
  plain: { body: [2, 2], cost: { generic: 2, pips: {} } },
  big: { body: [5, 5], cost: { generic: 5, pips: {} } },
  shoaler: { body: [1, 1], keywords: [{ kw: "shoal" }] },
  riser: { body: [1, 1], keywords: [{ kw: "rise" }] },
  rider: { body: [0, 1], keywords: [{ kw: "guest" }] },
  greeter: { body: [1, 1], rule: ["joins: drop(1)"] },
  dawn: { body: [1, 1], rule: ["starts: drop(1)"] },
  dusk: { body: [1, 1], rule: ["ends: drop(2)"] },
  still: {},
  drown: { rule: ["cast: sink(aim)"], ask: mine },
  pull: { rule: ["cast: lift(aim)"], ask: mine },
  dim: { rule: ["cast: dazzle(aim)"], ask: { of: "foe", least: 1, most: 1 } },
  prick: { rule: ["cast: sting(aim,2)"], ask: any },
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

const CARDS: Readonly<Record<string, readonly Test[]>> = {
  // ---- Glow
  "alarm-jelly": [[{ floor: ["alarm-jelly", "big"] }, (w) => w.end([["alarm-jelly", "g>h"]]), { dealt: 5 }]],
  "alarm-jelly+": [[{ floor: ["alarm-jelly+", "big", "plain"] }, (w) => w.end([["plain", "g>h"]]), { dealt: 5 }]],
  "trailing-threads": [[{ floor: ["wee", "wee", "wee"], hand: ["trailing-threads"], kin: [S1] }, (w) => w.cast("trailing-threads", { at: "hunter" }), { also: marks("stung", { hunter: 3, [S1]: 0 }) }]],
  "trailing-threads+": [[{ floor: ["wee", "wee", "wee"], hand: ["trailing-threads+"], kin: [S1] }, (w) => w.cast("trailing-threads+"), { also: marks("stung", { hunter: 3, [S1]: 3 }) }]],
  pilotfish: [[{ floor: ["big"], hand: ["pilotfish"] }, (w) => aboard(w, "pilotfish", "big").end([["big", "s>h"]]), { dealt: 6, hurt: 0 }]],
  "pilotfish+": [[{ floor: ["big"], hand: ["pilotfish+"], food: 2 }, (w) => aboard(w, "pilotfish", "big").end([["big", "e>h"]]), { floor: ["big 8/8"], food: 0, hurt: 0 }]],
  "anglers-mate": [[{ floor: ["big"], hand: ["anglers-mate"] }, (w) => aboard(w, "anglers-mate", "big").end([["big", "s"]]), { dealt: 5, floor: ["big 5/6", "fry 1/1"] }]],
  "anglers-mate+": [[{ floor: ["big"], hand: ["anglers-mate+"] }, (w) => aboard(w, "anglers-mate", "big").end([["big", "s"]]), { dealt: 6, floor: ["big 5/6", "fry 1/1"] }]],
  viperfish: [[{ floor: ["viperfish"], hand: ["dim"], kin: [S1, H1] }, (w) => w.cast("dim", { at: S1 }), { dealt: 2, kin: [`${S1} 2/2`, `${H1} 2/2`] }]],
  "viperfish+": [[{ floor: ["viperfish+"], hand: ["dim"], kin: [S1, H1] }, (w) => w.cast("dim", { at: S1 }), { dealt: 2, kin: [`${S1} 2/2`] }]],
  siphonophore: [[{ floor: ["siphonophore", "shoaler", "riser"], hand: ["drown"] }, (w) => w.cast("drown", { name: ["riser"] }), { floor: ["siphonophore 3/4", "shoaler 1/1"] }], [{ floor: ["siphonophore", "shoaler", "riser"] }, () => 0, { floor: ["siphonophore 4/5", "shoaler 1/1", "riser 1/1"] }]],
  "siphonophore+": [[{ floor: ["siphonophore+"], hand: ["shoaler", "drown"] }, (w) => w.cast("shoaler").cast("drown", { name: ["shoaler"] }), { floor: ["siphonophore 3/4"] }]],
  hatching: [[{ floor: ["fry", "big^2"], hand: ["hatching"] }, (w) => w.cast("hatching"), { floor: ["big 5/5", "big 7/7"] }]],
  "hatching+": [[{ floor: ["fry", "big^2"], hand: ["hatching+"] }, (w) => w.cast("hatching+"), { floor: ["big 7/7", "big 7/7"] }]],
  "the-shoal-turns": [[{ floor: ["big"], hand: ["plain", "the-shoal-turns"] }, (w) => w.cast("plain").cast("the-shoal-turns").end([["big", "s"]]), { dealt: 5 + 2 + 5 }]],
  "the-shoal-turns+": [[{ floor: ["big", "plain"], hand: ["the-shoal-turns+"] }, (w) => w.cast("the-shoal-turns+"), { dealt: 7, floor: ["big 6/6", "plain 3/3"] }]],
  "the-bloom": [
    // Each of the six joins, is answered and makes room before the next: 1 to 6 food, and the last one's own as it sinks.
    [{ floor: ["sea-lily"], hand: ["the-bloom"] }, (w) => w.cast("the-bloom"), { food: 1 + 2 + 3 + 4 + 5 + 6 + 1, dealt: 1 }],
    [{ hand: ["the-bloom", "drown"] }, (w) => w.cast("the-bloom").cast("drown", { name: ["fry"] }), { dealt: 1, floor: Array(5).fill("fry 1/1") as string[], also: (w) => expect(w.follower("fry").quick).toBe(false) }],
  ],
  "the-bloom+": [[{ hand: ["the-bloom+", "drown"] }, (w) => w.cast("the-bloom+").cast("drown", { name: ["fry"] }), { dealt: 1, also: (w) => expect(w.follower("fry").quick).toBe(true) }]],
  // ---- Drift
  "tongue-louse": [[{ floor: ["big"], hand: ["tongue-louse"], food: 3 }, (w) => aboard(w, "tongue-louse", "big").end([["big", "s"]]), { dealt: 7, food: 2 }]],
  "tongue-louse+": [[{ floor: ["big"], hand: ["tongue-louse+"], food: 3 }, (w) => aboard(w, "tongue-louse", "big").end([["big", "g>h"]]), { floor: ["big 7/7"], food: 2 }]],
  pearlfish: [[{ floor: ["big^3"], hand: ["pearlfish", "pull"] }, (w) => aboard(w, "pearlfish", "big").cast("pull", { name: ["big"] }), { floor: ["pearlfish 4/4"], hand: ["big"] }]],
  "pearlfish+": [[{ floor: ["big^3", "plain"], hand: ["pearlfish+", "drown"] }, (w) => aboard(w, "pearlfish", "big").cast("drown", { name: ["big"] }), { floor: ["plain 6/6"] }]],
  remora: [[{ floor: ["big"], hand: ["remora"], deck: TWO }, (w) => aboard(w, "remora", "big").end([["big", "s"]]), { dealt: 6, hand: ["krill", "nip", "scraps"] }]],
  "remora+": [[{ floor: ["big"], hand: ["remora+"], deck: TWO }, (w) => aboard(w, "remora", "big").end([["big", "s"]]), { dealt: 6, hand: ["krill", "moray", "nip", "scraps"] }]],
  "black-swallower": [
    [{ hand: ["black-swallower"], kin: [S1] }, (w) => w.cast("black-swallower", { at: S1 }), { floor: ["black-swallower 4/5"], kin: [] }],
    [{ hand: ["black-swallower", "drown"], kin: [S1] }, (w) => w.cast("black-swallower", { at: S1 }).cast("drown", { name: ["black-swallower"] }), { floor: [], kin: [`${S1} 2/2`] }],
  ],
  "black-swallower+": [[{ hand: ["black-swallower+", "pull"], kin: [S1] }, (w) => w.cast("black-swallower+", { at: S1 }).cast("pull", { name: ["black-swallower"] }), { floor: [`${S1} 2/2`], kin: [], hand: ["black-swallower+"] }]],
  "what-falls": [[{ floor: ["big", "plain"], hand: ["what-falls"], food: 3 }, (w) => w.cast("what-falls"), { floor: ["big 8/8", "plain 5/5"], food: 0 }]],
  "what-falls+": [[{ floor: ["big", "plain"], hand: ["what-falls+"], food: 3 }, (w) => w.cast("what-falls+"), { floor: ["big 8/8", "plain 5/5"], food: 3 }]],
  "ocean-sunfish": [
    [{ floor: ["ocean-sunfish"], hand: ["feed"], food: 2 }, (w) => w.cast("feed", { name: ["ocean-sunfish"] }), { floor: ["ocean-sunfish 14/14"], food: 0 }],
    [{ hand: ["ocean-sunfish", "feed"], food: 3 }, (w) => w.cast("ocean-sunfish", { young: true }).cast("feed", { name: ["ocean-sunfish"] }), { floor: ["ocean-sunfish 8/8"], food: 1 }],
  ],
  "ocean-sunfish+": [[{ floor: ["ocean-sunfish+", "wee", "wee", "wee", "wee"], hand: ["feed"], food: 1 }, (w) => w.cast("feed", { name: ["ocean-sunfish"] }), { floor: ["ocean-sunfish 13/13", ...(Array(4).fill("wee 1/1") as string[])] }]],
  "giant-oarfish": [[{ floor: ["giant-oarfish^2"], hand: ["drown", "drown", "drown"] }, (w) => w.cast("drown", { name: ["giant-oarfish"] }), { floor: ["giant-oarfish 6/6"] }], [{ floor: ["giant-oarfish"], hand: ["drown", "drown", "drown"] }, (w) => w.cast("drown", { name: ["giant-oarfish"] }).cast("drown", { name: ["giant-oarfish"] }).cast("drown", { name: ["giant-oarfish"] }), { floor: [], food: 3 * 3 }]],
  "giant-oarfish+": [[{ floor: ["giant-oarfish+"], hand: ["drown", "drown"] }, (w) => w.cast("drown", { name: ["giant-oarfish"] }).cast("drown", { name: ["giant-oarfish"] }), { floor: ["giant-oarfish 12/3"] }]],
  "whale-fall": [[{ hand: ["big", "plain", "drown", "drown", "whale-fall"] }, (w) => w.cast("big").cast("plain").cast("drown", { name: ["big"] }).cast("drown", { name: ["plain"] }).cast("whale-fall"), { floor: ["big 5/5", "plain 2/2"], also: (w) => expect(w.follower("big").quick).toBe(false) }]],
  "whale-fall+": [[{ hand: ["big", "drown", "whale-fall+"], spent: ["plain"] }, (w) => w.cast("big").cast("drown", { name: ["big"] }).cast("whale-fall+"), { floor: ["big 5/5"], spent: ["drown", "plain", "whale-fall+"], also: (w) => expect(w.follower("big").quick).toBe(true) }]],
  // ---- Heat
  "scaly-snail": [[{ floor: ["scaly-snail"], sources: ["source-heat", "source-heat", "source-glow"] }, (w) => w.end([["scaly-snail", "g>h"]]), { floor: ["scaly-snail 1/3"], dealt: 0 }]],
  "scaly-snail+": [[{ floor: ["scaly-snail+"], sources: ["source-heat", "source-heat", "source-glow"] }, (w) => w.end([["scaly-snail", "g>h"]]), { floor: ["scaly-snail 1/3"], dealt: 2 }]],
  "fire-urchin": [[{ floor: ["big"], hand: ["fire-urchin"], kin: ["kin-light-1"] }, (w) => aboard(w, "fire-urchin", "big").end([["big", "g>h"]]), { also: (w) => expect(w.mark("hunter", "stung")).toBe(2) }]],
  "fire-urchin+": [[{ floor: ["big"], hand: ["fire-urchin+"], kin: ["kin-light-1"] }, (w) => aboard(w, "fire-urchin", "big").end([["big", "g>h"]]), { also: (w) => expect(w.mark("hunter", "stung")).toBe(4) }]],
  // A hunter's 4 fells a crab of toughness 3; one of 4, beside another guard, too; with two beside it, it has 5.
  "hoff-crab": [[{ floor: ["hoff-crab", "wee", "wee"] }, (w) => w.end([["hoff-crab", "g>h"], ["wee", "g>h"], ["wee", "g>h"]]), { floor: ["hoff-crab 1/3", "wee 1/1", "wee 1/1"] }]],
  "hoff-crab+": [[{ floor: ["wee", "hoff-crab+", "wee", "wee", "wee"] }, (w) => w.end([["wee", "g>h"], ["hoff-crab", "g>h"], ["wee", "g>h"], ["wee", "g>h"], ["wee", "g>h"]]), { floor: ["wee 1/1", "hoff-crab 1/3", "wee 1/1", "wee 1/1", "wee 1/1"] }]],
  "deep-mantis-shrimp": [[{ floor: ["deep-mantis-shrimp"], hand: ["rider", "rider", "rider"] }, (w) => { aboard(aboard(w, "rider", "deep-mantis-shrimp"), "rider", "deep-mantis-shrimp"); expect(() => aboard(w, "rider", "deep-mantis-shrimp")).toThrow(); w.end([["deep-mantis-shrimp", "s"]]); }, { dealt: 6 }]],
  "deep-mantis-shrimp+": [[{ floor: ["deep-mantis-shrimp+"], hand: ["rider", "rider", "rider"] }, (w) => { for (let i = 0; i < 3; i++) aboard(w, "rider", "deep-mantis-shrimp"); w.end([["deep-mantis-shrimp", "s"]]); }, { dealt: 8 }]],
  "jelly-bloom": [[{ floor: ["big"], hand: ["jelly-bloom"], kin: [S1] }, (w) => w.cast("jelly-bloom"), { also: (w) => { marks("stung", { hunter: 2, [S1]: 2 })(w); expect(w.follower("big").stung).toBe(2); } }]],
  "jelly-bloom+": [[{ floor: ["big"], hand: ["jelly-bloom+"], kin: [S1] }, (w) => w.cast("jelly-bloom+"), { also: marks("stung", { hunter: 3, [S1]: 2 }) }]],
  "cloak-anemone": [[{ floor: ["big"], hand: ["cloak-anemone", "drown"] }, (w) => aboard(w, "cloak-anemone", "big").cast("drown", { name: ["big"] }), { floor: ["big 5/5"], spent: ["cloak-anemone", "drown"], food: 2 }]],
  "cloak-anemone+": [[{ floor: ["big"], hand: ["cloak-anemone+"] }, (w) => aboard(w, "cloak-anemone", "big"), { floor: ["big 5/7"] }], [{ floor: ["big"], hand: ["cloak-anemone+", "drown"] }, (w) => aboard(w, "cloak-anemone", "big").cast("drown", { name: ["big"] }), { floor: ["big 5/5"], hand: ["cloak-anemone+"] }]],
  "old-seep-worm": [[{ floor: ["old-seep-worm"] }, (w) => w.act("old-seep-worm"), { paid: -1, also: (w) => expect(w.s.mana.heat).toBe(1) }], [{ floor: ["old-seep-worm"] }, (w) => w.end().act("old-seep-worm"), { paid: -2 }]],
  "old-seep-worm+": [[{ floor: ["old-seep-worm+"] }, (w) => w.end().act("old-seep-worm"), { paid: -2, also: (w) => expect(w.s.mana.heat).toBe(0) }]],
  "pearl-octopus": [[{ floor: ["pearl-octopus", "dawn", "dusk"], hand: ["boil", "boil"], food: 2 }, (w) => w.cast("boil").cast("boil"), { dealt: 6 + 6, food: 3 - 2 }]],
  "pearl-octopus+": [[{ floor: ["pearl-octopus+", "dawn", "dusk"], hand: ["boil"], food: 2 }, (w) => w.cast("boil"), { dealt: 6, food: 6 }]],
  "black-smoker": [[{ hand: ["black-smoker", "boil", "boil", "boil"], food: 6 }, (w) => w.cast("black-smoker").cast("boil").cast("boil").end().cast("boil"), { dealt: 3 + 4 + 5 + 6 + 3 + 4 }]],
  "black-smoker+": [[{ hand: ["black-smoker+", "boil", "boil"], food: 4 }, (w) => w.cast("black-smoker+").cast("boil").end().cast("boil"), { dealt: 3 + 4 + 5 + 6 }]],
  "elephant-seal": [[{ floor: ["elephant-seal^3", "big^2"] }, (w) => w.act("elephant-seal"), { paid: -3, floor: ["elephant-seal 4/5", "big 7/7"] }]],
  "elephant-seal+": [[{ floor: ["elephant-seal+^3", "big^2"] }, (w) => w.act("elephant-seal"), { paid: -5, floor: ["elephant-seal 4/5", "big 5/5"] }]],
  quake: [[{ hand: ["quake"], sources: ["source-heat", "source-glow", "source-drift"] }, (w) => w.cast("quake", { name: ["source-glow", "source-drift"] }), { dealt: 6, sources: 1, spent: ["quake", "source-drift", "source-glow"] }]],
  "quake+": [[{ hand: ["quake+"], sources: ["source-heat", "source-glow", "source-drift"] }, (w) => w.cast("quake+", { name: ["source-glow", "source-drift"] }), { dealt: 6, sources: 3, spent: ["quake+"] }]],
  // ---- two colours
  "mauve-stinger": [[{ floor: ["mauve-stinger"], kin: ["kin-isopod-1"] }, (w) => w.end([["mauve-stinger", "s"]]), { also: (w) => expect(w.mark("kin-isopod-1", "stung")).toBeGreaterThan(0) }]],
  "mauve-stinger+": [[{ floor: ["mauve-stinger+"], kin: [S1] }, (w) => w.end([["mauve-stinger", `g>${S1}`]]), { also: marks("stung", { [S1]: 2, hunter: 0 }) }]],
  "sea-nettle": [[{ floor: ["sea-nettle", "big"] }, (w) => w.end([["big", "s"]]), { dealt: 5 + 1 }]],
  "sea-nettle+": [[{ floor: ["sea-nettle+", "big"] }, (w) => w.end([["big", "s"]]), { dealt: 5 + 2 }]],
  "boxer-crab": [[{ floor: ["boxer-crab"], stung: 2 }, (w) => w.end([["boxer-crab", "s"]]), { dealt: 1 + 4 }]],
  "boxer-crab+": [[{ floor: ["boxer-crab+"], stung: 2, hand: ["trailing-threads"], kin: ["kin-isopod-1"] }, (w) => w.cast("trailing-threads", { at: "kin-isopod-1" }).end([["boxer-crab", "s"]]), { dealt: 4 }]],
  mirrorbelly: [[{ floor: ["mirrorbelly"] }, (w) => w.end([["mirrorbelly", "g>h"]]), { dealt: 4 }], [{ floor: ["mirrorbelly", "big"] }, (w) => w.end([["big", "g>h"]]), { dealt: 0 }]],
  "mirrorbelly+": [[{ floor: ["mirrorbelly+", "big"] }, (w) => w.end([["big", "g>h"]]), { dealt: 4 }]],
  "numb+": [[{ hand: ["numb+"] }, (w) => { w.cast("numb+", { at: "hunter" }).end(); expect(w.hurt).toBe(4 - 2); w.s.foes[String(w.foe("hunter"))]!.stung = 5; const was = w.hurt; w.end(); expect(w.hurt - was).toBeLessThan(9 - 3); }, {}]],
  numb: [[{ hand: ["numb"] }, (w) => w.cast("numb", { at: "hunter" }).end(), { hurt: 4 - 2 }]],
  "blanket-octopus": [[{ floor: ["blanket-octopus", "big"], hand: ["prick"], kin: [S1] }, (w) => w.cast("prick", { name: ["big"] }), { also: marks("stung", { hunter: 2, [S1]: 0 }) }]],
  "blanket-octopus+": [[{ floor: ["blanket-octopus+", "big"], hand: ["prick"], kin: [S1] }, (w) => w.cast("prick", { name: ["big"] }), { also: marks("stung", { hunter: 2, [S1]: 2 }) }]],
  leatherback: [[{ hand: ["leatherback"], stung: 3 }, (w) => w.cast("leatherback"), { dealt: 3 + 2 + 1, also: marks("stung", { hunter: 0 }) }]],
  "leatherback+": [[{ hand: ["leatherback+"], stung: 3 }, (w) => w.cast("leatherback+"), { dealt: 3 + 2 + 1, also: marks("stung", { hunter: 3 }) }]],
  "night-rise": [[{ hand: ["night-rise", "big", "pull"] }, (w) => w.cast("night-rise").cast("big").cast("pull", { name: ["big"] }).cast("big"), { paid: 4 + 5 + 4 }], [{ floor: ["plain"], hand: ["night-rise"] }, (w) => w.cast("night-rise").end([["plain", "r"]]), { floor: [], also: (w) => expect(w.hand).toContain("plain") }]],
  "night-rise+": [[{ hand: ["night-rise+", "big"] }, (w) => w.cast("night-rise+").cast("big"), { also: (w) => expect(w.follower("big").quick).toBe(true) }]],
  upwelling: [[{ floor: ["big", "plain", "wee"], hand: ["upwelling"], deck: TWO }, (w) => w.cast("upwelling", { name: ["big", "plain"] }), { floor: ["wee 1/1"], hand: ["big", "plain"], paid: 4 - 2 }]],
  "upwelling+": [[{ floor: ["big", "plain", "wee"], hand: ["upwelling+"], deck: TWO }, (w) => w.cast("upwelling+", { name: ["big", "plain"] }), { hand: ["big", "nip", "plain", "scraps"], paid: 4 - 2 }]],
  "beaked-whale": [[{ floor: ["greeter^2", "plain"], hand: ["beaked-whale"] }, (w) => w.cast("beaked-whale"), { food: 1, also: (w) => expect([...w.floor].sort()).toEqual(["beaked-whale 5/5", "greeter 3/3", "plain 2/2"]) }]],
  "beaked-whale+": [[{ floor: ["greeter^2", "beaked-whale+"] }, (w) => w.end([["beaked-whale", "s"]]), { food: 1, dealt: 5 }]],
  "firefly-squid": [[{ hand: ["firefly-squid"], spent: ["wee", "plain", "nip"] }, (w) => w.cast("firefly-squid"), { floor: ["firefly-squid 2/2", "wee 1/1"], spent: ["nip", "plain"] }], [{ hand: ["firefly-squid"], spent: ["wee", "plain"] }, (w) => w.cast("firefly-squid").end(), { floor: ["firefly-squid 2/2"], spent: ["plain", "wee"] }]],
  "firefly-squid+": [[{ hand: ["firefly-squid+"], spent: ["wee", "plain", "big"] }, (w) => w.cast("firefly-squid+"), { spent: ["big"], also: (w) => expect(w.follower("plain").quick).toBe(true) }]],
  "the-feast": [[{ floor: ["big", "plain", "wee"], hand: ["the-feast", "drown"] }, (w) => w.cast("the-feast").cast("drown", { name: ["plain"] }), { floor: ["big 6/6", "wee 2/2"] }]],
  "the-feast+": [[{ floor: ["big", "plain", "wee"], hand: ["the-feast+", "drown"] }, (w) => w.cast("the-feast+").cast("drown", { name: ["plain"] }), { floor: ["big 7/7", "wee 3/3"] }]],
  "lions-mane": [[{ floor: ["lions-mane"], stung: 3 }, (w) => w.end(), { dealt: 3, also: marks("stung", { hunter: 3 }) }]],
  "lions-mane+": [[{ floor: ["lions-mane+"], stung: 3 }, (w) => w.end(), { dealt: 3, also: marks("stung", { hunter: 4 }) }]],
  "giant-squid": [[{ hand: ["dim", "giant-squid"], kin: [S1, H1] }, (w) => w.cast("dim", { at: S1 }).cast("giant-squid"), { floor: ["giant-squid 7/7", `${S1} 2/2`], kin: [`${H1} 2/2`] }]],
  "giant-squid+": [[{ hand: ["dim", "giant-squid+"], kin: [S1] }, (w) => w.cast("dim", { at: S1 }).cast("giant-squid+"), { kin: [], also: (w) => expect(w.s.followers.at(-1)!.quick).toBe(true) }]],
  // ---- none
  megamouth: [[{ floor: ["big", "wee"], hand: ["megamouth"] }, (w) => w.cast("megamouth"), { floor: ["big 6/6", "wee 2/2", "megamouth 4/5"] }]],
  "megamouth+": [[{ floor: ["big"], hand: ["wee", "megamouth+"] }, (w) => w.cast("wee").cast("megamouth+"), { floor: ["big 7/7", "wee 3/3", "megamouth 4/5"] }]],
  "sixgill-shark": [[{ hand: ["sixgill-shark"], kin: [S1, H1] }, (w) => w.cast("sixgill-shark", { at: H1 }), { kin: [`${S1} 2/2`], also: (w) => expect(w.follower("sixgill-shark").damage).toBe(0) }]],
  "sixgill-shark+": [[{ hand: ["sixgill-shark+"], kin: [S1, H1] }, (w) => w.cast("sixgill-shark+"), { kin: [] }]],
  "eight-arms": [[{ hand: ["eight-arms", "nip", "nip"] }, (w) => { w.cast("eight-arms").end().cast("nip", { at: "hunter" }); expect(w.dealt).toBe(4); w.cast("nip", { at: "hunter" }); }, { dealt: 6 }]],
  "eight-arms+": [[{ hand: ["eight-arms+", "light-up", "nip"], floor: ["wee"] }, (w) => w.cast("eight-arms+").end().cast("nip", { at: "hunter" }), { dealt: 2 * 2 }]],
  "one-body": [[{ floor: ["big^1", "plain", "wee"], hand: ["one-body"] }, (w) => w.cast("one-body", { name: ["big", "plain"] }), { also: (w) => expect([...w.floor].sort()).toEqual(["big 8/8", "wee 1/1"]) }]],
  "one-body+": [[{ floor: ["big", "plain", "wee"], hand: ["one-body+"] }, (w) => w.cast("one-body+", { name: ["big", "plain", "wee"] }), { floor: ["big 8/8"] }]],
  "mimic-octopus": [[{ floor: ["big^2"], hand: ["mimic-octopus"] }, (w) => w.cast("mimic-octopus", { name: ["big"] }), { floor: ["big 7/7", "big 7/7"] }], [{ hand: ["mimic-octopus"], kin: [S1] }, (w) => w.cast("mimic-octopus", { at: S1 }), { floor: [`${S1} 2/2`], kin: [`${S1} 2/2`] }]],
  "mimic-octopus+": [[{ floor: ["greeter"], hand: ["mimic-octopus+"] }, (w) => w.cast("mimic-octopus+", { name: ["greeter"] }), { food: 1, also: (w) => expect(w.s.followers.some((f) => f.quick)).toBe(true) }]],
  "everything-she-knows": [[{ hand: ["everything-she-knows"], spent: ["nip", "scraps", "big"] }, (w) => w.cast("everything-she-knows"), { hand: ["nip", "scraps"], paid: 4 }]],
  "everything-she-knows+": [[{ hand: ["everything-she-knows+"], spent: ["nip", "scraps"] }, (w) => w.cast("everything-she-knows+").cast("nip", { at: "hunter" }).cast("scraps"), { paid: 4 + 0 + 1 }]],
  "open-arms": [[{ hand: ["open-arms"], kin: [S1] }, (w) => w.cast("open-arms", { at: S1 }), { floor: [`${S1} 2/2`], kin: [] }]],
  "open-arms+": [[{ hand: ["open-arms+"], kin: [S1] }, (w) => w.cast("open-arms+", { at: S1 }), { floor: [`${S1} 2/2`], kin: [], also: (w) => expect(Object.values(w.state.run.deck).filter((c) => c.card === "kin_squid_1" && c.lifetime === "run").length).toBe(1) }]],
  "sperm-whale": [[{ floor: ["big"], hand: ["sperm-whale"], kin: [S1] }, (w) => w.cast("sperm-whale"), { dealt: 9 }]],
  "sperm-whale+": [[{ floor: ["big"], hand: ["sperm-whale+"], kin: [S1] }, (w) => w.cast("sperm-whale+"), { dealt: 9 + 5 }]],
  // ---- sources
  "reef-edge": [[{ hand: ["reef-edge"] }, (w) => w.cast("reef-edge"), { floor: ["fry 1/1"], sources: 1, paid: 0 }]],
  "dim-water": [[{ floor: ["plain", "wee"], hand: ["dim-water"], deck: TWO }, (w) => w.cast("dim-water").end([["wee", "r"]]), { floor: ["plain 2/2"], hand: ["nip", "scraps", "wee"] }]],
  "warm-silt": [[{ floor: ["plain"], hand: ["warm-silt"], deck: TWO }, (w) => w.cast("warm-silt", { name: ["plain"] }), { floor: [], hand: ["nip"] }], [{ floor: ["plain"], hand: ["warm-silt"], deck: TWO }, (w) => w.cast("warm-silt"), { floor: ["plain 2/2"], hand: [] }]],
  "warm-shallows": [[{ hand: ["warm-shallows"], kin: [S1] }, (w) => w.cast("warm-shallows", { at: S1 }), { also: marks("stung", { hunter: 0, [S1]: 2 }) }]],
  "mussel-bed": [[{ hand: ["mussel-bed"] }, (w) => { w.cast("mussel-bed"); expect(w.paid).toBe(-1); w.end([["mussel-bed", "g>h"]]); }, { hurt: 0 }]],
  "nodule-field": [[{ hand: ["nodule-field", "source-glow", "source-heat"] }, (w) => { w.cast("nodule-field").cast("source-glow"); expect(() => w.cast("source-heat")).toThrow(); }, { sources: 2, paid: -1 }]],
  "octopus-garden": [[{ hand: ["greeter", "octopus-garden"] }, (w) => w.cast("greeter").cast("octopus-garden"), { food: 2, floor: ["greeter 1/1"] }]],
  "whale-ribs": [[{ floor: ["plain", "wee"], hand: ["drown", "drown"], sources: ["whale-ribs"] }, (w) => w.cast("drown", { name: ["plain"] }).cast("drown", { name: ["wee"] }), { paid: -2 }]],
};

/** Her second turn, as every floor here is; `opens` below holds the ones that work as a fight opens. */
const KEEPSAKES: Readonly<Record<string, readonly Test[]>> = {
  "ships-bell": [[{ hand: ["plain", "big"] }, (w) => w.cast("plain").cast("big"), { paid: 2 - 1 + 5, also: (w) => expect([w.follower("plain").quick, w.follower("big").quick]).toEqual([true, false]) }]],
  "sailors-ledger": [[{}, (w) => { w.es.run.hp -= 20; const was = w.state.run.hp; w.end(); expect(w.state.run.hp).toBe(was + 10 - 4); w.end(); }, {}]],
  "sea-glass": [[{ floor: ["wee", "wee", "wee", "wee"], kin: ["kin-isopod-1"] }, (w) => w.end(Array(4).fill(["wee", "s"]) as [string, string][]), { dealt: 4 }], [{ floor: ["wee", "wee", "wee"], kin: ["kin-isopod-1"] }, (w) => w.end(Array(3).fill(["wee", "s"]) as [string, string][]), { dealt: 2 }]],
  "mermaids-purse": [[{ hand: ["spawning-run"] }, (w) => w.cast("spawning-run"), { also: (w) => expect(w.floor.filter((f) => f === "pup 3/3").length).toBe(Math.floor(w.floor.length / 3)) }]],
  "full-net": [[{ floor: Array(6).fill("big") as string[], hand: ["wee", "wee"], deck: TWO }, (w) => w.cast("wee").cast("wee"), { hand: ["nip"] }]],
  "lantern-shard": [[{ floor: ["shoaler", "plain", "wee"] }, (w) => w.end([["shoaler", "s"], ["plain", "s"], ["wee", "s"]]), { dealt: 1 + 4 + 2 + 1 }]],
  "brass-pulley": [[{ floor: ["big", "plain"], hand: ["pull", "pull"] }, (w) => w.cast("pull", { name: ["big"] }).cast("pull", { name: ["plain"] }).cast("big").cast("plain"), { paid: 4 + 2 }]],
  "egg-case": [[{ floor: ["big"], hand: ["pull"] }, (w) => w.cast("pull", { name: ["big"] }), { food: 1 }]],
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
  kettle: [[{ hand: ["boil", "boil"], food: 1 }, (w) => w.cast("boil").cast("boil"), { dealt: 6, food: 0 }]],
  "cracked-jar": [[{}, (w) => { w.s.mana.any = 3; w.end(); }, { food: 3 }]],
  pumice: [[{ hand: ["boil"], food: 2, kin: [S1] }, (w) => w.cast("boil"), { dealt: 6, kin: [`${S1} 2/1`] }]],
  "ash-tray": [[{ hand: ["hot-plume"], food: 7 }, (w) => w.cast("hot-plume"), { dealt: 21, food: 2 }]],
  "warm-stone": [[{ hand: ["boil"], food: 2 }, (w) => w.cast("boil"), { dealt: 8 }]],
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
  "moon-snail-collar": [[{ hand: ["still", "still", "still", "still"] }, (w) => w.cast("still").cast("still").cast("still").cast("still"), { paid: -3 }]],
  inkwell: [[{ hand: ["source-glow"] }, (w) => w.ink("source-glow"), { dealt: 1, floor: ["ghost 0/3"], also: marks("dazzled", { hunter: 1 }) }]],
  "pearl-shell": [[{ hand: ["source-glow"] }, (w) => w.cast("source-glow"), { food: 1 }]],
  "cracked-stone": [[{ hand: ["source-glow"], kin: [S1] }, (w) => w.cast("source-glow"), { dealt: 1, kin: [`${S1} 2/1`] }]],
  driftwood: [[{ hand: ["quake"], sources: ["source-heat"] }, (w) => w.cast("quake", { name: ["source-heat"] }), { dealt: 3, hand: ["source-heat"], sources: 0 }]],
  cairn: [[{ hand: ["source-heat", "source-glow", "source-drift"] }, (w) => { w.end().cast("source-heat").cast("source-glow"); expect(() => w.cast("source-drift")).toThrow(); }, { sources: 2 }]],
  "mooring-rope": [[{ floor: ["big"], hand: ["rider"] }, (w) => aboard(w, "rider", "big"), { floor: ["big 5/8"] }]],
  "rent-book": [[{ floor: ["big"], hand: ["rider", "rider"] }, (w) => aboard(aboard(w, "rider", "big"), "rider", "big").end([["big", "s"]]), { dealt: 10 }]],
  "leather-trunk": [[{ hand: ["wreckfish", "feed"], food: 3 }, (w) => w.cast("wreckfish", { young: true }).cast("feed", { name: ["wreckfish"] }), { floor: ["wreckfish 5/5"] }]],
  ambergris: [[{ floor: ["big^1", "big^2", "wee"], deck: TWO }, (w) => w.end([["big", "s"], ["big", "s"]]), { hand: [...TWO].sort() }]],
  "twin-pearl": [[{ hand: ["plain", "big", "big"] }, (w) => w.cast("plain").cast("big").cast("big"), { floor: ["plain 2/2", "big 5/5", "big 5/5", "big 5/5"] }]],
  "bill-chip": [[{ floor: ["big", "plain"] }, (w) => w.end([["big", "s"], ["plain", "s"]]), { dealt: 5 + 2 + 2 }]],
  "torn-sail": [[{ floor: ["big", "plain"], hand: ["drown", "drown"], deck: ["nip", "scraps"] }, (w) => w.cast("drown", { name: ["big"] }).cast("drown", { name: ["plain"] }).end().cast("big"), { hand: ["nip", "scraps"], paid: 4, floor: ["big 5/5"] }]],
  "scrap-of-glims-light": [[{ hand: ["dim", "dim"], kin: [S1, H1] }, (w) => w.cast("dim", { at: S1 }).cast("dim", { at: H1 }), { floor: [`${S1} 2/2`], kin: [`${H1} 2/2`] }]],
  "glims-rod": [[{ floor: ["big", "wee"], kin: ["kin-isopod-1"] }, (w) => w.end([["big", "s"], ["wee", "s"]]), { dealt: 5 }]],
};

for (const [what, all] of [["later card", CARDS], ["keepsake", KEEPSAKES]] as const) describe(`each ${what} does what its sentence says`, () => {
  for (const [key, rows] of Object.entries(all))
    rows.forEach(([given, does, after], i) =>
      it(`${key}, ${i + 1}`, () => {
        const w = new Water(all === KEEPSAKES ? { ...given, keepsakes: [key] } : given, pack);
        does(w);
        const { also, ...said } = after;
        expect(Object.fromEntries(Object.keys(said).map((k) => [k, w[k as keyof typeof said]]))).toEqual(said);
        also?.(w);
      }),
    );
});
