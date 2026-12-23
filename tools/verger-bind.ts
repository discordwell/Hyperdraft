// verger-bind.ts SNAPS N: how often the lock stands in the way: at each turn's start the test player plays the hand as if nothing were locked; does that line break the lock?
import { readFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const sim = await import(Y + "packages/sim/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const snaps = JSON.parse(readFileSync(process.argv[2]!, "utf8")).filter((s: any) => s.act === 2).slice(0, Number(process.argv[3])); const bot = sim.makeBot(game, sim.parseFlags(["--bot", "t2"]).spec);
const need = Number(process.argv[4] ?? 2); let turns = 0, first = 0, bound = 0, never = 0, plays = 0, lost = 0, shutEnd = 0, dealt = 0, hurt = 0;
const go = (st: any) => { const { key } = bot.decide(core.observe(game, st), sim.publicModel(game, st)); const a = core.legalAction(game, st, key).action; const r = core.step(game, st, a); if (!r.ok) throw new Error(key); return [a, r.state]; };
for (const [j, s] of snaps.entries()) {
  let st = core.newRun(game, { seed: core.seed(100 + j), difficulty: "hard", relics: s.relics, deck: s.deck.map(([card, t]: any) => ({ card, upgraded: t > 0 })) }); st.run.act = 2; st.run.hp = st.run.maxHp = 160; st.run.mech = { ...st.run.mech, wick: { ...st.run.mech?.wick, lit: s.lit, last: "lit" } };
  core.startEncounter({ game, state: st, log: core.createLog(false) }, { caseId: "moth_2_doors", soured: false, street: null }); let seen = 0;
  for (let g = 0; st.screen.screen === "encounter" && g < 700; g++) {
    const enc: any = st.screen.enc, mech = enc.mech.foes; if (enc.turn !== seen && mech.locked.length > 0) { seen = enc.turn; turns++;
      const ends = [...mech.locked]; let free = structuredClone(st); (free.screen as any).enc.mech.foes.locked = []; (free.screen as any).enc.mech.foes.opens = 0; const line: any[] = [], real: any[] = []; let tied = structuredClone(st); for (let h = 0; tied.screen.screen === "encounter" && (tied.screen as any).enc.turn === seen && h < 40; h++) { const [a, nx] = go(tied); if (a.uid !== undefined || a.card !== undefined) real.push(a.uid ?? a.card); else if ((tied.screen as any).enc.mech.foes.locked.length > 0) shutEnd++; tied = nx; }
      for (let h = 0; free.screen.screen === "encounter" && (free.screen as any).enc.turn === seen && h < 40; h++) { const [a, nx] = go(free); if (a.uid !== undefined || a.card !== undefined) line.push(a.uid ?? a.card); free = nx; }
      plays += line.length; if (line.some((u) => ends.includes(u) && !real.includes(u))) lost++; const h = (x: any) => x.screen.screen === 'encounter' ? x.screen.enc.enemies.reduce((q: number, e: any) => q + e.hp, 0) : 0; dealt += h(tied) - h(free); hurt += free.run.hp - tied.run.hp; if (ends.includes(line[0])) first++; if (line.slice(0, need).some((u) => ends.includes(u))) bound++; if (!line.some((u) => ends.includes(u))) never++; }
    st = go(st)[1]; } }
console.log({ turns, plays: plays / turns, first: first / turns, bound: bound / turns, never: never / turns, lost: lost / turns, shutEnd: shutEnd / turns, dealtLess: dealt / turns, hurtMore: hurt / turns });
