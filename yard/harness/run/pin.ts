// The release pin (DESIGN 2.4). The trunk is the branch the public site is built from, and another session may deploy
// the site for its own reasons, so a push is not a release. Each game has `games/<id>/release.json`, which names one
// commit; the shelf's build reads it and builds that commit. A game with no pin is not on the shelf.
//
// Only F7 moves the pin, and only after the owner's yes (L97, L98): the file carries the owner's words and when they
// were said. `stage end` refuses any other stage whose diff moves a pin, and an F7 diff whose pin lacks the yes.
//
//   { "commit": "<sha>", "yes": { "said": "<the owner's words>", "at": "<iso>" }, "moved": "<iso>" }

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Fault } from "./guard.ts";
import { gitTry, isAncestor, sha } from "./lanes.ts";

/** The one stage that moves a pin (2.2: F7 shelf). */
export const PIN_STAGE = "F7";

export const pinPath = (game: string): string => `yard/games/${game}/release.json`;
const PIN_FILE = /^yard\/games\/([^/]+)\/release\.json$/;

export type Pin = { readonly commit: string; readonly yes: { readonly said: string; readonly at: string }; readonly moved: string };

/** The pin in `text`, or why it is not one. */
export function parsePin(text: string): Pin | string {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return "is not JSON";
  }
  const p = raw as Partial<Record<keyof Pin, unknown>>;
  if (typeof p.commit !== "string" || !/^[0-9a-f]{7,40}$/.test(p.commit)) return "names no commit";
  const yes = p.yes as { said?: unknown; at?: unknown } | undefined;
  if (typeof yes !== "object" || yes === null || typeof yes.said !== "string" || yes.said.trim() === "" || typeof yes.at !== "string" || Number.isNaN(Date.parse(yes.at)))
    return "carries no owner's yes (the owner's words and when they were said)";
  if (typeof p.moved !== "string" || Number.isNaN(Date.parse(p.moved))) return "says not when it was moved";
  return { commit: p.commit, yes: { said: yes.said, at: yes.at }, moved: p.moved };
}

/** The game's pin at `rev`, null when it has none, or why the file is not a pin. */
export function readPin(repo: string, rev: string, game: string): Pin | null | string {
  const r = gitTry(repo, ["show", `${rev}:${pinPath(game)}`]);
  return r.code !== 0 ? null : parsePin(r.out);
}

/** The faults for every release pin among `touched` (paths a stage's diff changes). */
export function pinFaults(repo: string, head: string, stage: string, game: string, touched: readonly string[]): Fault[] {
  const out: Fault[] = [];
  for (const path of touched) {
    const m = PIN_FILE.exec(path);
    if (m === null) continue;
    const of = m[1]!;
    if (stage !== PIN_STAGE || of !== game) {
      out.push({ code: "pin.moved", path, message: `${stage} moves ${of}'s release pin; only ${game === of ? "F7" : `${of}'s F7`} moves it, after the owner's yes (2.4)` });
      continue;
    }
    const now = readPin(repo, head, of);
    if (now === null) out.push({ code: "pin.removed", path, message: "F7 removes the pin; a game leaves the shelf only by the owner's hand" });
    else if (typeof now === "string") out.push({ code: now.includes("yes") ? "pin.no-yes" : "pin.malformed", path, message: `the pin ${now}; it moves only after the owner's yes (L98)` });
    else if (sha(repo, now.commit) === null || !isAncestor(repo, now.commit, head)) out.push({ code: "pin.unknown-commit", path, message: "the pin names a commit this stage's head does not hold" });
  }
  return out;
}

/**
 * Writes the pin in F7's worktree. The caller has checked that F7 holds the lane; `said` is the owner's yes as said.
 * Returns the file's path from the repository root.
 */
export function writePin(worktree: string, game: string, commit: string, said: string, at: string): string {
  const full = sha(worktree, commit);
  if (full === null) throw new Error(`no commit '${commit}'`);
  if (said.trim() === "") throw new Error("the pin moves only with the owner's yes, in the owner's words");
  const pin: Pin = { commit: full, yes: { said: said.trim(), at }, moved: at };
  const file = join(worktree, pinPath(game));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(pin, null, 2)}\n`);
  return pinPath(game);
}
