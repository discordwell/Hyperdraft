// The first game's content as it stood on 2026-12-22 at dd40f3dc6, frozen for the tests that show what a player does with
// a certain card, foe or case. The game itself is worked on every day, and each change of a card made such a test false
// although nothing in the sims had changed. A test that asks something of the game as it is now imports
// @yard/content-noir; every other one imports this. The rules are the live ones: only the data stands still.
//
// It is `noir` less its rules, written with JSON.stringify. If a change of core's content types breaks it, change the
// data by hand or freeze a newer commit, and then read each number the tests pin again.

import { readFileSync } from "node:fs";
import type { Game } from "@yard/core";
import { noir as live } from "@yard/content-noir";
import type { GameRef } from "../../src/task.ts";

const data = JSON.parse(readFileSync(new URL("first-game.json", import.meta.url), "utf8")) as Omit<Game, "rules">;

export const noir: Game = { ...data, rules: live.rules };

/** The same game for a job that loads it by name on another thread. */
export const FROZEN: GameRef = { module: import.meta.url, export: "noir" };
