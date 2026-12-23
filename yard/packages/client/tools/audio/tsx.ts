// Lets Node load the client's own modules, its views (.tsx) and what a build gives by address (pictures, styles) among
// them: a tool that plays the client needs none of them drawn, only there. Imported before anything of the client is
// (`await import` after it).

import { readFileSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

type Transform = { transformSync(file: string, code: string, how: object): { readonly code: string; readonly errors: readonly unknown[] } };
// Vite brings the compiler the build itself uses.
const { transformSync } = createRequire(createRequire(import.meta.url).resolve("vite"))("rolldown/utils") as Transform;

registerHooks({
  load(url, context, next) {
    if (/\.(?:webp|png|svg|css|woff2)(?:\?.*)?$/.test(url)) return { format: "module", shortCircuit: true, source: 'export default "";' };
    if (!url.endsWith(".tsx")) return next(url, context);
    const file = fileURLToPath(url), r = transformSync(file, readFileSync(file, "utf8"), { lang: "tsx", jsx: { runtime: "automatic" } });
    if (r.errors.length > 0) throw new Error(`${file}: ${JSON.stringify(r.errors)}`);
    return { format: "module", shortCircuit: true, source: r.code };
  },
});
