import { begin, observe, noir, legalActions } from "./lib.ts";
const s = begin(process.argv[2]!, process.argv[3]!);
const o = (observe(noir, s) as any).screen;
const { hand, enemies, statuses, ...rest } = o;
console.log(Object.keys(o).join(","));
console.log(JSON.stringify({ beats: o.beats, rule: o.rule, rules: o.rules, room: o.room, mech: o.mech, paying: o.paying, e0: enemies[0], held: o.held, notes: o.notes, sign: o.sign, signs: o.signs }, null, 1).slice(0, 7000));
console.log(legalActions(noir, s).map((l) => l.key).join("  ").slice(0, 3000));
