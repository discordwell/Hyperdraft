import { begin } from "./lib.ts";
for (const d of ["strong:0", "strong:1", "strong:8", "strong:12", "strong:13"]) { const e = (begin(d, "the_back_room_at_dunphys", { day: 6 }).screen as any).enc; console.log(d, "first hand", e.piles.hand.length, "relics", Object.keys(e.player).length); }
