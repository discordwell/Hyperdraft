// The grounds of the book, which stand on a field of their own (Field.tsx) and are cut clear where the sky would be.

import { beasts3 } from "../../content/foes/act3.ts";

const at = (name: string): string => new URL(`./pic/${name}.webp`, import.meta.url).href;
export const GROUNDS: Readonly<Record<string, string>> = Object.fromEntries(["hanger-wood", "hollow-beech", "fallen-oak", "sand-pit", "chalk-hole"].map((g) => [`ground/${g}`, at("hanger-wood")]));

const LAST = new Set(beasts3.map((e) => `enemy/${e.id}`));
/** Whether one of these is a foe of the last act, by the names the stage has for them. */
export const atKings = (foes: readonly string[]): boolean => foes.some((f) => LAST.has(f));
/** The ground a fight is really on: the stage calls every ground without an old picture the wood (stage/scene.ts `groundOf`), and those are the King's. */
export const placed = <G extends string | null>(ground: G, kings: boolean): G | "ground/king-back" => (kings && ground === "ground/hanger-wood" ? "ground/king-back" : ground);
