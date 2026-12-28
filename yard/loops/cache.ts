import { join } from "node:path";

/** A game's graphics records under `yard/`, out of git: `loops/.cache/<game>/`, one folder a game. */
export const gameCache = (gameId: string): string => join("loops", ".cache", gameId);

/** Both sides of every break of a run and what a reader who knows nothing said of them, `reader.md`, under `yard/` (harness/film/seams.ts). */
export const seamsSubdir = (gameId: string): string => join(gameCache(gameId), "film/seams");

/** The opening before the game's script beside the same with it, `sheet.jpg`, under `yard/` (harness/film/before.ts). */
export const beforeSubdir = (gameId: string): string => join(gameCache(gameId), "film/before");

/** All pictures of a game on sheets by who is in them, under `yard/` (tools/art/people.py). */
export const peopleSubdir = (gameId: string): string => join(gameCache(gameId), "people");

/** A game's frame facts under `yard/`. */
export const factsSubdir = (gameId: string): string => join(gameCache(gameId), "facts");
