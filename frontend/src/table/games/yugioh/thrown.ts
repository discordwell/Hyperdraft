type Box = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;

/** How far and how much larger a card starts that goes from one box to another, by what moves it already; nothing for a box that is not seen. */
export function thrown(at: Box | null, to: Box, own = { x: 0, y: 0 }): { x: number; y: number; k: number } | null {
  if (!at?.width || !to.width) return null;
  const k = at.width / to.width, way = (now: number, then: number, was: number) => was - now + then * (1 - k);
  return { x: way(to.left + to.width / 2, own.x, at.left + at.width / 2), y: way(to.top + to.height / 2, own.y, at.top + at.height / 2), k };
}
