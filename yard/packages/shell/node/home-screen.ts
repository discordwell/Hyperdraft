// What a phone's home screen takes of a game (icons.ts), beside its page: the web manifest and the icons, drawn from the
// game's first skin's colours and its title, written by a build and served by the dev server, and the tags that name them
// in the page's head. The page asks for nothing that is not there: a 404 is a console error, which the checks count.

import type { Plugin } from "vite";
import type { HomeFile, IconInks } from "./icons.ts";
import { ICON_SIZES, MANIFEST_FILE, homeScreenFiles, homeScreenTags, iconFile } from "./icons.ts";
import type { WaitingInks } from "../src/app/waiting.ts";
import { withWaitingPage } from "./waiting.ts";

const NAMES: ReadonlySet<string> = new Set([MANIFEST_FILE, ...ICON_SIZES.map(iconFile)]);

/** `inksOf` loads the game to read its colours and its letters: seconds, so they are read once. */
export function homeScreen(title: string, inksOf: () => Promise<IconInks & WaitingInks>): Plugin {
  type Made = { readonly inks: IconInks & WaitingInks; readonly files: readonly HomeFile[]; readonly tags: ReturnType<typeof homeScreenTags> };
  let made: Promise<Made> | null = null;
  const make = (): Promise<Made> =>
    (made ??= inksOf()
      .then((inks) => ({ inks, files: homeScreenFiles(title, inks), tags: homeScreenTags(title, inks.ground) }))
      .catch((e: unknown) => {
        // A game that throws while it is being written is mended a minute later, and `play --live` still serves it: it is
        // loaded again for the next page, or that page would show the old error until the server is started again.
        made = null;
        throw e;
      }));
  return {
    name: "yard-home-screen",
    transformIndexHtml: {
      // After Vite has read the page's own URLs, so it never looks for these files in the tree.
      order: "post",
      handler: async (html) => {
        const { inks, tags } = await make();
        // Until the script has come the page shows the game's name (waiting.ts).
        return { html: withWaitingPage(html, title, inks), tags: tags.map((t) => ({ tag: t.tag, attrs: { ...t.attrs }, injectTo: "head" as const })) };
      },
    },
    async generateBundle() {
      for (const f of (await make()).files) this.emitFile({ type: "asset", fileName: f.name, source: f.bytes });
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = (req.url ?? "").split("?")[0]!.split("/").pop() ?? "";
        if (!NAMES.has(name)) return next();
        void make().then(({ files }) => {
          const { bytes } = files.find((x) => x.name === name)!;
          res.setHeader("content-type", name.endsWith(".png") ? "image/png" : "application/manifest+json");
          res.end(typeof bytes === "string" ? bytes : Buffer.from(bytes));
        }, next);
      });
    },
  };
}
