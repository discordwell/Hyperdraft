// gull-make.mjs: saves of a fight with the Bread Thief: gull-snatch (its next move takes a card) and gull-falls (it holds one and has 1 health).
import { homedir } from "node:os"; import { writeFileSync } from "node:fs";
const Y = homedir() + "/w/foes/yard/", { game } = await import(Y + "games/mothlight/content/index.ts"), core = await import(Y + "packages/core/src/index.ts");
const put = (n, s) => writeFileSync(`${homedir()}/moth-tools/states/${n}.json`, JSON.stringify(s));
let s = null, g = game;
out: for (let seed = 1; seed < 400; seed++) {
  s = core.newRun(game, { seed: core.seed(seed), difficulty: "hard", profile: { runsPlayed: 3, coldOpensSeen: [] } });
  for (let i = 0; i < 6; i++) {
    const o = core.observe(game, s); if (o.screen.view === "encounter") { if (o.screen.enemies.length === 1 && o.screen.enemies[0].name === "Bread Thief") break out; break; }
    const k = o.legal.find((l) => l.action.t === "travel") ?? o.legal[0]; s = core.step(g, s, k.action).state;
  }
  s = null;
}
const obs = () => core.observe(g, s), act = (t) => { const l = obs().legal.find((x) => x.action.t === t && !(x.action.payload)); const r = core.step(g, s, l.action); if (!r.ok) throw new Error(r.reason); s = r.state; };
for (let i = 0; i < 6 && !/take/i.test(obs().screen.enemies[0].intent.text); i++) { console.log(obs().screen.enemies[0].intent.text); act("endTurn"); }
console.log("snatch:", obs().screen.enemies[0].intent.text, obs().screen.hand.map((h) => h.name).join()); put("gull-snatch", s); act("endTurn");
s = structuredClone(s); s.screen.enc.enemies[0].hp = 1; console.log("holds", obs().screen.hand.map((h) => h.name).join(), s.run.seed); put("gull-falls", s);
