// node tools/tmp-film/saves.ts <out dir>: states one Headbutt from a win, and stops' offers, as saves of the page.
import { mkdirSync, writeFileSync } from "node:fs";
import { game } from "../../content/index.ts";
import { FIGHTS, card, fight, fitting } from "../../content/keys.ts";
import type { FightKey } from "../../content/keys.ts";
import { caseDef, observe } from "../../../../packages/core/src/index.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { asks, standing, choose } from "../../test/helpers/road-stops.ts";
import { atBoss, fightAt } from "./states.ts";
const out = process.argv[2]!; mkdirSync(out, { recursive: true });
const put = (id: string, inner: unknown): void => writeFileSync(`${out}/${id}.json`, JSON.stringify({ inner, seam: [] }));
if (process.argv[3] === "list") for (const k of Object.keys(FIGHTS)) { const d = caseDef(game.content, fight(k as FightKey)) as any; console.log(k, d.tier, d.name, JSON.stringify(d.enemies ?? d.foes ?? d.groups ?? "").slice(0, 120)); }
const blow = (f: FightKey, o: any = {}) => { const s = fightAt({ fight: f, hand: ["headbutt", "brace", "brace"], cars: ["headbutt", "headbutt", "coal_shovel"], ...o }); return edit(s, (es) => { const e = es.enc.enemies; e.forEach((x: any, i: number) => { x.hp = i === (o.last ?? 0) ? 3 : 0; }); if (o.owed !== undefined) { const t = (es.run.mech as any).train ?? Object.values(es.run.mech as any)[0]; t.road = { ...(t.road ?? { act: es.run.act }), tab: o.owed }; } if (o.owes) { const t = (es.run.mech as any).train ?? Object.values(es.run.mech as any)[0]; t.owed = { ...(t.owed ?? {}), ...o.owes }; } }, game); };
const tried = (id: string, f: () => unknown): void => { try { put(id, f()); console.log("ok", id); } catch (e) { console.log("NO", id, (e as Error).message.slice(0, 200)); } };
tried("w-gate", () => blow("a1_gate"));
tried("w-debt", () => blow("a1_gate", { owed: 9 }));
tried("w-debts", () => blow("a1_gate", { owed: 90 }));
tried("w-steer", () => blow("a1_gate", { owes: { bum_steer: { left: 1 } } }));
tried("w-town", () => blow("a2_town" as FightKey));
tried("w-rustlers", () => blow("a1_rustlers" as FightKey, { last: 1 }));
for (const n of [1, 2] as const) tried(`w-boss${n}`, () => atBoss(n, { hand: ["headbutt", "headbutt", "brace"], cars: ["brace"], foes: n === 1 ? [4, 0] : [4] }));
for (const k of Object.keys(FIGHTS)) if ((caseDef(game.content, fight(k as FightKey)) as any).tier === "hard" || /elite/.test((caseDef(game.content, fight(k as FightKey)) as any).tier)) tried(`w-hard-${k}`, () => blow(k as FightKey));
for (const kind of ["find", "unknown"] as const) for (let seed = 1; seed < 14; seed++) { try { const s = standing(kind, { seed }); for (const w of asks(s).ways) { let t; try { t = choose(s, w.payload.replace(/^road:/, "")).state; } catch { continue; } if (t.screen.screen === "reward") { const q = (observe(game, t).screen as any).choice; put(`s-${kind}-${seed}-${w.payload.replace(/\W/g, "")}-${q.choice}${q.options?.length ?? ""}`, t); } } } catch (e) { console.log(kind, seed, (e as Error).message.slice(0, 80)); } }
