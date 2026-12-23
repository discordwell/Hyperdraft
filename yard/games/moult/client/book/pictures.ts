// The grounds of the book, which stand on a field of their own (Field.tsx) and are cut clear where the sky would be.
// Where one is not painted yet: the wood, for a place of the wood; the floor of its act, for the others (places.tsx).

import { beasts3 } from "../../content/foes/act3.ts";
import { PLACES } from "./grounds.ts";

export const GROUNDS: Readonly<Record<string, string>> = { ...Object.fromEntries(["hollow-beech", "fallen-oak", "sand-pit", "chalk-hole"].map((g) => [`ground/${g}`, PLACES["ground/hanger-wood"]!])), ...PLACES };

const LAST = new Set(beasts3.map((e) => `enemy/${e.id}`));
/** Whether one of these is a foe of the last act, by the names the stage has for them. */
export const atKings = (foes: readonly string[]): boolean => foes.some((f) => LAST.has(f));
/** The ground a fight is really on: the stage calls every ground without an old picture the wood (stage/scene.ts `groundOf`), and those are the King's. */
export const placed = <G extends string | null>(ground: G, kings: boolean): G | "ground/king-back" => (kings && ground === "ground/hanger-wood" ? "ground/king-back" : ground);
