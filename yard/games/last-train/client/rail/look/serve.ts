// Serves the game and, beside it, the stage on a page of its own (page.tsx) at /look.html: the shell's own dev server,
// on a free port, so a builder's looking disturbs nobody else's.

import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const SHELL = join(import.meta.dirname, "../../../../../packages/shell");
const from = createRequire(join(SHELL, "package.json"));
/** A package the shell depends on: this folder has none of its own. */
export const load = (name: string): Promise<any> => import(pathToFileURL(from.resolve(name)).href);

export async function serve(port = 0): Promise<{ readonly url: string; close(): Promise<void> }> {
  process.env["YARD_GAME"] = "last-train";
  process.chdir(SHELL);
  const { createServer } = await load("vite");
  const page = join(import.meta.dirname, "page.tsx");
  const server = await createServer({
    root: SHELL,
    configFile: join(SHELL, "vite.config.ts"),
    logLevel: "warn",
    cacheDir: join(SHELL, "node_modules/.vite-look"),
    server: { port: port || 4390, strictPort: port !== 0, fs: { allow: [join(SHELL, "../../..")] } },
    plugins: [
      {
        name: "look-page",
        configureServer(s: any) {
          s.middlewares.use(async (req: any, res: any, next: () => void) => {
            if ((req.url ?? "").split("?")[0] !== "/look.html") return next();
            const html = `<!doctype html><html><head><link rel="icon" href="data:,"><style>html,body{margin:0;overflow:hidden}</style></head><body><div id="root"></div><script type="module" src="/@fs${page}"></script></body></html>`;
            res.setHeader("content-type", "text/html");
            res.end(await s.transformIndexHtml(req.url, html));
          });
        },
      },
    ],
  });
  await server.listen();
  return { url: server.resolvedUrls.local[0], close: () => server.close() };
}

if (process.argv[1] === import.meta.filename) console.log((await serve(Number(process.argv[2] ?? 0))).url);
