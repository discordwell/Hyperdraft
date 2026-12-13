// The game's page heard (hear.tsx), once a process for a game, whichever audio check asks first. The client is the one
// the game's manifest names under the check's root (as the page checks read it, page/pages.ts `manifestUnder`), and the
// shell's sound is the one under that root when the root holds one: a plant hands in a shell of its own that way
// (harness/plants/audio/shell-deaf.plant.ts), as the page checks' plants hand in a planted page.

import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { clientOf } from "../../../packages/core/node/manifest.ts";
import type { Ctx } from "../types.ts";
import { manifestUnder } from "../page/pages.ts";
import type { Hear, Heard, Install } from "./hear-types.ts";

const YARD = resolve(import.meta.dirname, "../../..");
/** Where the shell's sound is installed, from a yard root. */
export const INSTALL = "packages/shell/src/audio/install.ts";

export type HeardOf = { readonly heard: Heard; readonly client: string } | { readonly state: "blind"; readonly why: string };

const memo = new Map<string, Promise<HeardOf>>();

/** The shell's install a root holds, else the repository's. */
export const installUnder = (root: string): string => (existsSync(join(root, INSTALL)) ? join(root, INSTALL) : join(YARD, INSTALL));

export function heardOf(ctx: Pick<Ctx, "root" | "gameId" | "plant">, acts: number): Promise<HeardOf> {
  const m = manifestUnder(ctx);
  const install = installUnder(ctx.root);
  const key = `${JSON.stringify(m)}|${install}|${ctx.plant ?? ""}`;
  let p = memo.get(key);
  if (p === undefined) {
    p = (async (): Promise<HeardOf> => {
      const c = clientOf(m);
      if (c === null) return { state: "blind", why: `${m.id} has no client yet: yard/games/${m.id}/game.json names none, so no page of it is heard` };
      if (c.kind !== "shell") return { state: "blind", why: `${m.id}'s client is its own app, not drawn by the shell` };
      const { loadClientWith } = await import("../../../packages/shell/node/load.ts");
      const r = await loadClientWith<{ readonly hear: Hear }, never, { readonly installAudio: Install }>(m, join(import.meta.dirname, "hear.tsx"), install);
      if (r.also === null) throw new Error("the shell's sound was not loaded");
      return { heard: await r.other.hear(r.client as never, r.also.installAudio, acts), client: c.module };
    })();
    memo.set(key, p);
  }
  return p;
}
