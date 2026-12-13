// The ports a graphics loop serves its client on (ask delve T7-input-port, 2026-12-11). The loops serve on
// YARD_GFX_PORT, 4831 when it is unset, and the shell's input contract spec on that port plus seven
// (packages/shell/gfx/input/contract.spec.ts). A play server another session left running on 4838 made the second
// game's input loop fail a spec with "address already in use" and then a crash, a red spec for a held port. So a loop
// with no YARD_GFX_PORT takes the first span of free ports it finds, and one given YARD_GFX_PORT says which port of it
// is held, and by what, instead of failing a spec on it.

import { spawnSync } from "node:child_process";
import { type AddressInfo, createServer } from "node:net";

/** How many ports from YARD_GFX_PORT up the loops serve on: the input contract spec serves on the eighth. */
export const PORT_SPAN = 8;

/** Whether nothing listens on `port` of 127.0.0.1 now. */
export function portFree(port: number): Promise<boolean> {
  return new Promise((done) => {
    const srv = createServer();
    srv.once("error", () => done(false));
    srv.listen(port, "127.0.0.1", () => srv.close(() => done(true)));
  });
}

/** A port the system gives out now: the start of a span to try. */
async function systemPort(): Promise<number> {
  const srv = createServer();
  await new Promise<void>((done) => srv.listen(0, "127.0.0.1", done));
  const port = (srv.address() as AddressInfo).port;
  await new Promise<void>((done) => srv.close(() => done()));
  return port;
}

/** The first base of `candidates` whose span of ports is all free, or null after `tries`. */
export async function freeSpan(span = PORT_SPAN, candidates: () => Promise<number> = systemPort, tries = 20): Promise<number | null> {
  for (let i = 0; i < tries; i++) {
    const base = await candidates();
    if (base + span - 1 > 65535) continue;
    let all = true;
    for (let k = 0; k < span && all; k++) all = await portFree(base + k);
    if (all) return base;
  }
  return null;
}

/** What holds a port, by its process's name and id, as `lsof` says; null when it cannot say. */
function holderOf(port: number): string | null {
  const r = spawnSync("lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN", "-Fpc"], { encoding: "utf8", timeout: 5000 });
  if (r.status !== 0) return null;
  const pid = /^p(\d+)$/m.exec(r.stdout)?.[1];
  const cmd = /^c(.+)$/m.exec(r.stdout)?.[1];
  return pid === undefined ? null : `${cmd ?? "a process"} (process ${pid})`;
}

/**
 * The port a loop serves from: YARD_GFX_PORT when every port of its span is free, else what holds one; with none named,
 * a span of free ports. `env` is the loop's environment.
 */
export async function loopPort(env: NodeJS.ProcessEnv = process.env, candidates?: () => Promise<number>): Promise<{ readonly port: number; readonly said: string } | { readonly held: string }> {
  const named = env["YARD_GFX_PORT"];
  if (named !== undefined && named !== "") {
    const base = Number(named);
    for (let k = 0; k < PORT_SPAN; k++)
      if (!(await portFree(base + k))) {
        const by = holderOf(base + k);
        return { held: `port ${base + k} (YARD_GFX_PORT ${base}${k === 0 ? "" : ` and ${k}`}) is held by ${by ?? "another program"}; unset YARD_GFX_PORT and the loop takes free ports, or name another` };
      }
    return { port: base, said: `serving from YARD_GFX_PORT ${base}` };
  }
  const base = await freeSpan(PORT_SPAN, candidates);
  return base === null ? { held: `no span of ${PORT_SPAN} free ports was found in 20 tries` } : { port: base, said: `serving from port ${base}, the first of ${PORT_SPAN} free ones` };
}
