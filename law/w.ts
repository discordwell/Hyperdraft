// Law checks: Water with every card, each step's events kept, and what ahead said held against what the log says.
import { step } from "~/wt/engine/yard/packages/core/src/index.ts";
import { Water } from "~/wt/engine/yard/games/pelagic/test/helpers/water.ts";
import { packWith } from "~/wt/engine/yard/games/pelagic/test/helpers/fight.ts";
import { toldIn } from "~/wt/engine/yard/games/pelagic/test/helpers/hunt.ts";
import { ahead } from "~/wt/engine/yard/games/pelagic/mechanics/fall/ahead.ts";
export const all = packWith();
export const texts = (events: any): string[] => { const out: string[] = []; const go = (x: any) => { if (Array.isArray(x)) x.forEach(go); else if (x && typeof x === "object") { if (typeof x.told === "string") out.push(x.told); for (const [k, v] of Object.entries(x)) if (k !== "about") go(v); } }; go(events); return out; };
export class W extends Water {
  g: any; told: any[] = []; said: any = null; log: string[] = []; diff: string | null = null;
  constructor(given: any, g: any = all) { super(given, g); this.g = g; this.told = []; this.diff = null; }
  take(a: any): void {
    const g = this.g ?? (this as any).game;
    let said: any = null; try { said = ahead(g, this.state, a); } catch (e) { said = { err: String(e) }; }
    const r: any = step(g, this.state, a, { events: true });
    if (!r.ok) throw new Error(`refused: ${r.rejected.reason}`);
    this.state = r.state; this.said = said; this.told = toldIn(r.events) as any; this.log = texts(r.events);
    if (said?.told && said.unknown.draws === 0) { const s = JSON.stringify(said.told), d = JSON.stringify(this.told.slice(0, said.told.length)); if (s !== d) this.diff = "AHEAD DIFFERS"; }
  }
  ev(...k: string[]) { return this.told.filter((t: any) => k.includes(t.ev)).map((t: any) => `${t.ev}${t.n}`).join(" "); }
}
let ok = 0, bad = 0;
export function law(id: string, want: any, f: () => any): void {
  let got: any; try { got = f(); } catch (e: any) { got = "THROW " + e.message + (process.env.ST ? e.stack : ""); }
  const a = JSON.stringify(want), b = JSON.stringify(got);
  if (a === b) { ok++; if (process.env.V) console.log(`ok   ${id} ${b}`); } else { bad++; console.log(`BAD  ${id}\n   want ${a}\n   got  ${b}`); }
}
process.on("exit", () => console.log(`${ok} ok, ${bad} bad`));
