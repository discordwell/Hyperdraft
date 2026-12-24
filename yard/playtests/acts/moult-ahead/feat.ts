// feat.ts: what a fight looks like, as numbers, from where the foes' turn has ended: only what is on the screen. feats(YARD, game) gives the reader.
import { existsSync, readFileSync } from "node:fs";
export const DENSE = 112, SPARSE = 80;
export async function feats(yard: string, game: any) {
  const core = (await import(`${yard}/packages/core/src/index.ts`)) as any;
  const W = (await import(`${yard}/games/moult/players/worth.ts`)) as any, { MOULT } = (await import(`${yard}/games/moult/mechanics/kinds.ts`)) as any, M = (await import(`${yard}/games/moult/mechanics/moult.ts`)) as any, B = (await import(`${yard}/games/moult/mechanics/beasts.ts`)) as any;
  const { enemyDef, opsIn } = core;
  const C = game.content, ids = new Map<string, number>();
  // The nets know each thing by its place in ids.json, as they were taught (build f2b15f751). On a build with other cards or foes those they know keep their places, and the new ones come after, unknown to them.
  const kept = new URL("ids.json", import.meta.url);
  // Without the file every name after the first new one is read as its neighbour, and it still plays: 21 of 40 for 26 (2026-12-24). TEACH: names are given anew, for a net about to be taught.
  if (!existsSync(kept) && process.env.TEACH === undefined) throw new Error("feat.ts: ids.json is missing, and the nets do not know what they read without it");
  if (existsSync(kept)) for (const k of JSON.parse(readFileSync(kept, "utf8")) as string[]) ids.set(k, ids.size);
  const id = (k: string): void => { if (!ids.has(k)) ids.set(k, ids.size); };
  for (const e of Object.values(C.enemies) as any[]) { id(`foe ${e.id}`); for (const a of e.pattern.actions) id(`does ${e.id} ${a.id}`); }
  for (const r of Object.keys(C.relics)) id(`relic ${r}`);
  for (const c of Object.values(C.cards) as any[]) if (c.type === "habit") { id(`habit ${c.id}0`); id(`habit ${c.id}1`); }
  for (const c of Object.keys(C.cases)) id(`case ${c}`);
  for (const c of Object.values(C.cards) as any[]) if (c.favor !== true) { id(`card ${c.id}0`); id(`card ${c.id}1`); }
  // What each beast counts for itself (how deep its pit is, whether the next hit misses, what it has fastened to): a name for each number of each beast.
  for (const e of Object.values(C.enemies) as any[]) { for (let k = 0; k <= 8; k++) id(`count ${e.id} ${k}`); for (const w of ["in", "done", "flat"]) id(`${w} ${e.id}`); }
  const num = (a: any): number => (typeof a === "number" ? a : (a.base ?? 0) + (a.per ?? 0) * 3);
  const hits = new WeakMap<object, Map<string, { n: number; t: number }[]>>();
  const hitsOf = (def: any, move: string): { n: number; t: number }[] => {
    let by = hits.get(def); if (by === undefined) hits.set(def, (by = new Map()));
    let h = by.get(move);
    if (h === undefined) { const a = def.pattern.actions.find((x: any) => x.id === move); by.set(move, (h = a === undefined ? [] : opsIn(a.effect).flatMap((op: any) => (op.op === "attack" ? [{ n: num(op.amount), t: num(op.times) }] : [])))); }
    return h;
  };
  /** The state read into x (dense) and into sp (the numbers of what is there); gives how many of those. */
  function read(es: any, x: Float32Array, sp: Int32Array): number {
    x.fill(0);
    let n = 0, i = 0;
    const s = es.enc.mech[MOULT], p = es.enc.player, st = p.statuses, run = es.run, hp = Math.max(0, run.hp), shell = p.block, holds = M.holdsNow(s), boss = es.enc.tier === "boss";
    const put = (k: string): void => { const j = ids.get(k); if (j !== undefined && n < SPARSE) sp[n++] = j; };
    const a = (v: number): void => { x[i++] = v > 5 ? 5 : v < -5 ? -5 : v; };
    a(hp / 70); a(hp / run.maxHp); a(run.maxHp / 70); a(hp < 12 ? 1 - hp / 12 : 0); a(shell / 30); a(shell / Math.max(1, holds)); a(holds / 50); a(st.grit / 15); a(Math.min(st.grit, 8) / 8); a(Math.sqrt(Math.max(0, st.grit)) / 4);
    a(Math.floor(((s.wet ? 1 : 2) * shell) / 5) / 12); a(Math.max(0, s.lost - s.spared) / 3); a(shell === 0 ? 1 : 0); a(s.cast / 30); a((s.stand?.hp ?? 0) / 30); a(s.slip / 3); a(s.eyes / 20 + (s.eyesHalf?.length ?? 0)); a((s.decoys?.length ?? 0) / 2);
    a(st.exposed / 3); a(st.shaken / 3); a(st.bleeding / 5); a(es.enc.turn / 10); a(Math.max(0, es.enc.turn - (boss ? 12 : 5)) / 6); a(s.moults / 5); a((s.beasts?.glued.length ?? 0) / 3); a((s.held?.length ?? 0) + s.grips.length); a((es.enc.rack ?? []).length / 3); a(s.most == null ? 0 : 1);
    a((s.beasts?.fewer ?? 0) / 2); a((s.early?.more ?? 0) / 2);
    // Her deck: a turn of it, what is in play, and what the next hand comes from.
    const r = W.deckRates(es); a(r.d / 30); a(r.h / 5); a(r.b / 20);
    let hd = 0, hh = 0, hb = 0, he = 0; for (const u of es.enc.piles.habits) { const c = run.deck[u], q = W.cardRates(C.cards[c.card], c.tier > 0); hd += q.d; hh += q.h; hb += q.b; he += q.e; put(`habit ${c.card}${c.tier > 0 ? 1 : 0}`); }
    a(hd / 15); a(hh / 3); a(hb / 15); a(he / 3);
    // As a fight opens the hand is dealt already: it counts with the pile it came from, so the row says what the deck is and not what was drawn.
    const hand = es.enc.piles.hand.map((h: any) => h.uid), pile = hand.length > 0 ? [...es.enc.piles.unseen, ...hand] : es.enc.piles.unseen.length > 0 ? es.enc.piles.unseen : es.enc.piles.discard; let ud = 0, uh = 0, ub = 0, ue = 0, uc = 0, uj = 0;
    for (const u of pile) { const c = run.deck[u]; if (c === undefined) continue; const def = C.cards[c.card]; if (def.type === "junk") { uj++; continue; } const q = W.cardRates(def, c.tier > 0); if (def.type === "habit") ue += 1; else { ud += q.d; uh += q.h; ub += q.b; ue += q.e; } uc += q.cost; }
    const k = 5 / Math.max(5, pile.length); a((ud * k) / 40); a((uh * k) / 6); a((ub * k) / 25); a((ue * k) / 3); a((uc * k) / 6); a((uj * k) / 2); a((es.enc.piles.unseen.length + hand.length) / 15); a((es.enc.piles.unseen.length + hand.length + es.enc.piles.discard.length) / 20); a(es.enc.piles.exhausted.length / 8);
    // Them.
    const foes = es.enc.enemies.slice().sort((e: any, f: any) => f.hp - e.hp); let all = 0, blow = 0, most = 0, threat = 0; const each: number[][] = [];
    for (const e of foes) {
      const def = enemyDef(C, e.enemy), mine = s.beasts?.foes[e.uid], data = def.mech?.[MOULT], g = e.statuses.grit; put(`foe ${e.enemy}`);
      let now = 0, then = 0;
      const come = (move: string): number => { let v = 0; for (const h of hitsOf(def, move)) v += (h.n + g + (data?.grows?.[move] ?? 0) * (mine?.made[move] ?? 0)) * h.t; return v; };
      if (e.intent !== null && !e.intent.hesitate) { put(`does ${e.enemy} ${e.intent.action}`); now = come(e.intent.action) * (e.statuses.shaken > 0 ? 0.67 : 1); }
      if (def.pattern.then.kind === "cycle") { const o = def.pattern.then.order, j = e.cursor.taken - def.pattern.opener.length; const m = j < 0 ? def.pattern.opener[e.cursor.taken] : o[j % o.length]; if (m !== undefined) then = come(m); }
      const t = W.threat(es, e, s); all += e.hp + e.block; blow += now; most = Math.max(most, now); threat += t;
      each.push([e.hp / 150, Math.min(e.hp, 40) / 40, e.block / 30, g / 10, e.statuses.exposed / 3, e.statuses.shaken / 3, e.statuses.bleeding / 6, t / 20, now / 25, then / 25, (mine?.n ?? 0) / 10, mine?.in === true ? 1 : 0, mine?.done === true ? 1 : 0]);
    }
    const past = Math.max(0, blow - shell - (s.stand?.hp ?? 0));
    a(foes.length / 4); a(all / 200); a(Math.min(all, 60) / 60); a(blow / 30); a(most / 30); a(threat / 30); a(past / 30); a((hp - past) / 40); a(past >= hp ? 1 : 0); a(Math.min(shell, blow) / 30);
    const might = st.grit, deals = Math.max(3, r.d + hd + might * (r.h + hh)); a(all / deals / 8); a(Math.min(1.5, all / deals)); a(deals / 60); a((Math.max(0, threat - 0.8 * (r.b + hb)) * (all / deals)) / 60);
    const l = W.lookAhead(es); a(l.turns / 10); a(l.loss / 60); a((hp - l.loss) / 60); a(1 / (1 + Math.exp(-(hp - l.loss) / 10))); a(W.worthOf(es, { death: 90, boss }) / 90);
    const next = es.enc.waves.filter((w: any) => w.came === 0).length; a(next); a(es.enc.tier === "elite" ? 1 : 0); a(boss ? 1 : 0); a(run.act === 2 ? 1 : 0); a(run.act === 3 ? 1 : 0); a(boss || es.enc.tier === "elite" ? B.stillToCome(es).reduce((q: number, c: any) => q + c.hp, 0) / 100 : 0);
    for (let f = 0; f < 2; f++) { const e = each[f]; if (e === undefined) { i += 13; continue; } for (const v of e) a(v); }
    a(hand.length > 0 ? 1 : 0);
    // Added later, behind the rest, so that rows written before still read right.
    for (let f = 0; f < 2; f++) { const mine = foes[f] === undefined ? undefined : s.beasts?.foes[foes[f].uid]; if (mine === undefined) { i += 3; continue; } let made = 0; for (const k in mine.made) made += mine.made[k]; a(mine.n / 50); a((mine.more ?? 0) / 10); a(made / 6); }
    a(es.enc.delayed.length / 3); a(shell / 60); a(st.grit / 60); a((s.beasts?.loy?.at ?? 0) / 4); a((s.beasts?.loy?.left ?? 0) / 150);
    for (let f = 0; f < 3; f++) { const e = foes[f], mine = e === undefined ? undefined : s.beasts?.foes[e.uid]; if (mine === undefined) continue; put(`count ${e.enemy} ${Math.max(0, Math.min(8, mine.n))}`); if (mine.in) put(`in ${e.enemy}`); if (mine.done) put(`done ${e.enemy}`); if (mine.flat) put(`flat ${e.enemy}`); }
    if (i > DENSE) throw new Error(`feat: ${i} numbers`); if (process.env.FEATN) { console.log('numbers', i, 'ids', ids.size); delete process.env.FEATN; }
    put(`case ${es.enc.caseId}`); for (const q of run.relics) put(`relic ${q}`);
    for (const where of [es.enc.piles.unseen, hand, es.enc.piles.discard]) for (const u of where) { const c = run.deck[u]; if (c !== undefined) put(`card ${c.card}${c.tier > 0 ? 1 : 0}`); }
    return n;
  }
  return { read, size: ids.size, names: [...ids.keys()] };
}
