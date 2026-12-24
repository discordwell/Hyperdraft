// What each page cannot be seen without: until all of it is here the page before stays, and then everything stands there together (asked for so, 2026-12-24: on a slow line a fight was an empty sky for ten seconds).
import type { GameClient } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./engine.ts";
import { rest, restComes } from "./behind.ts";

/** An address, or a promise for what comes in a way of its own. */
type Need = string | Promise<unknown>;
/** The pages that the first script draws, by the shell's names. */
const FIRST: ReadonlySet<string> = new Set(["title", "newRun", "run"]);

/** The one list: for a page, by the shell's name of it, the most important first. */
export const needsOf = (page: string): readonly Need[] => (FIRST.has(page) || rest() !== null ? [] : [restComes()]);

/** The list as the shell takes it today, one promise for all; null: the page can come at once. */
export const needs: NonNullable<GameClient<Shape>["needs"]> = (page) => { const all = needsOf(page); return all.length === 0 ? null : Promise.all(all); };
