import { game } from "~/wt/engine/yard/games/pelagic/content/index.ts";
import { NAMED_CARDS } from "~/wt/engine/yard/games/pelagic/content/cards.ts";
const inGame = new Set(Object.keys(game.content.cards));
for (const [k, c] of Object.entries(NAMED_CARDS) as any) {
  const f = c.data.faces, id = k.replaceAll("-", "_");
  const cs = (x: any) => x.cost.generic + JSON.stringify(x.cost.pips).replace(/["{}]/g, "");
  console.log(`${inGame.has(id) ? "*" : " "} ${k} ${cs(f[0])} ${f[0].body ? f[0].body.power + "/" + f[0].body.toughness : c.data.kind} [${f[0].keywords.map((x: any) => x.kw + (x.n ?? "")).join(",")}] ${f[0].rule.join(" || ")} ## ${f[1].rule.join(" || ")} ${f[0].ask ? "ASK " + JSON.stringify(f[0].ask) : ""}${f[0].actAsk ? "ACTASK " + JSON.stringify(f[0].actAsk) : ""}`);
}
