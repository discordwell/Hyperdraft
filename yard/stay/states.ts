// the pictures' fights: finders (waited Lunch Money), tram with the Hat, home; written to /tmp/try-stay/S.json
import { writeFileSync } from "node:fs";
import { step, legalActions } from "../packages/core/src/index.ts";
import { open, deck, game as G, lineS } from "./lib.ts";
import { runWith } from "./with.ts";
const START = ["ollie", "ollie", "ollie_180", "ollie_flip", "brace", "five_o", "nose_grab", "boneless", "kickflip"];
const go = (s: any, f: (a: any) => boolean) => { const l = legalActions(G, s).map((x: any) => x.action).find(f); return l ? (step(G, s, l, { events: false }) as any).state : s; };
const run = (parts: string[], cards: string[]) => runWith(deck({ name: "s", act: 1, hp: 62, maxHp: 70, coin: 90, cards: START }), parts, cards, []);
const ride = (s: any) => go(s, (a) => a.t === "endTurn" && a.payload === "ride"), playAny = (s: any, n: number) => { for (let i = 0; i < n; i++) s = go(s, (a) => a.t === "play"); return s; };
const out: any = {};
let s: any = open(run(["finders_keepers"], ["lunch_money", "salad_grind+"]), "a1-first-bell", 0, G);
for (let i = 0; i < 2; i++) s = ride(playAny(s, 1)); out.finders = s;
s = ride(open(run(["hat_on_the_ground", "long_ride_home"], []), "a1-again", 0, G)); s = JSON.parse(JSON.stringify(s)); for (const e of s.screen.enc.enemies) if (e.hp > 0) e.hp = 20; out.tram = playAny(s, 2);
s = open(run(["notched_deck", "stamp_of_approval"], ["cover_shot+"]), "a1-first-bell", 0, G); out.notch = playAny(s, 3);
writeFileSync("/tmp/try-stay/S.json", JSON.stringify(out));
for (const [k, x] of Object.entries(out) as any[]) console.log(k, x.screen.screen, x.screen.enc?.turn, lineS(x)?.cards.map((c: any) => x.run.deck[c.uid]?.card).join(" "), "waits", JSON.stringify(lineS(x)?.company?.waits), x.screen.enc?.piles.hand.map((h: any) => x.run.deck[h.uid].card).join(" "));
