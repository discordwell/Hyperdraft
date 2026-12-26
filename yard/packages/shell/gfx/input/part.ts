// A module of the shell in a page of a spec's own: bundled by vite for a blank page, with no game built or served.

import { join } from "node:path";
import { build } from "vite";

/** The module at `entry` (from this folder) as a script that leaves what it exports on the window, under `name`. */
export async function bundled(entry: string, name: string): Promise<string> {
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry: join(import.meta.dirname, entry), formats: ["iife"], name, fileName: () => `${name}.js` } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  return `${out.output.find((o) => o.type === "chunk")!.code!}\nwindow.${name} = ${name};`;
}
