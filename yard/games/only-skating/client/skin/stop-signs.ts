// The signs of the stops on the map, each an SVG body in a 24-unit box: flat shapes cut out with a knife, in one weight.
// The client draws them (client/glyphs.tsx), and so does the page a run is planned from (wiki/plan.ts), which is built in
// Node and can read no .tsx.

/** Shapes with what is inside them cut out. */
export const cut = (d: string, ink = "currentColor"): string => `<path fill-rule="evenodd" d="${d}" fill="${ink}"/>`;
export const dot = (cx: number, cy: number, r: number): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;

const HEAD = "M12 1C5.8 1 2.6 5 2.6 10.5V15L5.4 17.2V23H18.6V17.2L21.4 15V10.5C21.4 5 18.2 1 12 1ZM5.8 9.8L10.7 12.4V15.6H7.6ZM18.2 9.8L13.3 12.4V15.6H16.4Z";
export const STOP_SIGNS = {
  fight: cut(HEAD),
  hard: `<g transform="translate(12 15.2) scale(.74) translate(-12 -12)">${cut(HEAD)}</g>` + cut("M10.2 5.7L12 .3L13.8 5.7ZM4.8 9.6L2.9 2.5L8.3 6.5ZM19.2 9.6L21.1 2.5L15.7 6.5ZM3.2 14.8L.2 9.3L3.7 10.6ZM20.8 14.8L23.8 9.3L20.3 10.6Z"),
  stash: cut("M2 12.5H20V22.5H2ZM6 15.5V19H16V15.5ZM12.6 2.6L23.3 5L22.3 9.2L11.6 6.8ZM2 9H20V11H2Z"),
  shop: cut("M3.5 1.5H7.2L5.6 8.8V10.2A2.4 2.4 0 0 1 .8 10.2V8.8ZM9.5 1.5H14.5L15.2 8.8V10.4A3.2 2.4 0 0 1 8.8 10.4V8.8ZM16.8 1.5H20.5L23.2 8.8V10.2A2.4 2.4 0 0 1 18.4 10.2V8.8ZM2.5 14.2H21.5V23H2.5ZM5 16.6V18.8H19V16.6Z"),
  rest: cut("M.8 5h3.7v9h18.7v8h-3.7v-3.5h-15V22H.8ZM6 8.5h6V12.5H6ZM14.5 1.5h8v2.7l-4.2 4.3h4.2v2.8h-8.3V8.6l4.3-4.3h-4Z"),
  boss: cut("M1.5 6L7 11.2L12 2.5L17 11.2L22.5 6L20.8 17H3.2ZM3.2 18.8H20.8V22.5H3.2Z") + dot(12, 2.6, 2) + dot(2, 5.8, 1.7) + dot(22, 5.8, 1.7),
} as const;
/** The undercity's people, and the way down to them: a hood with worms where the face would be. */
export const UNDERCITY_SIGN = cut("M12 .8c6 4 9.5 13 9 22H3C2.5 13.8 6 4.8 12 .8ZM7 11.5l2.5 2 2.5-2 2.5 2 2.5-2v2.8l-2.5 2-2.5-2-2.5 2-2.5-2ZM7 16.7l2.5 2 2.5-2 2.5 2 2.5-2v2.8l-2.5 2-2.5-2-2.5 2-2.5-2Z");
