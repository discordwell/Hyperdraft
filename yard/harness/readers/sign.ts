// Signed answers (the HD notes, 2026-12-09: "a seat could write answers by hand and the check would count them"). The
// reader cache sits in the game's folder, which the graphics lane's seat writes, so an answer typed into
// `answers.jsonl` was counted like a model's. The reader stage now signs every answer and calibration it writes with a
// key of this machine's (an HMAC), with the game's id inside what is signed (the HE check, 2026-12-09: one game's signed
// answers copied into another's folder counted), and the cache counts only what verifies for its game. The job runner
// signs its results with the same key (harness/cmd/job.ts).
//
// The key lies outside every worktree, in the repository's git folder (`<git common dir>/yard/reader-key`, beside the
// lanes' config), so no lane commits it and every lane of this machine reads it. A root outside any repository (a
// test's) keeps it in `<root>/.yard-reader-key`. `YARD_READER_KEY_FILE` names another file.
//
// Its limit: it tells the stage's writing from a line typed or edited in the file, and from answers copied from
// another machine. It does not stop a seat that runs this module's signing on purpose: the key is readable by anything
// that runs on this machine as the operator. Answers written on another machine verify only there, so a clone asks its
// pages again.

import { spawnSync } from "node:child_process";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join } from "node:path";

/** A value's JSON with every object's keys sorted: what a signature covers. */
export function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (v !== null && typeof v === "object")
    return `{${Object.keys(v)
      .filter((k) => k !== "sig" && (v as Record<string, unknown>)[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonical((v as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  return JSON.stringify(v);
}

/** Where this machine's reader key is for a root (the yard/ folder). */
export function keyFile(root: string): string {
  const named = process.env["YARD_READER_KEY_FILE"];
  if (named !== undefined && named !== "") return named;
  const r = spawnSync("git", ["rev-parse", "--git-common-dir"], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) return join(root, ".yard-reader-key");
  const common = r.stdout.trim();
  return join(isAbsolute(common) ? common : join(root, common), "yard", "reader-key");
}

export type Signer = { readonly id: string; sign(v: unknown): string; verify(v: unknown & { readonly sig?: string }): boolean };

/** The key's signer, or null when the key is not there and `create` is false. */
export function signerAt(file: string, create: boolean): Signer | null {
  if (!existsSync(file)) {
    if (!create) return null;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${randomBytes(32).toString("hex")}\n`, { flag: "wx" });
    chmodSync(file, 0o600);
  }
  const key = Buffer.from(readFileSync(file, "utf8").trim(), "hex");
  const id = createHash("sha256").update(key).digest("hex").slice(0, 8);
  const mac = (v: unknown) => createHmac("sha256", key).update(canonical(v)).digest("hex");
  return {
    id,
    sign: mac,
    verify(v) {
      if (typeof v.sig !== "string" || v.sig.length !== 64) return false;
      return timingSafeEqual(Buffer.from(v.sig, "hex"), Buffer.from(mac(v), "hex"));
    },
  };
}
