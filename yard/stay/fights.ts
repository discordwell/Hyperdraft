import { game, deck, open } from "./lib.ts";
import { FIGHTS, fight } from "../games/only-skating/content/keys.ts";
const run = deck({ name: "a", act: 1, cards: ["ollie","ollie","ollie","ollie_180","ollie_flip","brace","brace","five_o","nose_grab","boneless","pebble"] });
for (const [k, f] of Object.entries<any>(FIGHTS)) {
  const c: any = (game.content.cases as any)[fight(k)];
  const w = (xs: any) => (xs ?? []).map((x: any) => `${x.enemy ?? x}`).join(",");
  let s: any; try { s = open(run, k, 0); } catch (e) { console.log(k, "ERR"); continue; }
  const es = s.screen.enc?.enemies.map((e: any) => `${e.enemy}:${e.hp}`).join(" ");
  console.log(k, f.tier, "|", es, "|", (c.waves ?? []).map((x: any) => w(x.enemies)).join(" / "));
}
