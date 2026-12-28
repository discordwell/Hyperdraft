// A final picture's name in the art run, and the art table's call that draws it (game.ts `ArtTable`). The art run keeps
// its kept pictures as `<art run>/final/<style>/<name>.<ext>`, named as the catalog names them: `char.<id>.<pose>` a
// figure in a pose, `card.<id>`, `relic.<id>`, `bg.<place>.<name>`, `panel.<id>`, `person.<id>`. A shell game's client
// draws a figure by `figure(<art>, pose)` and anything else by `picture(<key>)`, under the keys the client template's
// views name: `hero` and `enemy/<id>` for the figures, the name with each dot a slash for a picture. One rule, so the
// harness can ask a client's art table for every final it should draw (the wiring check, `screen.wired`).

/** The art table's call that draws a picture. */
export type ArtCall = { readonly kind: "figure"; readonly art: string; readonly pose: string } | { readonly kind: "picture"; readonly key: string };

/**
 * The call that draws the final `name` (its file name without extension): `char.<id>.<pose>` is `figure("hero", pose)`
 * for the hero's id (`ArtTable.hero`), else `figure("enemy/<id>", pose)`; any other is `picture` of the name with each
 * dot a slash (`card.salt_wall` is `picture("card/salt_wall")`). Null for a name of one part, which names nothing.
 */
export function callOf(name: string, hero: string | null): ArtCall | null {
  const parts = name.split(".");
  if (parts.length < 2 || parts.some((p) => p === "")) return null;
  if (parts[0] === "char" && parts.length === 3) {
    const [, id, pose] = parts as [string, string, string];
    return { kind: "figure", art: id === hero ? "hero" : `enemy/${id}`, pose };
  }
  return { kind: "picture", key: parts.join("/") };
}

/** The file a URL loads, without the folder, the extension, a query or a fragment; null for a drawing made in code. */
function fileOfUrl(url: string): string | null {
  if (url.startsWith("data:") || url.startsWith("blob:")) return null;
  const file = decodeURIComponent(url.split(/[?#]/)[0]!.split("/").at(-1) ?? "");
  return file.replace(/\.[A-Za-z0-9]+$/, "");
}

/**
 * Whether a URL loads the final `name`: its file is the name, or the name with the content hash a build adds (vite's
 * `[name]-[hash]`, a dash and eight characters of base64url: `assets/char.eel.idle-B1x9_q2Z.webp`). A picture that was
 * changed has a new file, with a number behind the name (`scene.dome.2.webp`).
 */
export function loadsFinal(url: string, name: string): boolean {
  const stem = fileOfUrl(url);
  if (stem === null) return false;
  return stem.startsWith(name) && /^(?:\.\d)?(?:-[A-Za-z0-9_-]{8})?$/.test(stem.slice(name.length));
}
