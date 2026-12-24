import { buildExampleState, observe, legalActions, step, relicDef } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
const C: any = noir.content;
const st = (id: string, act: number, relics: string[], more: any = {}, difficulty = "hard"): any => buildExampleState(noir, { case: id, difficulty, act, hp: 70, gold: 0, deck: ["jab","jab","jab","jab","duck","duck","duck","duck","jab","duck"].map((c, i) => ({ label: `c${i}`, card: c, upgraded: false })), relics, flags: [], shuffles: [], picks: [], enemies: {}, ...more } as never);
const look = (s: any) => { const o: any = observe(noir, s).screen; if (o.view !== "encounter") return null; return { men: o.enemies.map((e: any) => e.name), hp: o.enemies.map((e: any) => e.hp), grit: o.enemies.map((e: any) => e.statuses?.grit ?? 0), filled: o.beats.flatMap((b: any) => b.steps).reduce((n: number, x: any) => n + (x.placed ?? 0), 0), needs: o.beats.flatMap((b: any) => b.steps).map((x: any) => x.size ?? 0), waves: s.screen.enc.waves.map((w: any) => w.due), hand: o.hand.length, energy: o.energy, spend: o.spendLimit, me: o.player?.statuses, hidden: o.enemies.filter((e: any) => e.intent === null).length, raw: o }; };
const cases = (Object.values(C.cases) as any[]).filter((c) => c.act >= 2);
const w = process.argv[2];
if (w === "keys") { console.log(JSON.stringify(look(st("grudge_night", 3, [])), null, 0).slice(0, 6000)); process.exit(); }
const groups: any = { oneMore: ["the_first_call", "somebody_elses_coat", "phone_off_the_hook", "the_man_from_the_window", "the_doctors_hard_feelings"], fill: ["his_rates_in_print", "a_careful_man", "dot_beside_you"], loses: ["the_local_goes_in_first"], grit: ["your_picture_in_the_ledger", "a_hard_man"], never: ["a_quiet_week", "a_dark_window"], later: ["black_cloth"], drink: ["a_drinking_man"] };
for (const [g, rs] of Object.entries(groups) as any) for (const r of rs) {
  const def: any = C.relics[r]; const bad: string[] = []; let n = 0;
  for (const c of cases) {
    if (def.against && c.tier !== def.against) continue;
    if (g === "later" || ["phone_off_the_hook", "the_man_from_the_window", "a_careful_man", "dot_beside_you", "a_hard_man", "a_dark_window", "a_drinking_man", "black_cloth"].includes(r)) { if (c.act !== 3) continue; }
    let a: any, b: any; try { a = look(st(c.id, c.act, [])); b = look(st(c.id, c.act, [r])); } catch (e: any) { bad.push(`${c.id} ERR ${e.message.slice(0, 80)}`); continue; }
    if (!a || !b) { bad.push(`${c.id} over at once`); continue; }
    n++;
    if (g === "oneMore" && b.men.length !== a.men.length + 1) bad.push(`${c.id} ${a.men.length}->${b.men.length}`);
    if (g === "fill") { const want = r === "dot_beside_you" ? 5 : 3; if (b.filled - a.filled !== want) bad.push(`${c.id} +${b.filled - a.filled}`); if (r !== "his_rates_in_print" && a.hand - b.hand !== 1) bad.push(`${c.id} hand ${a.hand}->${b.hand}`); }
    if (g === "loses") { const d = a.hp.map((h: number, i: number) => h - (b.hp[i] ?? 0)); if (d.some((x: number, i: number) => x !== Math.min(25, a.hp[i]))) bad.push(`${c.id} ${a.men} ${a.hp}->${b.men} ${b.hp}`); }
    if (r === "your_picture_in_the_ledger" && b.grit.some((x: number, i: number) => x - a.grit[i] !== 1)) bad.push(`${c.id} ${a.grit}->${b.grit}`);
    if (r === "a_hard_man" && !(a.spend - b.spend === 1)) bad.push(`${c.id} spend ${a.spend}->${b.spend}`);
    if (g === "never" && b.waves.length > 0) bad.push(`${c.id} waves ${a.waves}->${b.waves}`);
    if (r === "a_dark_window" && b.hidden !== b.men.length) bad.push(`${c.id} hidden ${b.hidden}/${b.men.length}`);
    if (r === "a_drinking_man" && b.energy - a.energy !== 2) bad.push(`${c.id} energy ${a.energy}->${b.energy}`);
    if (g === "later" && JSON.stringify(b.waves) !== JSON.stringify((() => { let d = false; return a.waves.map((t: any) => (!d && t !== null ? ((d = true), t + 1) : t)); })())) bad.push(`${c.id} waves ${a.waves}->${b.waves}`);
  }
  console.log(`${r} (${def.against ?? "any"}, ${def.fights ?? "kept"}): ${n} cases, ${bad.length} unlike\n   ${bad.slice(0, 14).join("\n   ")}`);
}
// Sal's man, and the paper you signed.
for (const c of (Object.values(C.cases) as any[]).filter((c) => c.tier === "boss" && c.act === 3)) {
  const a = look(st(c.id, 3, [])), b = look(st(c.id, 3, [], { deck: ["jab","jab","jab","jab","duck","duck","duck","duck","jab","signed_statement"].map((x, i) => ({ label: `c${i}`, card: x, upgraded: false })) }));
  console.log("statement", c.id, JSON.stringify(a!.needs), JSON.stringify(b!.needs));
}
