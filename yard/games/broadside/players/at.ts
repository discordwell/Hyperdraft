// A saved run standing at any place, to open the page there: `node players/at.ts <where> --hash <h> [--seed 1] [--hull 40]
// [--gold 120]` prints the save the page keeps under yard.broadside.save; the hash is contentHash in the built game's
// save-format.json. <where>: a stop's id (junkyard), chart, chart:2, seam:1, won,
// lost, fight:<group>, dock. `--says '[{"who":"gloria","says":"No.","fails":true}]'`: heard as the page opens.

import { parseArgs } from "node:util";
import { book, run } from "../content/index.ts";
import type { Place, RunState } from "../../../packages/run/src/types.ts";

/** A run some way in, moved to a place. */
export function stateAt(where: string, { seed = 1, hull, gold }: { readonly seed?: number; readonly hull?: number | undefined; readonly gold?: number | undefined } = {}): RunState {
  const press = (s: RunState, key: string): RunState => {
    const r = run.step(s, key);
    if (!r.ok) throw new Error(r.why);
    return r.state;
  };
  let s = run.newRun({ seed, difficulty: "regular" });
  while (s.asks.length > 0) s = press(s, run.legal(s)[0]!.key);
  const [what = "", which = ""] = where.split(":");
  const event = book.events[what];
  const act = event ? (event.acts?.[0] ?? 2) : what === "fight" ? (book.groups[which]?.act ?? 1) : what === "won" ? 3 : Number(which) || 1;
  const first = s.chart.stops.find((x) => x.row === 0)!;
  s = { ...s, path: [first.id], hull: hull ?? 44, gold: gold ?? 120 };
  while (s.act < act) s = press({ ...s, place: { at: "seam" } }, "on");
  if (event) return { ...s, hull: hull ?? 44, place: { at: "event", id: what }, deck: [...s.deck, ...(event.after === "bag" ? ["bag"] : event.after === "oldTicket" ? ["yellow"] : []).map((id) => ({ uid: "x0", id, level: 0 }))] };
  const places: Readonly<Record<string, Place>> = { chart: { at: "chart" }, seam: { at: "seam" }, won: { at: "end", won: true }, lost: { at: "end", won: false }, dock: { at: "dock" } };
  if (places[what]) return { ...s, hull: what === "lost" ? 0 : s.hull, place: places[what] };
  if (what === "fight") {
    const g = book.groups[which]!;
    const fight = book.door.start({ seed, act, rank: g.rank, group: which, foes: g.foes, deck: s.deck, artifacts: s.artifacts, hull: s.hull, hullMax: s.hullMax, rules: book.numbers.rules });
    return { ...s, place: { at: "fight", rank: g.rank, group: which, then: [], fight } };
  }
  throw new Error(`no such place: ${where}`);
}

if (import.meta.main) {
  const { positionals, values } = parseArgs({ allowPositionals: true, options: { seed: { type: "string" }, hull: { type: "string" }, gold: { type: "string" }, hash: { type: "string", default: "" }, says: { type: "string" } } });
  const n = (v: string | undefined): number | undefined => (v === undefined ? undefined : Number(v));
  const at = stateAt(positionals[0] ?? "chart", { seed: n(values.seed) ?? 1, hull: n(values.hull), gold: n(values.gold) });
  const state = values.says === undefined || at.story === null ? at : { ...at, story: { ...at.story, now: { n: 1, lines: JSON.parse(values.says) } } };
  process.stdout.write(JSON.stringify({ v: 2, game: "broadside", schema: 1, contentHash: values.hash, variant: null, state, profile: { runs: 0, won: 0 }, kept: null, rec: null, undo: null }));
}
