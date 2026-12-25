import { step, observe, legalAction } from "../packages/core/src/index.ts";
import { publicModel } from "../packages/sim/src/index.ts";
import { playerNamed } from "../games/only-skating/players/proof.ts";
import { open, inFight, deck, game as G } from "./lib.ts";
import { runWith } from "./with.ts";
const START = ["ollie", "ollie", "ollie", "ollie_180", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless", "pebble"];
const bot: any = playerNamed("free"); bot.reset();
let s: any = open(runWith(deck({ name: "s", act: 1, hp: 62, maxHp: 70, coin: 90, cards: START }), ["long_ride_home"], [], []), "a1-again", 0, G);
while (inFight(s)) { const k = bot.decide(observe(G, s), publicModel(G, s)).key, r: any = step(G, s, legalAction(G, s, k)!.action, { events: true }); s = r.state; if (!inFight(s)) for (const e of r.events) console.log(JSON.stringify(e).slice(0, 5000)); }
