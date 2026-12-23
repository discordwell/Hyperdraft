// The pictures of a page that comes, held ready before the page turns to it, so that none of its parts comes a moment after
// the others: the story's next one (scenes.tsx), and the places she can go to from where she stands (place.tsx).

/** Has the browser read each of these pictures, by its address, and keeps it for as long as what this gives is kept. */
export function read(pictures: readonly string[]): readonly HTMLImageElement[] {
  if (typeof Image === "undefined") return [];
  return pictures.map((src) => {
    const i = new Image();
    i.src = src;
    void i.decode?.().catch(() => {});
    return i;
  });
}
