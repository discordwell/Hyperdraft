import { W, law, all } from "./w.ts";
import { fallIn, read, endTurn, edit, act, fightOf, nextFight } from "~/wt/engine/yard/games/pelagic/test/helpers/fight.ts";
import { withHunt, stage, strike, rake, eat, wait, grow, toldIn, foeAt } from "~/wt/engine/yard/games/pelagic/test/helpers/hunt.ts";
import { game } from "~/wt/engine/yard/games/pelagic/content/index.ts";
import { ahead } from "~/wt/engine/yard/games/pelagic/mechanics/fall/ahead.ts";
const run = (g: any, s: any, p: string) => { const r = endTurn(g, s, p); return { s: r.state, told: toldIn(r.events) as any[], hp: s.run.hp - r.state.run.hp }; };
// real Rake in the game: Fangtooth's turn 4
law("9 Fangtooth's Rake at a Rockfish and a Mauve Stinger: no strike meets them", [0, 0], () => { let w = new W({ hunt: "a2-fangtooth", floor: ["rockfish^9", "mauve-stinger^9"] }, game); (w.state.run as any).hp = 80; w.end(); w.end(); const d = w.dealt; const m = w.mark("hunter", "stung"); w.end(); console.log("   log:", w.log.filter(Boolean).join(" / ")); return [w.dealt - d, w.mark("hunter", "stung") - m]; });
// a kin that Calls on a turn: arrives & strikes the same turn
law("2 new kin show what they do and act this round", 2, () => { const G = withHunt(all, { turns: [[wait], [wait]], kin: { k: { power: 2, toughness: 2, moves: [[strike(2)]] } }, comes: { 2: ["k"] } }); return run(G, stage(G, {}), "").hp; });
// Shoal: real cards, with both routes: strike now then at the end
law("5 Shoal+Moray, ahead and log say", 1 + 1, () => { const w = new W({ floor: ["rockfish", "krill"], hand: ["moray"] }, game).cast("moray"); const d = w.dealt; w.end([["krill", "s"]]); console.log("   log:", w.log.filter(Boolean).join(" / ")); return w.dealt - d; });
// cards kept for the fight go back; new fight starts clean
law("9 held trick is back in the deck next fight; growth gone", [0, 0], () => { const G = withHunt(all, { health: 1, turns: [[wait], [wait]] }); let s = stage(G, { deck: ["false_bottom", ...Array(8).fill("source_glow")], floor: [{ power: 5, toughness: 5 }] }); const r = run(G, s, "1:s"); const n = nextFight(G, r.s, "test_hunt"); return [fallIn(G, n).kept.length, fallIn(G, n).followers.length]; });
// 99
law("3 a line at most 99 times (salp loops etc): hands of Sea Lily with 120 fry", 99, () => { const w = new W({ floor: ["king-crab"], hand: ["cannonball"] }); let n = 0; const g: any = all; w.s.followers[0]!.growth = 200; w.s.ledger.used = {}; w.s.followers.push({ ...structuredClone(w.s.followers[0]!), id: 150, key: "pup", card: null, joined: 9, power: 120, toughness: 1, growth: 0 } as any); (w.es.enc.piles.hand as any)[0].uid; const w2 = w; const d = w.dealt; const u = w.es.run.deck; (w.es.run.deck as any)[w.es.enc.piles.hand[0]!.uid].card = "spawn_and_die"; (w as any).take({ t: "play", card: w.es.enc.piles.hand[0]!.uid, target: null, how: "f150" }); return Object.entries(w.s.ledger.used).find(([k]) => k.startsWith("king_crab"))?.[1]; });
// look taken after END
law("3 nothing asked after END: Goatfish+ eats, dearest taken", [false, ["moray"]], () => { const w = new W({ floor: ["goatfish+"], food: 2, deck: ["nip", "moray", "krill", "scraps", "grouper"] }); w.end([["goatfish+", "e"]]); return [w.es.enc.pending !== null, w.hand.filter((x) => x === "moray")]; });
// ledger: ghost is not hit twice etc. Ink drift: a ghost guards at once
law("8 a ghost guards at once", 0, () => { const w = new W({ hand: ["settle"] }).ink("settle"); const h = w.hurt; w.end([["ghost", "g>h"]]); return w.hurt - h - 4 + 3 + 1; });
law("5 guard hits a kin back but not the hunter", 0, () => { const w = new W({ floor: ["wreckfish"] }); w.end([["wreckfish", "g>h"]]); return w.dealt; });
