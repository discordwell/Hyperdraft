// What stands round a game's page: its icon in the browser's tab and on a phone's home screen, the web manifest, and what a
// sent link shows (link.ts), written by a build beside the page and served by the dev server, and the tags that name them in
// the page's head. The icons are cut out of the picture the game's manifest names, else out of its hero where he is a
// painting (icon-cut.ts); without either they are its letter (icons.ts). The page asks for nothing that is not there: a 404 is a
// console error, which the checks count.

import { existsSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import type { Manifest } from "../../core/node/manifest.ts";
import type { WaitingInks } from "../src/app/waiting.ts";
import type { Card, Shown } from "./icon-cut.ts";
import { cutIcons, cutLink } from "./icon-cut.ts";
import type { HomeFile, IconInks } from "./icons.ts";
import { ICON_SIZES, MANIFEST_FILE, TAB, drawIcon, homeScreenTags, iconFile, rgbOf, webManifest } from "./icons.ts";
import { LINK_FILE, linkTags } from "./link.ts";
import { withWaitingPage } from "./waiting.ts";

/** What of a game's manifest stands round its page. */
export type Named = Pick<Manifest, "title" | "hook" | "icon" | "cover" | "root">;
/** What is read off the game's client: the first skin's colours and letters, and where its hero's picture is (`fileAt`). */
export type FromClient = IconInks & WaitingInks & { readonly hero?: string | null };

/** The page's own word for "no icon", which the tab's takes the place of. */
const NONE = /<link rel="icon" href="data:,"\s*\/?>/;
const SIZES = [TAB, ...ICON_SIZES];
const TYPES: Readonly<Record<string, string>> = { ".png": "image/png", ".jpg": "image/jpeg", ".webmanifest": "application/manifest+json" };
const NAMES: ReadonlySet<string> = new Set([MANIFEST_FILE, LINK_FILE, ...SIZES.map(iconFile)]);

/** The painting an address of the client's names, loaded in Node (load.ts); null for a drawing made in code. */
export function fileAt(address: string | null): string | null {
  const file = address === null ? "" : address.startsWith("file:") ? fileURLToPath(address.replace(/[?#].*$/, "")) : address.replace(/^\/@fs/, "").replace(/\?.*$/, "");
  return /\.(webp|png|jpe?g)$/.test(file) && existsSync(file) ? file : null;
}

/** The files, and what could not be cut. */
export async function standRound(m: Named, inks: FromClient): Promise<{ readonly files: readonly HomeFile[]; readonly card: Card | null; readonly said: string | null }> {
  const hex = (css: string): string => `#${rgbOf(css, [38, 42, 51]).map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  const ground = m.icon?.ground ?? hex(inks.ground), hero = fileAt(inks.hero ?? null);
  const shown: Shown | null = m.icon !== undefined ? { file: join(m.root, m.icon.picture), crop: m.icon.crop, ground } : hero !== null ? { file: hero, ground } : null;
  const link: Shown | null = m.cover !== undefined ? { file: join(m.root, m.cover), ground } : shown;
  const said: string[] = [];
  const got = <T>(what: string, made: Promise<T> | undefined): Promise<T | null> => (made ?? Promise.resolve(null)).catch((e: unknown) => (said.push(`${what}: ${(e instanceof Error ? e.message : String(e)).split("\n")[0]}`), null));
  const [cut, card] = await Promise.all([got("its icon is its letter", shown === null ? undefined : cutIcons(shown, SIZES)), got("its link has no picture", link === null ? undefined : cutLink(link))]);
  return {
    files: [{ name: MANIFEST_FILE, bytes: webManifest(m.title, inks.ground) }, ...SIZES.map((s) => ({ name: iconFile(s), bytes: cut?.get(s) ?? drawIcon(s, m.title, inks) })), ...(card === null ? [] : [{ name: LINK_FILE, bytes: card.bytes }])],
    card,
    said: said.length === 0 ? null : said.join("; "),
  };
}

/** `inksOf` loads the game to read its colours and its letters: seconds, so they are read once. `address`: where the site serves the game (link.ts). */
export function homeScreen(m: Named, inksOf: () => Promise<FromClient>, address: string | null = null): Plugin {
  type Made = { readonly inks: FromClient } & Awaited<ReturnType<typeof standRound>>;
  let made: Promise<Made> | null = null;
  const make = (): Promise<Made> =>
    (made ??= inksOf()
      .then(async (inks) => ({ inks, ...(await standRound(m, inks)) }))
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
        const { inks, card } = await make();
        const tags = [{ tag: "link", attrs: { rel: "icon", type: "image/png", sizes: `${TAB}x${TAB}`, href: `./${iconFile(TAB)}` } }, ...homeScreenTags(m.title, inks.ground), ...linkTags(m.title, m.hook, address, card)];
        // Until the script has come the page shows the game's name (waiting.ts).
        return { html: withWaitingPage(html.replace(NONE, ""), m.title, inks), tags: tags.map((t) => ({ tag: t.tag, attrs: { ...t.attrs }, injectTo: "head" as const })) };
      },
    },
    async generateBundle() {
      const { files, said } = await make();
      if (said !== null) this.warn(said);
      for (const f of files) this.emitFile({ type: "asset", fileName: f.name, source: f.bytes });
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = (req.url ?? "").split("?")[0]!.split("/").pop() ?? "";
        if (!NAMES.has(name)) return next();
        void make().then(({ files }) => {
          const f = files.find((x) => x.name === name);
          if (f === undefined) return next();
          res.setHeader("content-type", TYPES[extname(name)]!);
          res.end(typeof f.bytes === "string" ? f.bytes : Buffer.from(f.bytes));
        }, next);
      });
    },
  };
}
