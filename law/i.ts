// More of what two rules do together, in-build cards.
import { W, law, all } from "./w.ts";
import { fallIn, read, endTurn, edit } from "~/wt/engine/yard/games/pelagic/test/helpers/fight.ts";
import { withHunt, stage, strike, rake, eat, wait, toldIn, foeAt } from "~/wt/engine/yard/games/pelagic/test/helpers/hunt.ts";
import { game } from "~/wt/engine/yard/games/pelagic/content/index.ts";
const run = (g: any, s: any, p: string) => { const r = endTurn(g, s, p); return { s: r.state, told: toldIn(r.events) as any[], hp: s.run.hp - r.state.run.hp }; };
// Sting on hers: sinks at her turn start count as this turn
law("2 a follower sunk by its Sting as the turn starts counts as sunk this turn (Settle draws)", ["nip"], () => { const w = new W({ floor: ["fry"], hand: ["settle"], deck: ["krill", "scraps", "nip"] }); w.s.followers[0]!.stung = 1; w.end(); w.cast("settle"); return w.hand.filter((x) => x === "nip"); });
law("2 King Crab hears it", 2, () => { const w = new W({ floor: ["king-crab", "fry"] }); w.s.followers[1]!.stung = 1; const d = w.dealt; w.end(); return w.dealt - d; });
// hurt twice: lines of a sinking follower still happen
law("3 Eelpout sinks as the seventh: vents 2 with the food it left", 6, () => { const w = new W({ floor: ["eelpout", ...Array(5).fill("wreckfish")], hand: ["wreckfish"], food: 0 }).cast("wreckfish"); return w.dealt; });
law("4 the seventh sinks itself: does its joining first (Kitefin smallest among giants)", [2, 1], () => { const w = new W({ floor: Array(6).fill("wreckfish^2"), hand: ["kitefin-shark"], fight: { mysunk: 2 } }).cast("kitefin-shark"); return [w.dealt, w.spent.length]; });
law("4 Herring Ball seventh: 2 fry join, 3 make room", ["herring-ball 2/5", 6], () => { const w = new W({ floor: Array(6).fill("wreckfish"), hand: ["herring-ball"] }).cast("herring-ball"); return [w.floor.find((x) => x.startsWith("herr")), w.floor.length]; });
// Through strike whose first guard goes back to the hand
law("5 Rise told and guard told: only one", "refused", () => { const w = new W({ floor: ["glass-shrimp"] }); try { w.end([["glass-shrimp", "r>h"]]); return "took"; } catch { return "refused"; } });
law("6 rise: tapped by nothing; lifts growth away", ["glass-shrimp 1/2"], () => { const w = new W({ floor: ["glass-shrimp^3"] }); w.end([["glass-shrimp", "r"]]); w.cast("glass-shrimp"); return w.floor; });
law("6 lanternfish keeps +1 each lift", ["lanternfish 3/3"], () => { const w = new W({ floor: ["lanternfish"] }); w.end([["lanternfish", "r"]]); w.cast("lanternfish"); w.end([["lanternfish", "r"]]); w.cast("lanternfish"); return w.floor; });
law("6 sea cucumber keeps its growth through the spent pile", ["sea-cucumber 4/6"], () => { const w = new W({ floor: ["sea-cucumber^4"], hand: ["cannonball", "old-bones"] }).cast("cannonball", { name: ["sea-cucumber"] }).cast("old-bones", { name: ["sea-cucumber"] }).cast("sea-cucumber"); return w.floor; });
// mark timing: Mauve Stinger guard vs hunter's two strikes, and hunter strikes on
law("7 hunter Stung mid-strike does not fall till next hunt turn", 0, () => { const G = withHunt(all, { health: 1, turns: [[wait], [strike(2), strike(2)]] }); const s = stage(G, { floor: [{ key: "mauve_stinger", power: 1, toughness: 9 }] }); return 1 - foeAt(G, run(G, s, "1:g>h").s, 0)!.hp; });
law("5 Rockfish guard fells the hunter with a strike still to come: won, no health lost", ["won", 0], () => { const G = withHunt(all, { health: 1, turns: [[wait], [strike(2), strike(9)]] }); const r = run(G, stage(G, { floor: [{ key: "rockfish", power: 2, toughness: 9 }] }), "1:g>h"); return [r.s.screen.screen === "encounter" ? "not" : "won", r.hp]; });
law("9 Rake sinks a Mauve Stinger: is it 'hit'? (a Rake is no strike that meets it)", 0, () => { const G = withHunt(all, { turns: [[wait], [rake(2)]] }); const s = stage(G, { floor: [{ key: "mauve_stinger", power: 1, toughness: 9 }] }); return fallIn(G, run(G, s, "").s).foes[String(foeAt(G, s, 0)!.uid)]!.stung; });
law("9 Rake: Rockfish hits back? not a strike", 0, () => { const G = withHunt(all, { turns: [[wait], [rake(2)]] }); const s = stage(G, { floor: [{ key: "rockfish", power: 1, toughness: 9 }] }); return 200 - foeAt(G, run(G, s, "").s, 0)!.hp; });
law("8 ink after stones etc: inked once", "refused", () => { const w = new W({ hand: ["krill", "krill", "nip"] }).ink("krill"); try { w.ink("krill", "nip:h"); return "took"; } catch { return "refused"; } });
law("9 source back/again: octopus garden etc; squat+ relays", 1, () => { const w = new W({ hand: ["squat-lobster+", "cannonball"], sources: ["source-heat"] }).cast("squat-lobster+", { name: ["source-heat"] }); w.cast("cannonball", { name: ["squat-lobster"] }); return w.sources; });
law("6 Snipe Eel leaves on rejoin: fry with its growth", ["argonaut 2/3", "fry 3/3", "snipe-eel 2/2"], () => { const w = new W({ floor: ["snipe-eel^2"], hand: ["argonaut"] }).cast("argonaut"); return w.floor.sort(); });
law("5 strike now: kin Dazzled does not block", 3, () => { const w = new W({ floor: ["kitefin-shark"], kin: ["kin-squid-3"], hand: ["bomber-worm", "moray"] }).cast("bomber-worm", { at: "kin-squid-3" }); w.cast("moray"); return w.dealt; });
law("5 Moray strikes with a young one: 1/1", 1, () => { const w = new W({ hand: ["wreckfish", "moray"] }).cast("wreckfish", { young: true }).cast("moray"); return w.dealt; });
law("2 joining Quick fry from Spawning Run+ can strike", 2, () => { const w = new W({ hand: ["spawning-run+"] }).cast("spawning-run+"); w.end([["fry", "s"], ["fry", "s"]]); return w.dealt; });
law("6 plain Argonaut names a fry; practised takes each that costs less: a fry costs nothing", [1 + 2, 1 + 2], () => [new W({ floor: ["sea-lily", "fry"], hand: ["argonaut"] }).cast("argonaut", { name: ["fry"] }).food, (() => { const w = new W({ floor: ["fry"], hand: ["argonaut+"] }).cast("argonaut+"); return w.s.ledger.turn.joined + 1; })()]);
