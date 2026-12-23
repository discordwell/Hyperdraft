// silk-make.mjs: saves for the silk round Pip. silk0/1/3: 22 is coming to Pip behind none, one and three Cocoons; silkthree: 3x8 is coming behind one; silkwind: Cocoons in hand and energy for them.
import { homedir } from "node:os"; import { writeFileSync } from "node:fs";
const G = homedir() + "/w/foes/yard/games/mothlight/", t = await import(G + "test/table.ts");
const put = (n, s) => { writeFileSync(`${homedir()}/moth-tools/states/${n}.json`, JSON.stringify(s)); const p = t.page(s); console.log(n, s.run.hp, "block", p.block, "energy", p.energy, p.enemies.map((e) => `${e.name} ${e.hp} ${e.intent?.text}`).join(" / "), "|", p.hand.map((h) => h.name).join()); };
const whole = (s) => { s = structuredClone(s); Object.assign(s.run, { hp: 64, maxHp: 64 }); return s; }, wall = Array(10).fill("fold");
const gull = t.withEnergy(whole(t.play(t.fight(wall, { room: "2_mast", foes: [90] }), "endTurn:")), 6);
put("silk0", gull); put("silkwind", gull);
const first = (s) => t.page(s).hand[0].uid;
const guard = (s, n) => { for (let i = 0; i < n; i++) s = t.play(s, t.legal?.(s)?.find((k) => k.startsWith("play:")) ?? `play:${first(s)}`); return s; };
put("silk1", guard(gull, 1)); put("silk3", guard(gull, 3));
put("silkthree", guard(t.withEnergy(whole(t.fight(wall, { room: "1_quay", foes: [300] })), 3), 1));
const with_ = (s, block) => { s = structuredClone(s); s.screen.enc.player.block = block; return s; };
put("silk40", with_(gull, 40)); put("silk21", with_(gull, 21)); put("silk12", with_(t.withEnergy(whole(t.fight(wall, { room: "1_quay", foes: [300] })), 3), 12));
