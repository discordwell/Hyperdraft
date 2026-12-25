import { step, observe, legalAction } from "../packages/core/src/index.ts";
import { publicModel } from "../packages/sim/src/index.ts";
import { playerNamed } from "../games/only-skating/players/proof.ts";
import { open, inFight, turnOf, barSize, lineS, deck, game as G } from "./lib.ts";
import { runWith } from "./with.ts";
const START = ["ollie", "ollie", "ollie", "ollie_180", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless", "pebble"];
const bot: any = playerNamed("free"); bot.reset();
let s: any = open(runWith(deck({ name: "s", act: 1, hp: 62, maxHp: 70, coin: 90, cards: [...START, ...(process.argv[2] === "1" ? ["kickflip", "three_sixty", "rail_ride"] : [])] }), ["long_ride_home"], [], []), "a1-again", 0, G);
for (let n = 0; n < 200 && inFight(s); n++) { const obs = observe(G, s), k = bot.decide(obs, publicModel(G, s)).key, a: any = legalAction(G, s, k)!.action, l = lineS(s);
  console.log("T" + turnOf(s), k, "line", l.cards.map((c: any) => s.run.deck[c.uid]?.card).join(" "), "bar", JSON.stringify(l.bar), "firstWin", JSON.stringify(l.firstWin), s.screen.enc.enemies.map((e: any) => e.hp + "/" + e.block).join(" "));
  s = step(G, s, a, { events: false }).state; }
console.log(s.screen.screen, JSON.stringify(s.run.mech.line.bar), s.run.hp);
