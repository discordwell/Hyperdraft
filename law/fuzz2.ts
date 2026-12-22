// Whatever changed must have been told: food, health, floor, growth, marks, mana folded from the log against the state.
import { legalActions, step } from "~/wt/engine/yard/packages/core/src/index.ts";
import { fightOf, read, packWith } from "~/wt/engine/yard/games/pelagic/test/helpers/fight.ts";
import { toldIn } from "~/wt/engine/yard/games/pelagic/test/helpers/hunt.ts";
import { game } from "~/wt/engine/yard/games/pelagic/content/index.ts";
import { FIGHTS } from "~/wt/engine/yard/games/pelagic/content/keys.ts";
import { cardOf } from "~/wt/engine/yard/games/pelagic/mechanics/fall/data.ts";
import { fallOf } from "~/wt/engine/yard/games/pelagic/mechanics/state.ts";
import { powerOf, toughnessOf } from "~/wt/engine/yard/games/pelagic/mechanics/fall/floor.ts";
import { NAMED_KEEPSAKES } from "~/wt/engine/yard/games/pelagic/content/keepsakes.ts";
const ALL = process.env.ALL === "1"; const G: any = ALL ? packWith() : game;
const N = Number(process.env.N ?? 300), FIRST = Number(process.env.FIRST ?? 1), KEEP = process.env.KEEP !== "0";
const dice = (seed: number) => { let x = seed | 0; return (n: number) => { x = (x + 0x6d2b79f5) | 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }; };
const CARDS = Object.keys(G.content.cards).filter((k) => cardOf(G, k) !== null && !/^(source_(glow|drift|heat)|kit_|kin_)/.test(k) && k !== "coelacanth");
const KEEPS = Object.keys(G.content.relics);
const snap = (s: any) => { const es: any = read(G, s), f: any = fallOf(es); const b: any = {}; for (const x of f.followers) { b[x.id] = { p: powerOf(es, f, x), t: toughnessOf(es, f, x), g: x.growth, d: x.damage, st: x.stung, pump: x.pump.power, more: x.more, clear: x.clear, rise: x.rise, wake: x.wake, quick: x.quick, y: x.young, base: `${x.power}/${x.toughness}`, guests: x.guests.length }; for (const gg of x.guests) b[gg.id] = { ...b[x.id], g: gg.growth, d: gg.damage, st: gg.stung, pump: gg.pump.power, guest: 1, base: `${gg.power}/${gg.toughness}`, more: gg.more }; } const e: any = {}; for (const x of es.enc.enemies) e[x.uid] = { hp: x.hp, st: f.foes[x.uid]?.stung ?? 0, dz: f.foes[x.uid]?.dazzled ?? 0, g: f.foes[x.uid]?.growth ?? 0 }; return { fall: f.fall, b, e, hp: es.run.hp, lays: f.lays, mana: f.mana, flags: Object.keys(f.flags).filter((k) => !/^(turn\.same|played|had |shown)/.test(k)), kept: f.kept.length, sources: f.sources.length, floorPump: f.floorPump.power, cards: f.ledger.turn }; };
const seen: Record<string, { n: number; at: string }> = {};
const note = (k: string, at: string) => { (seen[k] ??= { n: 0, at }).n++; };
for (let seed = FIRST; seed < FIRST + N; seed++) {
  const roll = dice(seed), pick = (xs: any) => xs[roll(xs.length)];
  const deck = [0, 1, 2, 0, 1, 2].map((i) => `source_${["glow", "drift", "heat"][i]}`).concat(Array.from({ length: 16 }, () => pick(CARDS)));
  const fight: any = pick(FIGHTS);
  let s: any = fightOf(G, fight.key.replaceAll("-", "_"), deck, { seed: seed + 1, act: fight.act, hp: 150, keepsakes: KEEP ? [...new Set(Array.from({ length: roll(3) }, () => pick(KEEPS)))] as any : [], practised: deck.map((_: any, i: number) => i).filter(() => roll(3) === 0) });
  for (let i = 0; i < 120 && s.screen.screen === "encounter"; i++) {
    const es: any = read(G, s); if (roll(2) === 0) (fallOf(es) as any).mana.any += 2;
    const legal: any[] = legalActions(G, s); const plays = legal.filter((l) => l.action.t !== "endTurn");
    const a = plays.length && roll(6) > 0 ? pick(plays) : pick(legal);
    const was = snap(s); const r: any = step(G, s, a.action, { events: true }); if (!r.ok) throw new Error(a.key);
    const told: any[] = toldIn(r.events) as any; s = r.state;
    if (s.screen.screen !== "encounter") break;
    const now = snap(s);
    const key = a.action.t === "play" ? es.run.deck[a.action.card].card + (es.run.deck[a.action.card].tier ? "+" : "") : a.action.t === "mech" ? a.action.payload.split(":")[0] + (a.action.payload.startsWith("act") ? " " + (fallOf(es) as any).followers.find((f: any) => a.action.payload.startsWith(`act:f${f.id}`))?.key : "") : a.action.t;
    const at = `seed ${seed} step ${i} ${a.key}`;
    const sum = (f: (t: any) => boolean) => told.filter(f).reduce((n, t) => n + t.n, 0); const ev = (...k: string[]) => (t: any) => k.includes(t.ev);
    if (told.some(ev("second"))) continue;
    const food = was.fall + sum(ev("drop")) - sum(ev("eat", "gulp", "vent", "hunt-eats"));
    if (food !== now.fall) note(`food ${key}`, `${at}: ${was.fall} folds to ${food}, is ${now.fall}`);
    const hunter = Object.keys(was.e)[0]!;
    if (now.e[hunter]) { const lost = sum((t) => (t.ev === "strike") || (["hit", "stung"].includes(t.ev) && t.who?.e === Number(hunter))); if (was.e[hunter].hp - lost !== now.e[hunter].hp) note(`hunter hp ${key}`, `${at}: ${was.e[hunter].hp}-${lost} is ${now.e[hunter].hp}`); }
    if (a.action.t === "endTurn") { if (was.hp - sum(ev("reaches")) !== now.hp) console.log(at, was.hp, now.hp, told.filter((t) => t.ev === "reaches").map((t) => t.n).join(), (read(G, s) as any).run.relics.map((r: any) => r.id ?? r.relic ?? r).join()); continue; }
    if (was.hp !== now.hp) note(`her hp ${key}`, at);
    for (const id of Object.keys(now.e)) if (was.e[id] && id !== hunter) { const lost = sum((t) => ["hit", "stung"].includes(t.ev) && t.who?.e === Number(id) || t.ev === "blow" && t.foe?.e === Number(id)); if (was.e[id].hp - lost !== now.e[id].hp) note(`kin hp ${key}`, at); }
    for (const id of Object.keys(now.e)) if (was.e[id]) { const st = sum((t) => t.ev === "sting" && t.who?.e === Number(id)), dz = sum((t) => t.ev === "dazzle" && t.who?.e === Number(id)); if (was.e[id].st + st !== now.e[id].st) note(`foe sting ${key}`, at); if (was.e[id].dz + dz !== now.e[id].dz) note(`foe dazzle ${key}`, at); }
    for (const id of Object.keys(now.b)) {
      const n = Number(id), w = was.b[id] ?? null, x = now.b[id], who = (t: any) => t.who?.f === n;
      if (w === null && !told.some((t) => t.ev === "join" && who(t))) note(`join ${key}`, at);
      const base = w ?? { g: 0, d: 0, st: 0, pump: 0, more: 0, clear: false, rise: false, wake: false, base: x.base };
      const g = base.g + sum((t) => t.ev === "grow" && who(t)); if (w && g !== x.g) note(`growth ${key}`, `${at}: f${id} ${base.g}->${g} is ${x.g}`);
      const d = base.d + sum((t) => t.ev === "hurt" && who(t)); if (w && d !== x.d) note(`damage ${key}`, `${at}: f${id} ${d} is ${x.d}`);
      const p = base.pump + sum((t) => t.ev === "pump" && who(t)); if (p !== x.pump) note(`pump ${key}`, at);
      const st = base.st + sum((t) => t.ev === "sting" && who(t)); if (st !== x.st) note(`her sting ${key}`, at);
      for (const k of ["more", "clear", "rise", "wake"]) if (base[k] !== x[k]) note(`${k} ${key}`, at);
      if (w && w.base !== x.base && !told.some((t) => t.ev === "grown" && who(t))) note(`body ${key}`, `${at}: f${id} ${w.base} is ${x.base}`);
    }
    for (const id of Object.keys(was.b)) if (!now.b[id] && !told.some((t) => ["sink", "leave"].includes(t.ev) && t.who?.f === Number(id))) note(`gone ${key}`, at);
    for (const k of now.flags) if (!was.flags.includes(k)) note(`flag ${k.replace(/\d+/g, "#")} ${key}`, at);
    if (now.lays !== was.lays - (told.some((t) => t.ev === "lay") && a.action.t === "play" && /source|reef|dim|silt|nodule|octopus_garden/.test(key) ? 1 : 0)) note(`lays ${key}`, at);
    if (now.floorPump !== was.floorPump) note(`floorPump ${key}`, at);
  }
}
for (const [k, v] of Object.entries(seen).sort()) console.log(`${v.n}\t${k}\t${v.at}`);
