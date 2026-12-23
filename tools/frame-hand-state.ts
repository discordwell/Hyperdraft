// frame-hand-state.ts OUT ROOM ENERGY LIT card,card+,...: a fight of this room with exactly these cards in the hand and so much energy.
import { writeFileSync } from "node:fs";
const Y = process.env.YARD + "/"; const core = await import(Y + "packages/core/src/index.ts"); const { game } = await import(Y + "games/mothlight/content/index.ts");
const [out, room, energy, lit, list] = process.argv.slice(2);
let st: any = core.newRun(game, { seed: core.seed(5), difficulty: "hard" }); const b = core.legalAction(game, st, "leaveRelic"); if (b) st = core.step(game, st, b.action).state;
st.run.act = Number(room![0]); if (st.run.act > 1) st.run.map = core.makeMap(game, st.run, st.run.act);
st.run.mech = { ...st.run.mech, wick: { ...st.run.mech?.wick, lit: Number(lit), last: Number(lit) > 0 ? "lit" : null } };
const want = list!.split(",").map((c) => (c.endsWith("+") ? { card: `moth_${c.slice(0, -1)}`, tier: 1 } : { card: `moth_${c}`, tier: 0 }));
const rest = ["beam", "beam", "beam", "wake", "fold", "fold", "fold", "dust"].map((c) => ({ card: `moth_${c}`, tier: 0 }));
st.run.deck = Object.fromEntries([...want, ...rest].map((c, i) => [i + 1, { uid: i + 1, ...c, lifetime: "run", origin: String(i + 1) }])); st.run.nextCardUid = want.length + rest.length + 1;
core.startEncounter({ game, state: st, log: core.createLog(false) }, { caseId: core.caseId("moth_" + room), soured: false, street: null });
const enc = st.screen.enc, all = Object.keys(st.run.deck).map(Number), hand = want.map((_, i) => i + 1);
enc.piles = { ...enc.piles, window: [], unseen: all.filter((u) => !hand.includes(u)).slice(0, 5), hand: hand.map((uid) => ({ uid, paired: false })), discard: all.filter((u) => !hand.includes(u)).slice(5), exhausted: [] };
enc.player.energy = Number(energy);
writeFileSync(out!, JSON.stringify(st)); const o = core.observe(game, st); console.log(o.screen.view, o.screen.hand.map((h: any) => `${h.name}(${h.cost}${h.playable ? "" : "x"})`).join(", "));
