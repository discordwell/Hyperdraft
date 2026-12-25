// The painted pictures of the pages between the fights: art-runs/yard-santa, and in pictures/ small copies of what is drawn small. One that is
// not painted yet is null, and its page draws in ink.tsx.

const found = import.meta.glob<string>(["../../../../art-runs/yard-santa/asks/key/ridge.webp", "../../../../art-runs/yard-santa/key/desk.webp", "../../../../art-runs/yard-santa/{rooms,events}/*.webp", "../../../../art-runs/yard-santa/desks/*.webp", "./pictures/*.webp"], { eager: true, query: "?url", import: "default" });
const byName = new Map(Object.entries(found).map(([path, url]) => [`${path.includes("/desks/") ? "desk-" : ""}${path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, "")}`, url]));
/** A picture's address by its file's name; somebody's desk is `desk-ID`. The first desk painted is Greta's. */
export const painted = (name: string): string | null => byName.get(name === "desk-ruth" ? "desk" : name) ?? null;
