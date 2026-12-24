// What a friend sees who is sent the game's address: its name, the shelf's line of it and a picture (icon-cut.ts `cutLink`),
// as tags of the page's head. Whoever reads them runs no script, so they are in the page itself.

import type { Size } from "./pictures.ts";

/** The site's own address, which its deploy and its server name too: a reader of links takes a picture by its whole address alone. */
const SITE = "https://hyperdraft.discordwell.com";

/** The link's picture beside the page: one name for every version, so that whoever publishes a build may put a newer photograph there. */
export const LINK_FILE = "share.jpg";

/** Where the site serves game `id`, for the build that is the site's: `home` is the folder it names (scripts/roguelike/build-yard.sh). Null for any other build. */
export const addressOf = (id: string, home: string | undefined): string | null => (home === undefined || home === "" ? null : new URL(`${id}/`, new URL(home, SITE)).href);

/** The tags. `address` null: nobody is sent this build's address, and it names no picture. `hook`: the shelf's line, without the marks of its stress. */
export function linkTags(title: string, hook: string | undefined, address: string | null, picture: Size | null): readonly { readonly tag: "meta"; readonly attrs: Readonly<Record<string, string>> }[] {
  const line = hook?.replaceAll("*", ""), shown = address === null ? null : picture;
  const said: readonly (readonly ["name" | "property", string, string | null | undefined])[] = [
    ["name", "description", line],
    ["property", "og:type", "website"],
    ["property", "og:title", title],
    ["property", "og:description", line],
    ["property", "og:url", address],
    ["property", "og:image", shown && `${address}${LINK_FILE}`],
    ["property", "og:image:width", shown && String(shown.w)],
    ["property", "og:image:height", shown && String(shown.h)],
    ["name", "twitter:card", shown && (shown.w > shown.h ? "summary_large_image" : "summary")],
  ];
  return said.flatMap(([kind, name, content]) => (content === null || content === undefined ? [] : [{ tag: "meta" as const, attrs: { [kind]: name, content } }]));
}
