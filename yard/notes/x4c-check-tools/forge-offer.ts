// X4c check: the forge's offer for a card it already raised, on an Act 2 board of the second game: a bluesilver Mattock
// and a slate Pick, with six salt-iron ore. What the board and the actions say, then the raise taken and narrated.
// Run from yard/: node notes/x4c-check-tools/forge-offer.ts
import type { GameState } from "../../packages/core/src/index.ts";
import { cloneState, newRun, observe, seed, step } from "../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../packages/protocol/src/index.ts";
import { game } from "../../games/delve/content/index.ts";
import { kindId } from "../../games/delve/mechanics/course/kinds.ts";

const s: GameState = { ...cloneState(newRun(game, { seed: seed(4), difficulty: "regular" })), screen: { screen: "board" } };
s.run.act = 2 as never;
for (const c of Object.values(s.run.deck)) if (c.card === kindId("mattock")) s.run.deck[c.uid] = { ...c, tier: 2 };
s.run.mech = { ...s.run.mech, course: { ore: { 3: 6 } } };
const obs = observe(game, s);
const lines = renderObservation(obs).split("\n");
console.log(lines.slice(lines.findIndex((l) => l.startsWith("Between fights"))).filter((l) => /Between|Raise/.test(l)).join("\n"));
const names = actionNames(obs).filter((n) => n.legal.action.t === "mech");
for (const n of names) console.log(`action: ${n.name}`);
const mattock = names.find((n) => n.name.includes("Mattock"))!;
const parsed = parseCommand(mattock.name, actionNames(obs), obs);
if (!parsed.ok) throw new Error(parsed.error);
const r = step(game, s, parsed.legal.action, { events: true });
if (!r.ok) throw new Error("rejected");
console.log(`> ${mattock.name}\n${narrate(r.events, obs, observe(game, r.state)).map((l) => `> ${l}`).join("\n")}`);
console.log(observe(game, r.state).run.deck.filter((c) => c.card === kindId("mattock")).map((c) => `deck: ${c.name} tier ${c.tier}`).join("\n"));
