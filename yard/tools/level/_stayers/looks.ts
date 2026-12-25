// looks.ts <out.json> : the moments of the five cases that are looked at on the page, as saves for `__yard.loadSave`.
import { writeFileSync } from "node:fs";
import * as core from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { firstTurnState } from "../../../packages/client/src/shared/hooks/fixtures.ts";
type Any = any;
const SOLVES = ["cross_reference", "index_cards"];
const hand = (s: Any, cards: string[]): Any => {
  const { piles } = s.screen.enc;
  piles.discard.push(...piles.hand.splice(0).map((h: Any) => h.uid));
  for (const card of cards) {
    const uid = [...piles.discard, ...piles.unseen, ...piles.window].find((u: number) => s.run.deck[u].card === card && !piles.hand.some((h: Any) => h.uid === u));
    if (uid === undefined) throw new Error(`no ${card}`);
    for (const k of ["discard", "unseen", "window"]) piles[k] = piles[k].filter((u: number) => u !== uid);
    piles.hand.push({ uid, paired: false });
  }
  return s;
};
const short = (s: Any, by = 1): Any => { for (const st of (core as Any).progressSteps(s.screen.enc.progress)) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = Math.max(0, g.count - by); return s; };
const ends = (s: Any): Any => { const r: Any = (core as Any).step(noir, s, { t: "endTurn", payload: "" }); if (!r.ok) throw new Error("no end"); return r.state; };
const at = (id: string, how: Any = {}): Any => { const { act = 1, hp, ...more } = how; const s: Any = firstTurnState(noir as Any, id, { hard: true, day: 4, cards: SOLVES, ...more }); s.run.act = act; if (hp !== undefined) s.run.hp = hp; return s; };
const out: Record<string, Any> = {};
const make = (name: string, f: () => Any): void => { try { out[name] = f(); } catch (e) { console.log("NOT MADE", name, String(e).slice(0, 120)); } };
const BIG = ["haymaker", "haymaker", "haymaker", "haymaker"];

make("pot", () => at("the_pot"));
make("pot2", () => hand(ends(at("the_pot")), ["jab", "duck", "gumshoe", "rough_up"]));
make("potshort", () => hand(short(ends(ends(at("the_pot")))), ["jab", "duck", "gumshoe"]));
make("dun", () => hand(at("the_back_room_at_dunphys", { cards: [...SOLVES, ...BIG] }), ["haymaker", "haymaker", "haymaker", "haymaker", "jab"]));
make("dunmiss", () => hand(at("the_back_room_at_dunphys", { cards: [...SOLVES, ...BIG] }), ["haymaker", "jab", "duck", "gumshoe"]));
make("dun5", () => hand(ends(ends(ends(ends(hand(at("the_back_room_at_dunphys"), ["jab"]))))), ["jab", "duck", "gumshoe", "rough_up"]));
make("fun", () => at("the_funhouse", { act: 3, hp: 22 }));
make("funshort", () => hand(short(at("the_funhouse", { act: 3, hp: 22 })), [...SOLVES, "jab", "duck"]));
make("fun2", () => hand(ends(at("the_funhouse", { act: 3, hp: 22 })), ["jab", "duck", "gumshoe"]));
make("funlate", () => hand(short(ends(ends(at("the_funhouse", { act: 3, hp: 40 })))), [...SOLVES, "duck"]));
make("chairs", () => at("five_chairs", { act: 3, hard: undefined }));
make("chairs3", () => hand(ends(ends(at("five_chairs", { act: 3, hard: undefined }))), ["jab", "duck", "gumshoe"]));
make("chairsup", () => { const s = hand(at("five_chairs", { act: 3, hard: undefined }), ["jab", "duck", "gumshoe", "rough_up"]); const foe = s.screen.enc.enemies.find((e: Any) => e.enemy === "red_sandals").uid; const l: Any = (core as Any).legalActions(noir, s).find((x: Any) => x.action.t === "answer" && x.key.includes(`e${foe}`)); const r: Any = (core as Any).step(noir, s, l.action); return hand(ends(r.state), ["jab", "duck", "gumshoe"]); });
make("block", () => at("around_the_block", { act: 3 }));
make("blockshort", () => { const s = hand(short(ends(at("around_the_block", { act: 3 }))), [...SOLVES, "cross_reference", "jab"].filter((c, i, a) => a.indexOf(c) === i)); s.run.hp = 40; return s; });
writeFileSync(process.argv[2]!, JSON.stringify(out));
for (const [k, s] of Object.entries(out)) console.log(k, "T" + s.screen.enc?.turn, "hp", s.run.hp, s.screen.enc?.piles.hand.map((h: Any) => `${h.uid}:${s.run.deck[h.uid].card}`).join(" "));
