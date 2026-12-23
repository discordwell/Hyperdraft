// held-make.mjs: saves of a Hard fight with chosen hands. held: Cocoon, Salt Spray, Moth to the Flame-less rest; held2: the same with 2 energy left.
import { homedir } from "node:os"; import { writeFileSync } from "node:fs";
const G = homedir() + "/w/foes/yard/games/mothlight/", t = await import(G + "test/table.ts");
const put = (n, s) => writeFileSync(`${homedir()}/moth-tools/states/${n}.json`, JSON.stringify(s));
const s = t.fight(["fold", "salt", "fold+", "salt+", "fold", "fold", "fold", "fold", "fold", "fold"], { room: "1_beacon", hp: 64, foes: [48, 48, 48] });
const o = t.page(s); console.log(o.enemies.map((e) => [e.name, e.hp, e.intent.text ?? JSON.stringify(e.intent)].join(" ")).join(" | "), o.hand.map((h) => h.uid + ":" + h.name).join());
put("held", s); put("held2", t.withEnergy(s, 2));
