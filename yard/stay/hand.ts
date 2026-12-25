import { deck, open, game as base, lineS, alive, inFight, barOfS, turnOf, notch } from "./lib.ts";
import { legalActions, step } from "../packages/core/src/index.ts";
// Plays by names: a script of turns, each a list of card keys and an end; the hand is put together each turn from what lies in the piles.
export function hand(told: any, key: string, script: (string[] | ((s: any) => string[]))[], o: { hp?: number; energy?: number; solo?: true; g?: any; keep?: (e: any) => boolean } = {}): any {
  const game = o.g ?? base;
  let s: any = open(deck(told), key, 0, game);
  if (o.solo) { s = structuredClone(s); const foes = s.screen.enc.enemies; foes.splice(1); s.screen.enc.waves = []; }
  if (o.keep) { s = structuredClone(s); s.screen.enc.enemies = s.screen.enc.enemies.filter(o.keep); }
  if (o.hp) for (const e of alive(s)) { e.hp = o.hp; e.maxHp = Math.max(e.maxHp, o.hp); }
  for (const row of script) {
    if (!inFight(s)) break;
    const names = [...(typeof row === "function" ? row(s) : row)];
    const p = s.screen.enc.piles;
    const did: string[] = [];
    // "=a,b,c": the hand is exactly these.
    if (names[0]?.startsWith("=")) {
      s = structuredClone(s); const q = s.screen.enc.piles, want = names.shift()!.slice(1).split(",").filter((x) => x !== "");
      const all = [...q.hand.map((h: any) => h.uid), ...q.window, ...q.unseen, ...q.discard]; const take: any[] = [];
      for (const w of want) { const u = all.find((u: any) => s.run.deck[u].card === w && !take.includes(u)); if (u === undefined) did.push(`!${w} gone`); else take.push(u); }
      const like = q.hand[0] ?? {}; q.hand = take.map((uid) => ({ ...(q.hand.find((h: any) => h.uid === uid) ?? like), uid })); q.window = []; q.unseen = []; q.discard = all.filter((u: any) => !take.includes(u));
      did.push(`<${want.join(" ")}>`);
    }
    if (o.energy) s.screen.enc.player.energy = o.energy;
    for (const n of names) {
      if (!inFight(s)) break;
      if (n.startsWith("[")) {
        const want = n.slice(1, -1), L = legalActions(game, s).map((l: any) => l.action).filter((a: any) => a.t === "endTurn");
        const a = L.find((x: any) => x.payload === want) ?? L.find((x: any) => x.payload.startsWith(want));
        if (!a) { did.push(`no ${n}`); continue; }
        const r = step(game, s, a); if (!r.ok) { did.push("refused " + n); continue; }
        did.push(n); const b = s; s = r.state;
        console.log(`T${turnOf(b)} ${did.join(" ")} | hp ${b.run.hp}>${s.run.hp} coin ${b.run.gold}>${s.run.gold} foes ${alive(b).map((e: any) => e.hp).join("/")}>${alive(s).map((e: any) => e.hp).join("/")} bar ${JSON.stringify(barOfS(b))} | for good: points ${notch(s)}, better ${Object.values(s.run.deck).filter((c: any) => c.lifetime === "run" && c.tier > 0).length}, cards ${Object.values(s.run.deck).filter((c: any) => c.lifetime === "run").length}, stamped ${lineS(s)?.company?.stamped?.length ?? "-"}, debts let go ${s.screen.enc?.mech?.["debt"]?.letGo.length ?? s.run.mech["debt"]?.letGo.length ?? 0}, held ${lineS(s)?.company?.waits?.turns ?? s.run.mech["line"]?.company?.waits?.turns ?? "-"}${inFight(s) ? "" : " END " + (s.screen.screen)}`);
        continue;
      }
      const piles = s.screen.enc.piles;
      const uid = piles.hand.map((h: any) => h.uid).find((u: any) => s.run.deck[u].card === n) ?? (() => {
        const at = (["window", "unseen", "discard"] as const).find((k) => piles[k].some((u: any) => s.run.deck[u].card === n));
        if (!at) return undefined;
        // Only for setting a table: the card is drawn as if it had come.
        const u = piles[at].find((u: any) => s.run.deck[u].card === n); s = structuredClone(s); const q = s.screen.enc.piles; q[at] = q[at].filter((x: any) => x !== u); q.hand.push({ ...(q.hand[0] ?? {}), uid: u }); did.push("(drew)"); return u;
      })();
      if (uid === undefined) { did.push(`!${n} is not there`); continue; }
      const a = legalActions(game, s).map((l: any) => l.action).find((x: any) => x.t === "play" && x.card === uid);
      if (!a) { did.push(`!${n} can't`); continue; }
      const b = s, r = step(game, s, a); if (!r.ok) { did.push(`!${n} refused`); continue; }
      s = r.state; did.push(`${n}${b.run.hp !== s.run.hp ? `(hp ${s.run.hp - b.run.hp})` : ""}${b.run.gold !== s.run.gold ? `(coin ${s.run.gold - b.run.gold})` : ""}`);
    }
  }
  return s;
}
