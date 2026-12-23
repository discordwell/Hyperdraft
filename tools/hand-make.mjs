// hand-make.mjs: hands of 1, 3, 5, 7 and 10 cards. hand-N: N cards; hand-5 has two that cannot be paid for; hand-one: 1 energy left; hand-long: the longest words.
import { readFileSync } from "node:fs"; import { homedir } from "node:os"; import { writeFileSync } from "node:fs";
const G = process.env.YARD_G ?? homedir() + "/w/light-opus/yard/games/mothlight/", t = await import(G + "test/table.ts");
const put = (n, s) => { const o = t.page(s); console.log(n, "energy", o.energy, "hand", o.hand.map((h) => `${h.name}(${h.cost})${h.playable ? "" : "-"}`).join(", ")); writeFileSync(`${homedir()}/moth-tools/states/${n}.json`, JSON.stringify(s)); };
const rest = ["fold", "beam", "fold", "beam", "fold", "beam", "fold", "beam"];
/** A fight with exactly these in the hand: the rest go to the draw pile. */
const hand = (cards, energy, set = {}) => { const s = t.fight([...cards, ...rest], { room: "1_steps", hp: 64, lit: 2, ...set }); const { piles } = t.enc(s); piles.window = []; piles.hand = cards.map((_, i) => ({ uid: i + 1, paired: false })); piles.unseen = rest.map((_, i) => cards.length + i + 1); return t.withEnergy(s, energy); };
if (process.argv[2] === "look") { const s = hand(["fold"], 3); console.log(JSON.stringify(s.screen.enc, null, 0).slice(0, 3000)); process.exit(); }
put("hand-1", hand(["beam"], 1)); put("hand-3", hand(["beam", "fold", "wall"], 3));
put("hand-5", hand(["beam", "sunrise", "fold+", "still", "swoop"], 1)); put("hand-5two", hand(["beam", "sunrise", "fold+", "still", "swoop"], 2)); put("hand-5full", hand(["beam", "sunrise", "fold+", "still", "swoop"], 3));
put("hand-7", hand(["beam", "sunrise", "fold+", "still", "swoop", "boats", "swarm+"], 2));
put("hand-10", hand(["beam", "sunrise", "fold+", "still", "swoop", "boats", "comet", "fold", "kiln+", "vigil"], 2));
put("hand-10full", hand(["beam", "sunrise", "fold+", "still", "swoop", "boats", "comet", "fold", "kiln+", "vigil"], 3));
put("hand-one", hand(["beam", "fold", "dance", "comet", "third"], 1));
put("hand-long", hand(["boats", "swarm+", "still+", "sunrise+", "low+"], 3));
put("hand-burn", hand(["kiln", "fold", "sunrise", "still", "beam"], 3));
put("hand-8", hand(["beam", "sunrise", "fold+", "still", "swoop", "boats", "swarm+", "vigil"], 2));
put("hand-dark", t.fight(["beam", "fold", "beam", "wall", "swoop", "fold", "fold", "beam", "fold", "beam", "fold", "beam"], { room: "2_pier", hp: 64, lit: 0 }));
{ const s = t.fight(["beam", "sunrise", "fold", "still", "wall", "fold", "fold", "beam"], { room: "1_beacon", hp: 64, lit: 2, foes: [40, 40, 40] }); put("hand-three", t.withEnergy(s, 1)); }
{ const s = t.fight(["beam", "sunrise", "fold", "still", "swoop", "fold", "fold", "beam"], { room: "1_steps", hp: 64, lit: 2, foes: [3] }); put("hand-win", t.withEnergy(s, 2)); }
{ const deck = ["beam", "fold", "beam", "dust", "swoop", "comet", "third", "kiln", "dance", "fold", "beam", "wall", "swarm+", "sunrise"]; put("hand-fight", t.withEnergy(t.fight(deck, { room: "1_pier", hp: 50, lit: 1, foes: [70, 60] }), 3)); }
