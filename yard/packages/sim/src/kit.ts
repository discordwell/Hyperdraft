// The kit: the few files that play a hosted build with the players of today. A hosted build is a pinned commit, some
// hundreds of commits from this one, and runs its own engine and its own sim. The kit goes to the build: its files are
// copied into a folder of their own beside the build's sim (`packages/sim/kit-<hash>/`) and run there, on the build's own
// strongest player. Nothing of the build is written over but what kit-mend.ts mends in its search.
//
// A kit file imports other kit files ("./x.ts"), `node:` modules, `@yard/core`, and the build's own sim ("../src/x.ts",
// which from this folder is this folder). A name some build lacks is read off the whole module and looked for first.
// Types may come from anywhere: they are gone when the file runs. test/build-kit.test.ts holds the files to it.

import { createHash, randomBytes } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { MENDS } from "./kit-mend.ts";

/** THE KIT'S FILES. One that lays something on a player also has its entry in kit-play.ts `LAYS`. */
export const KIT = ["kit-row.ts", "kit-record.ts", "kit-play.ts", "kit-worker.ts", "round-trip.ts", "route-chain.ts", "route-price.ts", "road.ts", "camp.ts", "habits.ts", "habits-rule.ts", "first-meeting.ts", "overlooks.ts", "blind.ts", "known-cards.ts", "signed-table.ts", "genre.ts", "faces.ts", "pace.ts", "becoming.ts", "bigger.ts", "worth.ts", "weigh-draft.ts", "genre-draft.ts", "trial-draft.ts", "plans.ts", "plan-draft.ts", "lineup.ts", "contest.ts", "deck-trials.ts", "opening.ts", "acts.ts", "own-pilot.ts", "turned.ts", "saved.ts", "position.ts", "given.ts", "from-act.ts", "stay.ts", "looks.ts", "ahead.ts", "doors/core.ts"] as const;

const SRC = import.meta.dirname;

/** The kit as it stands here, the mends it makes to a build included: a hash of its files, short. */
export function kitHash(src: string = SRC): string {
  const h = createHash("sha256");
  for (const f of [...KIT, ...MENDS]) h.update(`${f}\n`).update(readFileSync(join(src, f)));
  return h.digest("hex").slice(0, 8);
}

/** Copies the kit into the build whose yard folder is `yard`, once, and returns its folder there. Two commands may do it at once. */
export function layKit(yard: string, src: string = SRC): string {
  const at = join(yard, "packages/sim", `kit-${kitHash(src)}`);
  if (existsSync(at)) return at;
  const part = `${at}.${process.pid}-${randomBytes(3).toString("hex")}`;
  mkdirSync(part);
  for (const f of KIT) {
    mkdirSync(dirname(join(part, f)), { recursive: true });
    copyFileSync(join(src, f), join(part, f));
  }
  try {
    renameSync(part, at);
  } catch (e) {
    rmSync(part, { recursive: true, force: true });
    // Another command's copy got there first: it is the same files.
    if (!existsSync(at)) throw e;
  }
  return at;
}
