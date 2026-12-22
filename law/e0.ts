import { step } from "~/wt/engine/yard/packages/core/src/index.ts";
import { W, all } from "./w.ts";
const w = new W({ hand: ["krill"] });
const r: any = step(all, w.state, { t: "play", card: w.es.enc.piles.hand[0]!.uid, target: null } as any, { events: true });
console.log(JSON.stringify(r.events, null, 1).slice(0, 2500));
