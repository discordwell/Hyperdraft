import { W, law, all } from "./w.ts";
import { fightOf, read, endTurn, edit, fallIn } from "~/wt/engine/yard/games/pelagic/test/helpers/fight.ts";
import { game } from "~/wt/engine/yard/games/pelagic/content/index.ts";
import { cardOf } from "~/wt/engine/yard/games/pelagic/mechanics/fall/data.ts";
import { ahead } from "~/wt/engine/yard/games/pelagic/mechanics/fall/ahead.ts";
const src = ["source_glow", "source_drift", "source_heat"];
law("2 later turns: a source and a play while the deck has one", 0, () => { let bad = 0; for (let i = 1; i <= 200; i++) { let s = fightOf(game, "a1_first_fangs", [...src, ...src, "krill", "nip", "rockfish", "grouper", "scraps", "settle", "goatfish", "moray", "sinking", "undertow"], { seed: i, hp: 80 }); for (let t = 0; t < 4; t++) { s = edit(game, s, (es: any) => { es.enc.piles.exhausted.push(...es.enc.piles.hand.map((h: any) => h.uid)); es.enc.piles.hand = []; es.run.hp = 80; }); s = endTurn(game, s).state; const P: any = read(game, s).enc.piles; const isS = (u: any) => cardOf(game, (s.run.deck as any)[u].card)!.kind === "source"; const h = P.hand.map((x: any) => isS(x.uid)), d = [...P.window, ...P.unseen].map(isS); if ((!h.includes(true) && d.includes(true)) || (!h.includes(false) && d.includes(false))) bad++; } } return bad; });
// what of a play the log and the forecast leave out
const T = (n: string, f: () => W) => { const w = f(); console.log(`${n}\n  ahead: ${w.said.told.map((t: any) => t.ev + t.n).join(" ")}\n  log: ${w.log.filter((x) => x).join(" / ")}\n  floor: ${w.floor.join(", ")}`); };
T("splitting star 2/2 grown 2 acts", () => new W({ floor: ["splitting-star^2"] }, game).act("splitting-star"));
T("cleaner shrimp on rockfish", () => new W({ floor: ["rockfish"], hand: ["cleaner-shrimp"] }, game).cast("cleaner-shrimp"));
T("jet away, empty floor", () => new W({ hand: ["jet-away"] }, game).cast("jet-away"));
T("dim water", () => new W({ floor: ["rockfish"], hand: ["dim-water"] }, game).cast("dim-water"));
T("flapjack", () => new W({ hand: ["flapjack-octopus"] }, game).cast("flapjack-octopus"));
T("old bones", () => new W({ hand: ["old-bones"], spent: ["krill"] }, game).cast("old-bones", { name: ["krill"] }));
// END after jet away: is the miss told
T("jet away then END", () => new W({ hand: ["jet-away"] }, game).cast("jet-away").end());
// ahead on the Coelacanth
{ const w = new W({ floor: [...Array(3).fill("coelacanth+"), ...Array(3).fill("rockfish")], hand: ["herring-ball"], fight: { mysunk: 3 } }, game); try { const a = ahead(game, w.state, { t: "play", card: w.es.enc.piles.hand[0]!.uid, target: null } as any); console.log("ahead", a?.told.length); } catch (e: any) { console.log("ahead throws:", e.message); } }
// one coelacanth+ alone, nothing planted but sinkings: how it comes to three
{ const w = new W({ floor: ["fry", "fry", "fry", "fry", "fry", "fry"], hand: ["down-they-go", "coelacanth+", "spawn-and-die", "spawn-and-die", "herring-ball", "spawning-run", "spawning-run", "herring-ball", "herring-ball"], deck: ["nip", "nip", "nip", "nip", "nip", "nip"] }, game);
  const o = (n: string, f: () => any) => { try { f(); console.log(" ", n, "->", w.floor.join(", "), "| sunk this fight", w.s.ledger.fight.mysunk); return true; } catch (e: any) { console.log(" ", n, "THROWS", e.message); return false; } };
  o("Down They Go on four fry", () => w.cast("down-they-go", { name: ["fry", "fry", "fry", "fry"] }));
  o("Spawn and Die on the Coelacanth (power 7)", () => w.cast("spawn-and-die", { name: ["coelacanth"] }));
  for (const c of ["spawning-run", "herring-ball", "spawning-run", "herring-ball", "herring-ball"]) o(c, () => w.cast(c)); }
