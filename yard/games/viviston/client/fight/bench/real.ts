// The fight itself behind the bench, from any position: ?real=picket,limpet&deck=palm,whip+own&arms=7&crates=16&turn=8&wounds=0:5,2:11&people=cook&lights=30&hulls=3,4&places=davit,plain,shyOne

import { STARTER } from "../../../content/cards.ts";
import { book } from "../../../content/game.ts";
import type { Door } from "../../../fight/door.ts";
import type { State } from "../../../fight/types.ts";
import type { Way } from "../../../rules/types.ts";
import type { Ev, Fight } from "../seam.ts";

const door = book.door as Door;
export function realFight(q: URLSearchParams): { readonly see: () => Fight; readonly legal: () => string[]; act(key: string): readonly Ev[]; back(): boolean; readonly crates: number } {
  const list = (name: string, or: string): string[] => (q.get(name) ?? or).split(",").filter((x) => x !== "");
  const crates = +(q.get("crates") ?? 9);
  let s = door.start({
    seed: +(q.get("seed") ?? 1), act: +(q.get("act") ?? 1) as 1, rank: (q.get("rank") ?? "fight") as "fight", group: "", foes: list("real", "picket,limpet"), deck: list("deck", STARTER.join()).map((x, i) => { const [id = "", way] = x.split("+"); return { uid: `c${i}`, id, level: way === undefined ? 0 : 1, way: (way ?? null) as Way | null, from: "start" }; }),
    people: list("people", "").map((id) => ({ id, counts: {} })), arms: Array.from({ length: +(q.get("arms") ?? 5) }, (_, i) => list("places", "")[i] ?? "plain"), blood: +(q.get("blood") ?? 70), bloodMax: 70, containers: crates, lights: +(q.get("lights") ?? 38), ...(q.has("battle") ? { battle: true as const } : {}), rules: { foeHits: 1 } as never, begins: [], carry: {},
  });
  s = { ...s, turn: +(q.get("turn") ?? 1), wounds: s.wounds.map((w, i) => { const n = list("wounds", "").map((x) => x.split(":").map(Number)).find(([r]) => r === i)?.[1]; return n === undefined ? w : { ...w, n, was: n }; }) };
  const hulls = list("hulls", "").map(Number);
  if (hulls.length > 0) s = { ...s, foes: s.foes.map((f, i) => ({ ...f, hull: hulls[i] ?? f.hull })) };
  const before: State[] = [];
  return {
    see: () => door.see(s) as unknown as Fight, legal: () => door.legal(s).map((a) => a.key), crates,
    act(key) { const a = door.read(s, key); if (a === null) return []; const it = door.step(s, a); if (it.reveals) before.length = 0; else before.push(s); s = it.state; return it.events as readonly Ev[]; },
    back() { const b = before.pop(); if (b === undefined) return false; s = b; return true; },
  };
}
