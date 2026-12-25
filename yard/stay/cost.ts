import { deck, open, game, alive, inFight, turnOf } from "./lib.ts";
import { legalActions, step } from "../packages/core/src/index.ts";
import { FIGHTS } from "../games/only-skating/content/keys.ts";
const S = ["ollie", "ollie", "ollie", "ollie_180", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless", "pebble"];
const best: Record<string, string[]> = {};
for (const [k, f] of Object.entries<any>(FIGHTS)) {
  if (f.tier === "boss" || f.act > 3) continue;
  const s0: any = open(deck({ name: "a", act: f.act, cards: S, hp: 900, maxHp: 900 }), k, 0);
  for (const kind of new Set(alive(s0).map((e: any) => e.enemy))) {
    const run = (braces: number): number[] => {
      let s: any = structuredClone(s0); let one = false;
      s.screen.enc.enemies = s.screen.enc.enemies.filter((e: any) => e.enemy === kind && !one && (one = true)); s.screen.enc.waves = []; for (const e of s.screen.enc.enemies) { e.hp = 9000; e.maxHp = 9000; }
      const out: number[] = [];
      for (let t = 0; t < 9 && inFight(s); t++) {
        s = structuredClone(s); const q = s.screen.enc.piles, all = [...q.hand.map((h: any) => h.uid), ...q.window, ...q.unseen, ...q.discard], like = q.hand[0];
        const want = ["ollie", "five_o", ...Array(braces).fill("brace")], take: any[] = [];
        for (const w of want) { const u = all.find((u: any) => s.run.deck[u].card === w && !take.includes(u)); if (u !== undefined) take.push(u); }
        q.hand = take.map((uid) => ({ ...(q.hand.find((h: any) => h.uid === uid) ?? like), uid })); q.window = []; q.unseen = []; q.discard = all.filter((u: any) => !take.includes(u)); s.screen.enc.player.energy = 4;
        const h = s.run.hp;
        for (const u of [...take].reverse()) { const a = legalActions(game, s).map((l: any) => l.action).find((x: any) => x.t === "play" && x.card === u); if (a) { const r = step(game, s, a); if (r.ok) s = r.state; } if (!inFight(s)) break; }
        if (inFight(s)) { const L = legalActions(game, s).map((l: any) => l.action).filter((a: any) => a.t === "endTurn"); const a = L.find((x: any) => x.payload.startsWith("land")) ?? L[0]; if (!a) break; const r = step(game, s, a); if (!r.ok) break; s = r.state; }
        out.push(h - s.run.hp);
      }
      return out;
    };
    const a = run(0), b = run(2);
    console.log(`${k} ${kind} no Block ${a.join(" ")} = ${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1)} | two Braces ${b.join(" ")} = ${(b.reduce((x, y) => x + y, 0) / b.length).toFixed(1)}`);
  }
}
