// The toy's rules behind the board's seam, so that the board can be worked on alone.

import * as R from "../../../../../design/viviston/hands/rules.mjs";
import type { Fight, Rules } from "../seam.ts";

const LOOKS: Readonly<Record<string, string>> = { palm: "plain", sling: "coil", seam: "seam", hook: "hook", vise: "clamp", mother: "plain", cluster: "small", catcher: "net", whip: "tongue", mouth: "maw", nursery: "bell", tether: "coil", fist: "fist", plate: "shield", itch: "claw", every: "small", raw: "claw", scab: "seam", breath: "bell", nerve: "gun", great: "claw" };
const rib = (n: number): string => ["the bow", "the fore ribs", "midships", "the after ribs", "the stern"][n] ?? "";
export const toy: Rules & { start: typeof R.start; legal(f: Fight): string[]; step: typeof R.step } = {
  start: R.start,
  legal: (f: Fight) => R.legal(f).map((a) => a.key),
  step: (f: Fight, key: string) => R.step(f, key),
  can: (f, key) => R.legal(f).some((a) => a.key === key),
  tries: (f, key) => R.step(f, key), doings: () => [], begun: () => [],
  ends: (f) => R.step(f, "end"),
  power: (f, a, on) => R.power(f, a, on),
  gripOn: (f, id) => R.gripOn(f, id),
  tows: () => [], ties: () => [],
  pull: (_f, x) => { const p = R.FOES[x.kind]!.pull; return p > 50 ? null : p; },
  guarded: () => false,
  caught: (f, x) => R.caught(f, x),
  goesOn: () => false, crown: () => false,
  aims: (_f, _foe, a) => a.rib,
  reach: () => null,
  front: (f, r) => R.front(f, r)?.id ?? null,
  keeps: (f) => R.keeps(f).map((k) => k.id), kept: () => new Map(), behind: () => 0, takes: () => true,
  looks: (a) => ({ looks: LOOKS[a.card] ?? "plain", metal: ["vise", "nerve", "great"].includes(a.card) }),
  name: (a) => R.CARDS[a.card]!.name,
  grown: () => null, plus: () => "",
  slot: () => "",
  changes: () => false, tosses: () => false, hauls: () => false, idle: () => null, flails: () => null, lends: () => "", forHand: () => false, relieves: () => false, word: () => null, orders: () => false,
  who: (kind) => R.FOES?.[kind]?.name ?? kind,
  noun: (x) => x.kind,
  notice: () => null,
  signs: () => ({ icons: [], words: null }),
  returns: () => null,
  ready: () => null,
  pieces: () => null,
  haulers: () => null, keepsOff: () => null,
  glass: () => null,
  overNext: () => null,
  weakest: (f: Fight) => [...f.foes].sort((a, b) => a.hull - b.hull)[0],
  means: () => "",
  blunt: () => false,
  bruises: () => null,
  gets: () => "",
  best: () => null,
  arm: () => null,
  pays: () => 1,
  took: () => "",
  refuses: () => null,
  stands: () => [],
  crates: { n: 7 }, dark: 99, cargo: 0, relights: 1,
  dims: () => false, battle: () => null, readies: () => null,
  over: () => null,
  next: () => null,
  owes: () => [],
  short: (a) => R.CARDS[a.card]!.text,
  bulk: (kind) => ({ gnat: 0.66, pike: 1, mortar: 1.25, comb: 1.6, warden: 1.8, claw: 0.6 })[kind] ?? 1,
  fresh: (a) => R.CARDS[a.card]!.grip,
  places: () => 1,
  paid: (f) => toy.ends(f).state,
  tell(f: Fight, id: string) {
    const a = f.arms.find((x) => x.id === id), x = f.foes.find((q) => q.id === id), t = f.things.find((q) => q.id === id);
    if (a !== undefined) return { title: R.CARDS[a.card]!.name, words: R.CARDS[a.card]!.text };
    if (x !== undefined) {
      const now = x.acts.map((q) => (q.t === "shot" ? `Shoots ${q.n} at ${rib(q.rib ?? 0)}` : q.t === "lob" ? `Lobs a slug of ${q.n} at ${rib(q.rib ?? 0)}` : "Sends a Snatcher")).join(". ");
      return { title: R.FOES[x.kind]!.name, words: x.kind === "claw" ? "Has one of her hands." : `Caught at grip ${R.FOES[x.kind]!.pull}.`, now: now === "" ? "" : `${now}.` };
    }
    if (t !== undefined) return { title: `${(t as { name?: string }).name ?? "Slug"} ${t.n}`, words: typeof t.land === "number" ? `Lands on ${rib(t.land)} this turn.` : t.left !== null && !f.arms.some((q) => q.on === id) ? (t.left > 0 ? `Drifts off in ${t.left + 1} turns.` : "Drifts off this turn.") : "" };
    const w = f.wounds[+id.slice(1)];
    return { title: `Wound ${w?.n ?? 0}`, words: "" };
  },
};
