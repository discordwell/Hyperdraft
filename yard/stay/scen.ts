import { appendFileSync, readFileSync } from "node:fs";
import { deck, open, play, toWin, turnOf, lost, inFight, alive, toCome, foesLeft, value, lineS, barOfS, barSize, notch } from "./lib.ts";
import type { Eval, Told } from "./lib.ts";
const S = ["ollie", "ollie", "ollie", "ollie_180", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless", "pebble"];
const S2 = ["ollie", "ollie_180+", "ollie_flip", "brace", "brace", "five_o", "nose_grab", "boneless+", "pebble"];
const A2 = [...S2, "long_rail", "kickflip", "rail_ride", "three_sixty+", "mixtape", "hang_on"];
const A3 = [...S2.filter((c) => c !== "ollie"), "long_rail+", "kickflip+", "rail_ride", "three_sixty+", "mixtape", "hang_on+", "double_flip+", "manual+", "frontside_180+", "crooked_grind+"];
const trick = (s: any) => lineS(s)?.spot?.trick?.won ?? 0;
const debtLet = (s: any): number => (s.screen.screen === "encounter" ? s.screen.enc.mech?.["debt"]?.letGo.length : s.run.mech["debt"].letGo.length) ?? 0;
const fixed = (s: any) => Object.values(s.run.deck).filter((c: any) => c.lifetime === "run" && c.tier > 0).length;
const line = (s: any) => (s.screen.screen === "encounter" ? lineS(s) : s.run.mech["line"]) ?? {};
type Sc = { told: Told; fights: string[]; x: (s: any) => number; coin: number; hp?: number; warm?: (s: any) => number; T?: number; note?: string; deal?: string; goal?: (s: any) => boolean; may?: (s: any, a: any) => boolean; ends?: (s: any, f: any) => boolean; once?: true };
const playing = (s: any, a: any, key: string): boolean => a.t === "play" && s.run.deck[a.card].card === key;
const used = (key: string) => (s: any): boolean => s.screen.screen === "encounter" && s.screen.enc.piles.exhausted?.some((u: any) => s.run.deck[u]?.card === key);
const kinds = (s: any): number => Object.values(barOfS(s)).filter((n: any) => n > 0).length;
const spotDone = (s: any): boolean => lineS(s)?.spot?.trick?.state !== "open";
const inLine = (s: any, key: string): boolean => (lineS(s)?.cards ?? []).some((c: any) => c.key === key);
const told = (cards: string[], more: Partial<Told> = {}): Told => ({ name: "d", cards, act: 1, hp: 62, maxHp: 70, coin: 90, ...more });
const barHave = (s: any): number => barSize(barOfS(s));
export const SC: Record<string, Sc> = {
  salad: { told: told([...A2, "salad_grind+"], { act: 2, hp: 45 }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: () => 0, coin: 0.5, warm: (s) => 0.6 * new Set(Object.entries(barOfS(s)).filter(([, n]) => (n as number) > 0).map(([k]) => k)).size, goal: used("salad_grind"), may: (s, a) => !playing(s, a, "salad_grind") || kinds(s) >= 4 || (kinds(s) >= 3 && turnOf(s) >= 6) || turnOf(s) >= 8 },
  salad1: { told: told([...S, "salad_grind"], { hp: 45 }), fights: ["a1-pilgrims", "a1-hung", "a1-again", "a1-label"], x: () => 0, coin: 0.5, goal: used("salad_grind") },
  photo: { told: told([...A2, "photo_incentive+"], { act: 2 }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: () => 0, coin: 1, warm: (s) => 1.2 * barHave(s), goal: used("photo_incentive"), may: (s, a) => !playing(s, a, "photo_incentive") || barHave(s) >= 12 || (barHave(s) >= 8 && turnOf(s) >= 6) || turnOf(s) >= 8 },
  photo1: { told: told([...S, "photo_incentive"]), fights: ["a1-pilgrims", "a1-hung", "a1-again", "a1-label"], x: () => 0, coin: 1, warm: (s) => barHave(s), goal: used("photo_incentive"), may: (s, a) => !playing(s, a, "photo_incentive") || kinds(s) >= 4 || (kinds(s) >= 3 && turnOf(s) >= 6) || turnOf(s) >= 8 },
  cover: { told: told([...A3.filter((c) => c !== "crooked_grind+" && c !== "double_flip+"), "cover_shot+", "five_forty+", "carve+"], { act: 3 }), fights: ["a3-first-brooms", "a3-first-play", "a3-next", "a3-seen"], x: () => 0, coin: 1, warm: (s) => 2 * barOfS(s).spin, may: (s, a) => !playing(s, a, "cover_shot") || barOfS(s).spin >= 3 },
  coverbase: { told: told([...A2, "cover_shot", "five_forty+", "carve"], { act: 2 }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: () => 0, coin: 1, warm: (s) => 2 * barOfS(s).spin, may: (s, a) => !playing(s, a, "cover_shot") || barOfS(s).spin >= 3 },
  lunch: { told: told([...A2, "lunch_money"], { act: 2 }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: () => 0, coin: 1, ends: (s, f) => s.run.gold - f.run.gold >= 30 },
  whip: { told: told([...A2, "whiplash_claim+", "primo", "kitchen_sink"], { act: 2 }), fights: ["a2-ring", "a2-trench"], x: () => 0, coin: 1, hp: 0.6 },
  high: { told: told([...A2, "high_five+", "pop_shove_it"], { act: 2 }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: (s) => 50 * fixed(s) + 12 * notch(s), coin: 1, warm: (s) => 2.5 * (lineS(s)?.cards.length ?? 0), once: true },
  hand: { told: told(S), fights: ["a1-pilgrims", "a1-hung", "a1-again", "a1-label"], x: () => 0, coin: 1, warm: (s) => 2 * (lineS(s)?.cards.length ?? 0) },
  days: { told: told([...A2, "one_of_these_days+", "pop_shove_it"], { act: 2 }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: (s) => 4 * notch(s), coin: 0.5, warm: (s) => ((lineS(s)?.cards ?? []).some((c: any) => c.key === "one_of_these_days") ? 3 : 0) * (lineS(s)?.cards.length ?? 0), goal: (s) => (lineS(s)?.learned ?? []).length > 0 },
  notched: { told: told(A2, { act: 2, parts: ["notched_deck"] }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: (s) => 4 * notch(s), coin: 0.5 },
  stamp: { told: told(A2, { act: 2, parts: ["stamp_of_approval"] }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: (s) => 40 * (line(s).company?.stamped?.length ?? 0) + 40 * ((s: any) => Object.values(s.run.deck).filter((c: any) => c.lifetime === "run" && ["long_rail", "three_sixty"].includes(c.card)).length)(s), coin: 0.5 },
  hat: { told: told(A2, { act: 2, parts: ["hat_on_the_ground"] }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: () => 0, coin: 1, warm: (s) => 0.12 * value(s) },
  home: { told: told(A2, { act: 2, parts: ["long_ride_home"] }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: (s) => (s.screen.screen === "encounter" ? 0 : 5 * barSize(s.run.mech["line"]?.bar ?? { spin: 0, grind: 0, hands: 0, flip: 0 })), coin: 0.5, warm: (s) => 4 * barHave(s) },
  finders: { told: told(A2, { act: 2, parts: ["finders_keepers"] }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: () => 0, coin: 0.5, goal: (s) => (line(s).company?.waits?.turns ?? 0) >= 5 },
  debt1: { told: told([...S, "kickflip", "rail_ride"], { gifts: [["callus", 1]] }), fights: ["a1-pilgrims", "a1-hung", "a1-again", "a1-label"], x: (s) => 120 * debtLet(s), coin: 0.5, warm: (s) => 3 * Object.values(barOfS(s)).filter((n: any) => n > 0).length + 2 * barOfS(s).grind, goal: (s) => ((s.screen.enc?.mech?.["debt"]?.owed ?? []).length === 0), once: true },
  debt2: { told: told(A2, { act: 2, gifts: [["callus", 1, "paid"], ["edge", 2]] }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: (s) => 150 * debtLet(s), coin: 0.5, warm: (s) => 4 * Math.min(4, barOfS(s).spin) + 4 * Object.values(barOfS(s)).filter((n: any) => n > 0).length, goal: (s) => ((s.screen.enc?.mech?.["debt"]?.owed ?? []).length === 0), once: true },
  debt3: { told: told(A3, { act: 3, gifts: [["callus", 1, "paid"], ["edge", 2, "paid"], ["more", 3]] }), fights: ["a3-first-brooms", "a3-first-play", "a3-next", "a3-seen"], x: (s) => 150 * debtLet(s), coin: 0.5, warm: (s) => 3 * Object.values(barOfS(s)).reduce((n: number, x: any) => n + Math.min(4, x), 0), goal: (s) => ((s.screen.enc?.mech?.["debt"]?.owed ?? []).length === 0), once: true },
  chipper: { told: told([...A2, "slow_grind", "take_the_hit"], { act: 2, parts: ["wood_chipper"] }), fights: ["a2-trench", "a2-first-scouts", "a2-air", "a2-fees"], x: (s) => 60 * (17 - Object.values(s.run.deck).filter((c: any) => c.lifetime === "run").length), coin: 0.5, goal: (s) => lineS(s)?.fed === true },
  ten: { told: told(S), fights: ["a1-pilgrims", "a1-hung", "a1-again", "a1-label"], x: (s) => 3 * notch(s), coin: 0.5, deal: "the-same-ten" },
  rite: { told: told([...S, "three_sixty", "rail_ride"]), fights: ["a1-rite"], x: (s) => 50 * fixed(s) + 12 * notch(s) + trick(s), coin: 1, goal: spotDone, once: true },
  knees: { told: told([...S, "three_sixty", "rail_ride"]), fights: ["a1-knees"], x: trick, coin: 1, goal: spotDone, once: true },
  bells: { told: told([...S, "three_sixty", "rail_ride"]), fights: ["a1-bells"], x: trick, coin: 1, goal: spotDone, once: true },
  marble: { told: told([...S, "three_sixty", "rail_ride"]), fights: ["a1-marble"], x: trick, coin: 1, goal: spotDone, once: true },
  hung: { told: told([...S, "three_sixty", "rail_ride"]), fights: ["a1-hung"], x: trick, coin: 1, goal: spotDone, once: true },
  pilgrims: { told: told([...S, "three_sixty", "rail_ride"]), fights: ["a1-pilgrims"], x: trick, coin: 1, goal: spotDone, once: true },
  larder: { told: told(A2, { act: 2 }), fights: ["a2-larder"], x: trick, coin: 1, goal: spotDone, once: true },
  bowl: { told: told(A2, { act: 2 }), fights: ["a2-bowl"], x: trick, coin: 1, goal: spotDone, once: true },
  gap: { told: told(A2, { act: 2 }), fights: ["a2-gap"], x: trick, coin: 1, goal: spotDone, once: true },
  fees: { told: told(A2, { act: 2 }), fights: ["a2-fees"], x: trick, coin: 1, goal: spotDone, once: true },
  review: { told: told(A3, { act: 3 }), fights: ["a3-review"], x: trick, coin: 1, warm: (s) => (lineS(s)?.landings === 0 ? 0.08 * value(s) : 0), goal: spotDone, once: true },
  early: { told: told(A3, { act: 3, gifts: [["callus", 1, "paid"], ["edge", 2]] }), fights: ["a3-early"], x: (s) => trick(s) + 100 * debtLet(s), coin: 1 },
  hook: { told: told(A3, { act: 3 }), fights: ["a3-hook"], x: (s) => trick(s) + 4 * notch(s), coin: 1, goal: spotDone, once: true },
  famous: { told: told(A3, { act: 3 }), fights: ["a3-famous"], x: trick, coin: 1, warm: (s) => 0.05 * value(s), goal: spotDone, once: true },
  road: { told: told([...A2, "lunch_money+"], { act: 2, parts: ["notched_deck"] }), fights: ["a2-road"], x: (s) => 4 * notch(s), coin: 1 },
  oldno: { told: told([...S, "lunch_money+"], { parts: ["notched_deck"] }), fights: ["a1-under-last", "a1-boss"], x: (s) => 4 * notch(s), coin: 1 },
  ledges: { told: told(A3, { act: 3 }), fights: ["a3-ledges"], x: trick, coin: 1, goal: spotDone, once: true },
};
/** A run as the engine's own player had it at the door of an act, with what the case adds to its bare deck. */
export function doorRun(sc: Sc, file: string, act: number, i: number): any {
  const runs = readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((d) => d.act === act && d.run);
  const run = structuredClone(runs[i % runs.length].run), t = sc.told as any;
  const base = [...(act === 1 ? S : act === 2 ? A2 : A3)], more = t.cards.filter((c: string) => { const k = base.indexOf(c); if (k >= 0) base.splice(k, 1); return k < 0; });
  const own = deck({ ...t, act: 2 } as any) as any; // the same words, made into cards and parts
  for (const c of more) { const uid = run.nextCardUid++, key = c.replace("+", ""); run.deck[uid] = { uid, card: key, tier: c.endsWith("+") ? 1 : 0, lifetime: "run", origin: `stay/${key}` }; }
  for (const r of own.relics) if (!run.relics.includes(r) && (t.parts ?? []).includes(r)) run.relics.push(r);
  if (t.gifts) run.mech.debt = own.mech.debt;
  if (run.hp < 0.75 * run.maxHp) run.hp = Math.round(0.75 * run.maxHp);
  return run;
}
if (process.argv[1]?.endsWith("scen.ts")) {
  const [, , names, from, to, out, tArg] = process.argv;
  const { gameOnDeal } = await import("./deal.ts");
  for (const name of names!.split(",")) {
    const sc = SC[name]!;
    const T = Number(tArg ?? sc.T ?? 9);
    const g = sc.deal === undefined ? undefined : gameOnDeal(sc.deal);
    const DOORS = process.env["DOORS"], DACT = Number(process.env["DACT"] ?? 2);
    const hpw = sc.hp ?? 3;
    for (let i = Number(from); i < Number(to); i++) for (const key of (process.env["FIGHTS"]?.split(",") ?? sc.fights)) {
      const run = DOORS ? doorRun(sc, DOORS, DACT, i) : deck(sc.told);
      for (const arm of ["win", "stay"]) {
        const s0 = open(run, key, i, g);
        const gains = (s: any, f: any): number => sc.x(s) - sc.x(f) + sc.coin * (s.run.gold - f.run.gold);
        const win: Eval = (s, f) => toWin(s, f) + 0.5 * gains(s, f);
        const stay: Eval = (s, f) => {
          const t = turnOf(f), late = t >= T || sc.goal?.(f) === true;
          if (lost(s)) return -1000;
          const got = 1.0 * gains(s, f) + hpw * (s.run.hp - f.run.hp);
          if (!inFight(s)) return got + (late || sc.ends?.(s, f) === true || (sc.once === true && sc.x(s) > sc.x(f)) ? 100 : -150);
          const foes = alive(s).sort((a: any, b: any) => b.hp - a.hp);
          const others = foes.slice(1).reduce((n: number, e: any) => n + e.hp, 0) + 60 * toCome(s) + 8 * Math.max(0, foes.length - 1);
          const rest = late ? 60 + 0.6 * Math.min(400, foesLeft(s)) : 0.35 * Math.min(400, others);
          return got - rest + (sc.warm?.(s) ?? 0) + 0.04 * Math.min(200, value(s)) - (late ? 6 * t : 0);
        };
        const t0 = Date.now(), per: { t: number; hp: number; coin: number; x: number }[] = [];
        const r = play(s0, arm === "win" ? win : stay, { m: 10, k: 5, ends: 3, ...(arm === "stay" && sc.may !== undefined ? { may: sc.may } : {}), ...(g === undefined ? {} : { g }) }, (b, a, n) => { if (a.t === "endTurn" || !inFight(n)) per.push({ t: turnOf(b), hp: n.run.hp, coin: n.run.gold, x: Math.round(sc.x(n) * 10) / 10 }); });
        appendFileSync(out!, JSON.stringify({ name, key, shuffle: i, arm, T, turns: per.at(-1)?.t, over: lost(r.state), hp0: s0.run.hp, hp: r.state.run.hp, coin0: s0.run.gold, coin: r.state.run.gold, x0: sc.x(s0), x: sc.x(r.state), secs: (Date.now() - t0) / 1000, per, said: r.said }) + "\n");
      }
    }
  }
}
