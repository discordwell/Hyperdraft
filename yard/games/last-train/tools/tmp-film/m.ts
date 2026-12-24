import { game } from "../../content/index.ts";
import { phoneLeverPlace } from "../../client/phone/fight.tsx";
import { leverPlace, LEVER } from "../../client/layout.tsx";
const f = Object.values(game.content.relics).map((r: any) => [r.name, (r.text ?? "").length]).sort((a: any, b: any) => b[1] - a[1]);
console.log(JSON.stringify(f.slice(0, 14)));
for (const [w, h] of [[712,300],[712,330],[750,340],[667,375],[740,360],[800,360],[844,390],[932,430]] as const) { const l = phoneLeverPlace({ w, h }); console.log(w, h, l.k.toFixed(2), "left", (l.hub.x - LEVER.left * l.k).toFixed(0), "top", (l.hub.y - LEVER.top * l.k).toFixed(0)); }
