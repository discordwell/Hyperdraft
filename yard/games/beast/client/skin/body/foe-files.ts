/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
// Fetches the bodies of whoever comes for him (skin/figures/foes/*.glb; foes.ts), some 650 KB each: those of the room he is
// in and of the rooms he can go to next (../../foes-next.ts), one behind the other, and one that somebody stands on the stage
// without before any that is only ahead. Nothing waits for them: whoever's file is not here stands there as his picture. On a
// slow line a first copy of each comes before the whole ones (the shell's node/first-copy.ts), and a hand's screen has the
// files with smaller pictures. What reads such a file is a part of the script of its own, the one his own body has.

import { unavailable } from "../../../../../packages/shell/src/cinema/available.ts";
import { slowLine } from "../../../../../packages/shell/src/art/line.ts";
import { onHand, until, wantBody } from "./files.ts";
import { FOES, foeIs, foeNow, foesComing, onFoes, type FoeId } from "./foes.ts";

type Urls = Readonly<Record<string, string>>;
const WHOLE: Urls = import.meta.glob<string>("../figures/foes/*.glb", { query: "?url", import: "default", eager: true });
const SMALL: Urls = import.meta.glob<string>("../figures/foes/*.glb", { query: "?url&small", import: "default", eager: true });
const FIRST: Urls = import.meta.glob<string>("../figures/foes/*.glb", { query: "?url&first", import: "default", eager: true });
const urlIn = (from: Urls, id: FoeId): string | undefined => from[`../figures/foes/${id}.glb`];

/** Those that are here in their first copy and no better. */
const rough = new Set<FoeId>();
/** What somebody stands without now, or a picture waits for; and what is ahead of him, the next one first. */
const asked = new Set<FoeId>();
let ahead: readonly FoeId[] = [];
let busy = false;

/** The next to fetch: whoever is not here at all before one that is here in his first copy. */
function next(): FoeId | undefined {
  const line = [...asked, ...ahead].filter((id) => urlIn(WHOLE, id) !== undefined && (foeNow(id) === null || rough.has(id)));
  return line.find((id) => foeNow(id) === null) ?? line[0];
}
async function goes(): Promise<void> {
  if (busy || unavailable()) return;
  busy = true;
  // The Beast before them: he is in every room.
  await wantBody();
  for (let id = next(); id !== undefined; id = next()) {
    const whole = urlIn(onHand() ? SMALL : WHOLE, id)!, first = urlIn(FIRST, id), firstOnly = foeNow(id) === null && first !== undefined && slowLine();
    const { readFigure, worn } = await until(() => import("./worn.ts")), figure = await until(() => readFigure(firstOnly ? first : whole));
    if (firstOnly) rough.add(id); else { rough.delete(id); asked.delete(id); }
    foeIs(id, { figure, wears: id === "ruth" ? (await until(() => import("./ruth.ts"))).wearsRuth : worn });
  }
  busy = false;
}

/** The bodies of the room he is in, then those of the rooms he can go to next: in the place of whatever was ahead of him before. */
export function foesAhead(ids: readonly FoeId[]): void {
  ahead = ids;
  void goes();
}
/** Has one fetched before those that are only ahead. */
function wantFoe(id: FoeId): void {
  asked.add(id);
  void goes();
}
/** The same for a picture somebody is in, done as he can stand in it; at once where he never can. */
export function foeHere(id: FoeId): Promise<void> {
  if (unavailable() || urlIn(WHOLE, id) === undefined || foeNow(id) !== null) return Promise.resolve();
  wantFoe(id);
  return new Promise((done) => {
    const stop = onFoes(() => {
      if (foeNow(id) === null) return;
      stop();
      done();
    });
  });
}

if (!unavailable()) foesComing((Object.keys(FOES) as FoeId[]).filter((id) => urlIn(WHOLE, id) !== undefined), wantFoe);
