// The painted pictures of the pages between the fights: art-runs/yard-santa, and in pictures/ small copies of what is drawn small. One that is
// not painted yet is null, and its page draws in ink.tsx.

const found = import.meta.glob<string>(["../../../../art-runs/yard-santa/asks/key/{ridge,desk}.webp", "../../../../art-runs/yard-santa/{key,rooms,events}/*.webp", "./pictures/*.webp"], { eager: true, query: "?url", import: "default" });
const byName = new Map(Object.entries(found).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, ""), url]));
/** A picture's address by its file's name. */
export const painted = (name: string): string | null => byName.get(name) ?? null;
