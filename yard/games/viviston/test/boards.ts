// Boards that together have every group of ships, every part, place and person of the game on them.
import { ARMS } from "../content/arms.ts";
import { PARTS } from "../content/cards.ts";
import { GROUPS } from "../content/groups.ts";
import { PEOPLE } from "../content/people.ts";
import { door as makeDoor } from "../fight/door.ts";
import { step } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { board, BOOK, K } from "./board.ts";

const door = makeDoor(BOOK);
/** What the page is given to offer: just what the game gives it, never more. */
export const keysOf = (s: State): string[] => door.legal(s).map((a) => a.key);
/** The same without the end of the turn. */
export const acts = (s: State): string[] => keysOf(s).filter((k) => k !== "end");

/** So many acts are played, picked by the number. */
export const on = (s: State, seed: number, many: number): State => { let at = s; for (let i = 0; i < many && at.over === null; i++) { const all = acts(at); if (all.length === 0) break; at = step(K, at, all[(seed * 613 + i * 7907) % all.length]!).state; } return at; };
const some = <T extends object>(of: T, from: number, many: number): string[] => Object.keys(of).flatMap((_, i, all) => (i < many ? [all[(from + i) % all.length]!] : []));
/** Four hands on one another and on a ship, and three that are free: nobody could bring one to the hand he meant (2026-12-27). */
function chain(): State { let s = board({ hand: ["palm", "mother", "mother", "somebodysAnchor", "mother", "palm", "greatArm"], deck: ["palm"], foes: ["picket", "bumboat"], crates: 4, turn: 3 }); for (const key of ["grab:a0:f1", "grab:a1:a0", "grab:a2:a1", "grab:a3:a2"]) s = step(K, s, key).state; return s; }
/** Seven hands on one ship, most of them done, and two that are to act: on a phone one of those could not be had at its own palm (a player, 2026-12-28). */
function crowd(): State { let s = board({ hand: ["palm", "longNose", "seam", "niceGun", "bootScraper", "palm", "coldHands+own", "oneWithButtons"], foes: ["lightsOutAtNine"], turn: 1 }); for (const i of [0, 1, 2, 3, 6]) s = step(K, s, `grab:a${i}:f1`).state; return { ...s, arms: s.arms.map((a) => (a.id === "a4" || a.id === "a5" ? { ...a, on: "f1" } : a)) }; }
/** A lance with a container before the last bay, and across that bay the arm of a hand on a ship: whoever was brought to the lance had that hand (a player, 2026-12-28). */
const crossed = (): State => board({ hand: ["longNose", "cargoVise", "palm", "palm"], foes: ["ram", "monitor"], things: [{ kind: "crate", n: 15, in: "a0", rib: 0 }], on: { a1: "f2" }, turn: 3, crates: 2 });
/** One fight for every group, five hands and somebody aboard each, so that every ship, part, place and person comes; a third of them at its beginning, a third after three acts, a third in the next turn. */
export const FIGHTS = Object.entries(GROUPS).map(([group, { foes }], i) => {
  const s = board({ hand: some(PARTS, 5 * i, 5), foes, people: some(PEOPLE, i, 1), places: some(ARMS, i, 5), crates: 4, wounds: { [i % 5]: 6 }, things: [{ kind: "wreck" }], hard: i % 2 === 1, seed: i + 1, turn: 2 }), later = on(s, i, 3), next = i % 3 === 0 ? s : i % 3 === 1 ? later : on(step(K, later, "end").state, i + 5, 3);
  return { group, s: next.over === null ? next : s, phone: i % 2 === 1 };
}).concat([false, true].flatMap((phone) => [{ group: "a chain of hands", s: chain(), phone }, { group: "seven hands on one ship", s: crowd(), phone }, { group: "a lance under the arm of another hand", s: crossed(), phone }]));
