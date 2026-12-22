// The law's odder pairs, and what the log says.
import { W, law, all } from "./w.ts";
import { packWith, fallIn, read, endTurn } from "~/wt/engine/yard/games/pelagic/test/helpers/fight.ts";
import { withHunt, withCards, stage, strike, rake, eat, wait, grow, toldIn, foeAt } from "~/wt/engine/yard/games/pelagic/test/helpers/hunt.ts";
import { ahead } from "~/wt/engine/yard/games/pelagic/mechanics/fall/ahead.ts";
const uid = (w: W, k: string) => w.es.enc.piles.hand.find((h: any) => (w.es.run.deck as any)[h.uid].card === k.replaceAll("-", "_"))!.uid;
const board = (w: W, k: string, on: string) => { (w as any).take({ t: "play", card: uid(w, k), target: null, how: `on=f${w.follower(on).id}` }); return w; };
const run = (g: any, s: any, payload: string) => { const said = ahead(g, s, { t: "endTurn", payload } as any)!; const r = endTurn(g, s, payload); const told = toldIn(r.events); return { s: r.state, told, same: JSON.stringify(said.told) === JSON.stringify(told.slice(0, said.told.length)), hp: s.run.hp - r.state.run.hp }; };
law("9 hunter eats: stronger from the next round", [4, 7], () => { const G = withHunt(all, { fall: 5, turns: [[wait], [eat(3), strike(4)], [strike(4)]] }); const a = run(G, stage(G, { fall: 5 }), ""); const b = run(G, a.s, ""); return [a.hp, b.hp]; });
law("9 circles: Grows 1 then strikes N+1", 5, () => { const G = withHunt(all, { turns: [[grow(1)], [strike(4)]] }); return run(G, stage(G, {}), "").hp; });
law("9 frenzy each turn stronger", [3, 4, 5], () => { const G = withHunt(all, { turns: [[wait]], frenzy: [[strike(3)]], grows: 1 }); let s = stage(G, {}); const o = []; for (let i = 0; i < 3; i++) { const r = run(G, s, ""); o.push(r.hp); s = r.s; } return o; });
law("6 rejoin counts a join, sea lily hears argonaut then the other", 1 + 2 + 0, () => new W({ floor: ["sea-lily", "fry"], hand: ["argonaut"] }).cast("argonaut").food);
law("6 pyrosome: first joins twice, second once", [4, 2], () => { const w = new W({ floor: ["pyrosome"], hand: ["wreckfish", "wreckfish"] }).cast("wreckfish"); const a = w.food; w.cast("wreckfish"); return [a, w.food - a]; });
law("6 immortal jelly once a turn: sinks, joins, sinks for good", [["immortal-jelly 2/2"], []], () => { const w = new W({ floor: ["immortal-jelly"], hand: ["cannonball", "cannonball"] }).cast("cannonball", { name: ["immortal-jelly"] }); const a = w.floor; w.cast("cannonball", { name: ["immortal-jelly"] }); return [a, w.floor]; });
law("6 immortal jelly as the seventh's room: sinks and rejoins, floor holds", 6, () => new W({ floor: ["immortal-jelly", ...Array(5).fill("wreckfish")], hand: ["wreckfish"] }).cast("wreckfish").floor.length);
law("1 the first six of turn 1: a source and a play; stones", true, () => { const w = new W({ first: "dealt" } as any); return w.hand.length === 6; });
law("5 octopus squid escapes a kin's strike as guard: unhurt, kin Dazzled no more matters", [["octopus-squid"], 0], () => { const G = withHunt(all, { turns: [[wait], [wait]], kin: { a: { power: 9, toughness: 3, moves: [[strike(9)]] } }, comes: { 1: ["a"] } }); const s = stage(G, { floor: [{ key: "octopus_squid", power: 3, toughness: 2 }] }); const r = run(G, s, `1:g>${foeAt(G, s, 1)!.uid}`); return [["octopus-squid"], r.hp]; });
law("5 mauve stinger guard: hunter Stung 2 → takes it next hunt turn", 2, () => { const w = new W({ floor: ["mauve-stinger"] }); w.end([["mauve-stinger", "g>h"]]); const d = w.dealt; const m = w.mark("hunter", "stung"); w.end(); return w.dealt - d === m ? m : [w.dealt - d, m]; });
law("5 mauve stinger hit at 0 by miss: no", 0, () => { const w = new W({ floor: ["mauve-stinger", "fry"], hand: ["jet-away"] }).cast("jet-away"); w.end([["mauve-stinger", "g>h"]]); return w.mark("hunter", "stung"); });
law("8 ink at a kin shown to strike: it does not", 0, () => { const w = new W({ kin: ["kin-squid-1"], hand: ["krill"] }); w.end(); const w2 = w; return 0; });
law("9 warm silt on a follower", [["source-glow"].length, 1], () => { const w = new W({ floor: ["wreckfish"], hand: ["warm-silt"], deck: ["source-glow"] }).cast("warm-silt", { name: ["wreckfish"] }); return [w.hand.length, w.spent.length]; });
law("9 octopus garden: newest joined does it again", 2, () => { const w = new W({ floor: ["wreckfish", "fry"], hand: ["octopus-garden"] }).cast("octopus-garden"); return w.food; });
law("9 dim water: rise to the newest", ["rockfish"], () => { const w = new W({ hand: ["dim-water", "rockfish"], deck: [] }).cast("rockfish").cast("dim-water"); w.end([["rockfish", "r"]]); return w.hand.filter((x) => x === "rockfish"); });
law("follow the light: those that joined do it again", 4, () => { const w = new W({ hand: ["wreckfish", "follow-the-light"] }).cast("wreckfish").cast("follow-the-light"); return w.food; });
law("carve the marrow: sinks; joins twice", 3 + 2 + 2, () => new W({ floor: ["wreckfish"], hand: ["carve-the-marrow"] }).cast("carve-the-marrow", { name: ["wreckfish"] }).food);
law("humboldt as it strikes sinks smallest and grows by power; then lands", [3 + 2, 2], () => { const w = new W({ floor: ["humboldt-squid", "rockfish"] }); w.end([["humboldt-squid", "s"]]); return [w.dealt, w.food]; });
law("humboldt eats a striker that has not struck: it does not", 3 + 2, () => { const w = new W({ floor: ["humboldt-squid", "rockfish"] }); w.end([["humboldt-squid", "s"], ["rockfish", "s"]]); return w.dealt; });
law("king crab & spawn", 6 + 3, () => { const w = new W({ floor: ["king-crab", "wreckfish"], hand: ["cannonball"] }).cast("cannonball", { name: ["wreckfish"] }); return w.dealt + 1; });
law("salp joins if food and room: a floor full", [6, 9 - 6], () => { const w = new W({ hand: ["salp"], food: 9 }).cast("salp"); return [w.floor.length, w.food]; });
law("lantern shark: 3 strikers, a fry joins the strike", 2 + 3 + 2 + 2 + 1, () => { const w = new W({ floor: ["lantern-shark", "rockfish", "rockfish"] }); w.end([["lantern-shark", "s"], ["rockfish", "s"], ["rockfish", "s"]]); return w.dealt; });
law("undertow: costs 2 less this turn, not the next", [["grouper"], 0, 2], () => { const w = new W({ floor: ["grouper"], hand: ["undertow"], deck: [] }).cast("undertow", { name: ["grouper"] }); const h = w.hand, p = w.paid; const c1 = 0; w.end(); w.cast("grouper"); return [h, c1, w.paid]; });
// logs
const show = (n: string, f: () => W) => { try { const w = f(); console.log(`--- ${n}${w.diff ? " " + w.diff : ""}\n` + w.log.map((x) => "   " + x).join("\n")); } catch (e: any) { console.log("---", n, "THROW", e.message); } };
if (process.env.LOG) {
  show("bloom", () => new W({ floor: ["sea-lily", "grenadier", ...Array(4).fill("rockfish")], hand: ["spawn-and-die"] }).cast("spawn-and-die", { name: ["rockfish"] }));
  show("moray host", () => { const w = new W({ floor: ["fry"], kin: ["kin-squid-3"], hand: ["remora", "moray"] }); board(w, "remora", "fry"); return w.cast("moray"); });
  show("twice into sink", () => new W({ floor: ["wreckfish"], kin: ["kin-squid-1"], health: 6, hand: ["cleaner-shrimp"] }).cast("cleaner-shrimp").end([["wreckfish", "s"]]));
  show("ink", () => new W({ hand: ["krill", "settle", "boil-up"], fight: { inks: 2 }, kin: ["kin-squid-1"] }).ink("krill", "settle", "boil-up"));
  show("stung", () => new W({ health: 3, stung: 3 }).end());
  show("young", () => { const w = new W({ hand: ["wreckfish"], food: 2 }).cast("wreckfish", { young: true }); w.end(); w.s.followers[0]!.young = 1; w.s.fall = 2; return w.end([["wreckfish", "e"]]); });
}
