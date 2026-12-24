// What a player knows of a game, kept in a file between one count and the next. A game that has changed since is gone on
// with: what is known of it is nearly right, and the next rounds make it so.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { Known } from "./loop.ts";
import { NOTHING } from "./loop.ts";
import type { Sum, Worth } from "./worth.ts";

const fileOf = (game: string): string => fileURLToPath(new URL(`../out/${game}.known.json`, import.meta.url));

type Flat = { readonly base: number; readonly by: readonly (readonly [string, readonly [number, number]])[] };
type FlatWorth = Flat & { readonly acts?: readonly (readonly [number, Flat])[] };
const flat = (w: Sum): Flat => ({ base: w.base, by: [...w.by] });
const round = (w: Flat): Sum => ({ base: w.base, by: new Map(w.by) });

export function keep(game: string, k: Known): string {
  const file = fileOf(game);
  mkdirSync(dirname(file), { recursive: true });
  const worth: FlatWorth = { ...flat(k.worth), acts: [...(k.worth.acts ?? [])].map(([a, w]) => [a, flat(w)] as const) };
  writeFileSync(file, JSON.stringify({ ...k, worth, lessons: k.lessons.map((l) => ({ ...l, stood: l.stood.map((s) => [...s]) })) }));
  return file;
}

export function recall(game: string): Known {
  const file = fileOf(game);
  if (!existsSync(file)) return NOTHING;
  const j = JSON.parse(readFileSync(file, "utf8")) as Omit<Known, "worth" | "lessons"> & { readonly worth: FlatWorth; readonly lessons: readonly { readonly act: number; readonly foesAtFirst: number; readonly came: number; readonly stood: readonly (readonly (readonly [string, number])[])[] }[] };
  const worth: Worth = { ...round(j.worth), acts: new Map((j.worth.acts ?? []).map(([a, w]) => [a, round(w)])) };
  return { ...j, worth, lessons: j.lessons.map((l) => ({ ...l, stood: l.stood.map((s) => new Map(s)) })) };
}
