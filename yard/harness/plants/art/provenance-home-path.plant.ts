// A picture's provenance as the image tool wrote it before (ask T6-sidecar-paths): its out, its reference, its session
// and its saved image each an absolute path, two of them in the home folder, which names the account. Written into a
// folder of the test's own; `art.public-paths` must fail it, and pass the same file with its paths shown.

import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import type { PathsCtx } from "../../checks/art/public-paths.check.ts";
import { tempDir } from "../../../packages/tmp/src/index.ts";

/** A provenance file in a new folder: with absolute paths (`absolute`), or shown from the repository's root and ~. */
export function provenanceFolder(absolute: boolean): string {
  const dir = tempDir("yard-public-paths-");
  const raw = join(dir, "raw");
  mkdirSync(raw, { recursive: true });
  const home = homedir();
  const at = (repoPath: string, homePath: string) => (absolute ? { repo: join(dir, repoPath), home: join(home, homePath) } : { repo: repoPath, home: `~/${homePath}` });
  const out = at("art-runs/yard-lamp/raw/card.lamp.png", ".codex/sessions/2026/12/10/rollout-x.jsonl");
  const saved = at("art-runs/yard-lamp/ref.png", ".codex/generated_images/x/exec-y.png");
  const meta = { out: out.repo, prompt: "A lamp.", transparent: false, refs: [{ path: saved.repo, sha256: "0" }], session_rollout: out.home, raw_saved_path: saved.home, width: 1, height: 1 };
  writeFileSync(join(raw, "card.lamp.png.json"), `${JSON.stringify(meta, null, 1)}\n`);
  return dir;
}

const plant: Plant = {
  id: "art.provenance-home-path",
  rows: [],
  what: "a picture's provenance whose paths are absolute, two in the home folder",
  async make(game, ctx) {
    const planted: PathsCtx = { ...ctx, folders: [provenanceFolder(true)], plant: plant.id };
    return { game, ctx: planted };
  },
};

export default plant;
