/** Where one of the cut-out figures can be seen, for whoever points at them. */
const ACROSS = 30, DOWN = 15, SEEN = 60; // the grid a figure is measured on, and the alpha from which it is there
const shapes = new Map<string, string>();
/** Where a figure can be seen in the box of its picture, as a `clip-path`: beside her head lay the card behind her, and pointing at it told of her (2026-12-28). */
export function shapeOf(img: HTMLImageElement): string | undefined {
  const known = shapes.get(img.src), brush = known ? null : Object.assign(document.createElement('canvas'), { width: ACROSS, height: DOWN }).getContext('2d');
  if (!brush) return known;
  brush.drawImage(img, 0, 0, ACROSS, DOWN);
  const { data } = brush.getImageData(0, 0, ACROSS, DOWN), left: string[] = [], right: string[] = [];
  for (let y = 0; y < DOWN; y++) {
    const there = Array.from({ length: ACROSS }, (_, x) => x).filter((x) => data[(y * ACROSS + x) * 4 + 3] > SEEN);
    if (!there.length) continue;
    const at = (x: number) => [y, y + 1].map((row) => `${(100 * x) / ACROSS}% ${(100 * row) / DOWN}%`);
    left.push(...at(there[0]));
    right.push(...at(there[there.length - 1] + 1));
  }
  const shape = `polygon(${[...left, ...right.reverse()].join(',')})`;
  shapes.set(img.src, shape);
  return shape;
}
