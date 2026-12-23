// hand-all.mjs N: every face of the game in hands of N cards, as one file of states (states/hand-all-N.json: a list of states).
import { homedir } from "node:os"; import { writeFileSync } from "node:fs";
const G = process.env.YARD_G ?? homedir() + "/w/light-opus/yard/games/mothlight/", t = await import(G + "test/table.ts"), { game } = await import(G + "content/index.ts");
const n = Number(process.argv[2]), faces = Object.keys(game.content.cards).flatMap((id) => { const s = id.replace("moth_", ""); return [s, `${s}+`]; });
const rest = ["fold", "beam", "fold", "beam"], out = [];
const make = (cards) => { const s = t.fight([...cards, ...rest], { room: "1_steps", hp: 64, lit: 2 }), { piles } = t.enc(s); piles.window = []; piles.hand = cards.map((_, i) => ({ uid: i + 1, paired: false })); piles.unseen = rest.map((_, i) => cards.length + i + 1); return t.withEnergy(s, 3); };
const good = faces.filter((f) => { try { make([f]); return true; } catch { return false; } });
for (let i = 0; i < good.length; i += n) { const cards = good.slice(i, i + n); while (cards.length < n) cards.push("fold"); out.push(make(cards)); }
writeFileSync(`${homedir()}/moth-tools/states/hand-all-${n}.json`, JSON.stringify(out)); console.log(n, "faces", good.length, "states", out.length, "left out", faces.filter((f) => !good.includes(f)).join(" "));
