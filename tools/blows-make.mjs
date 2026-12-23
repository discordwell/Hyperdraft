// blows-make.mjs: saves for the size of a blow. many: 12x3 and 30 in hand against the keeper of the harbour, whose next move is 3x8; gull22: 22 is coming; rose38: 38 is coming; salted: two foes with Bleeding.
import { homedir } from "node:os"; import { writeFileSync } from "node:fs";
const G = homedir() + "/w/foes/yard/games/mothlight/", t = await import(G + "test/table.ts");
const put = (n, s) => { writeFileSync(`${homedir()}/moth-tools/states/${n}.json`, JSON.stringify(s)); const p = t.page(s); console.log(n, s.run.hp, p.energy, p.enemies.map((e) => `${e.name} ${e.hp} ${e.intent?.text} ${JSON.stringify(e.statuses)}`).join(" / "), "|", p.hand.map((h) => h.name).join()); };
const whole = (s) => { s = structuredClone(s); Object.assign(s.run, { hp: 64, maxHp: 64 }); return s; };
put("many", t.withEnergy(whole(t.fight(["stream+", "groundswell", "beam", "fold", "fold", "fold", "fold", "fold", "fold", "fold"], { room: "1_quay", foes: [300] })), 7));
const wall = ["fold", "fold", "fold", "fold", "fold", "fold", "fold", "fold", "fold", "fold"];
put("gull22", whole(t.play(t.fight(wall, { room: "2_mast", foes: [90] }), "endTurn:")));
put("rose38", whole(t.play(t.fight(wall, { room: "2_window", foes: [90] }), "endTurn:")));
put("five", whole(t.fight(wall, { room: "1_quay", foes: [300] })));
put("salted", whole(t.play(t.fight(["salt+", "salt+", "fold", "fold", "fold", "fold", "fold", "fold", "fold", "fold"], { room: "2_vestry", foes: [90, 90] }), "play:1", "play:2")));
