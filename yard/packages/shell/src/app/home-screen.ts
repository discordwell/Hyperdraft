// The web manifest, by which a phone keeps the game on its home screen. A browser that is told of it fetches it at once and
// the largest of its icons with it, 65 KB: on the owner's line half a second, beside the first of the script's files
// (measured 2026-12-24). So the page's head names it by a word no browser knows (node/icons.ts `homeScreenTags`), and it is
// told once everything a run needs is here. The icons themselves and the one iOS takes are named as ever.

/** What the link to the manifest is called until then. */
export const MANIFEST_LATER = "manifest-later";

/** Tells the browser of the manifest. */
export function tellOfManifest(page: Pick<Document, "querySelector"> = document): void {
  page.querySelector<HTMLLinkElement>(`link[rel="${MANIFEST_LATER}"]`)?.setAttribute("rel", "manifest");
}
