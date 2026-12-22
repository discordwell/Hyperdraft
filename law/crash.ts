import { legalActions, step } from "~/wt/engine/yard/packages/core/src/index.ts";
import { fightOf, read } from "~/wt/engine/yard/games/pelagic/test/helpers/fight.ts";
import { game } from "~/wt/engine/yard/games/pelagic/content/index.ts";
import { FIGHTS } from "~/wt/engine/yard/games/pelagic/content/keys.ts";
import { cardOf } from "~/wt/engine/yard/games/pelagic/mechanics/fall/data.ts";
import { fallOf } from "~/wt/engine/yard/games/pelagic/mechanics/state.ts";
const G: any = game; const FIRST = Number(process.env.FIRST), N = Number(process.env.N ?? 1);
const dice = (seed: number) => { let x = seed | 0; return (n: number) => { x = (x + 0x6d2b79f5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }; };
const CARDS = Object.keys(G.content.cards).filter((k) => cardOf(G, k) !== null && !/^(source_(glow|drift|heat)|kit_|kin_)/.test(k) && (process.env.NOCOEL !== "1" || k !== "coelacanth")); const KEEPS = Object.keys(G.content.relics);
let fights = 0, crashes = 0, slow = 0;
for (let seed = FIRST; seed < FIRST + N; seed++) {
  const roll = dice(seed), pick = (xs: any) => xs[roll(xs.length)];
  const deck = [0, 1, 2, 0, 1, 2].map((i) => `source_${["glow", "drift", "heat"][i]}`).concat(Array.from({ length: 16 }, () => pick(CARDS)));
  const fight: any = pick(FIGHTS); const keeps = [...new Set(Array.from({ length: roll(3) }, () => pick(KEEPS)))] as any;
  let s: any = fightOf(G, fight.key.replaceAll("-", "_"), deck, { seed: seed + 1, act: fight.act, hp: 150, keepsakes: keeps, practised: deck.map((_: any, i: number) => i).filter(() => roll(3) === 0) });
  fights++;
  for (let i = 0; i < 120 && s.screen.screen === "encounter"; i++) {
    const es: any = read(G, s); if (roll(2) === 0) (fallOf(es) as any).mana.any += 2;
    const legal: any[] = legalActions(G, s); const plays = legal.filter((l) => l.action.t !== "endTurn"); const a = plays.length && roll(6) > 0 ? pick(plays) : pick(legal);
    const before = JSON.stringify(s); const t0 = performance.now();
    try { const r: any = step(G, s, a.action, { events: true }); s = r.state; if (performance.now() - t0 > 200) { slow++; console.log("slow", seed, i, a.key, Math.round(performance.now() - t0)); } }
    catch (e: any) { crashes++; const b = JSON.parse(before); const f: any = fallOf(read(G, b)); const name = (u: number) => b.run.deck[u].card + (b.run.deck[u].tier ? "+" : ""); console.log("CRASH", seed, i, a.key, a.action.card ? name(a.action.card) : "", e.message, "| floor", f.followers.map((x: any) => `${x.key}${x.tier ? "+" : ""} ${x.power}/${x.toughness}g${x.growth}${x.young ? "y" : ""}`).join(", "), "| kept", f.kept.map((k: any) => k.key + (k.tier ? "+" : "")).join(","), "| keeps", keeps.join(","), "| fall", f.fall, "| spent", (read(G, b) as any).enc.piles.discard.map(name).join(",")); if (process.env.SAVE) (await import("node:fs")).writeFileSync(process.env.SAVE, JSON.stringify({ state: b, action: a.action })); break; }
  }
}
console.log({ fights, crashes, slow });
