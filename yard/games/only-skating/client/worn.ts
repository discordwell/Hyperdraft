// How paint on the kerb's stone is worn, as masks: a stencilled number has holes and specks in it, a painted bar the
// scratches of what rode over it. Still pictures, drawn here.

/** `left`: how much of the paint is left in a hole. */
const mask = (w: number, h: number, holes: readonly string[], left = 0): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><path fill-opacity="${left}" d="M0 0H${w}V${h}H0Z"/><path fill-rule="evenodd" d="M0 0H${w}V${h}H0Z${holes.join("")}"/></svg>`)}")`;
const hole = (x: number, y: number, w: number, h: number): string => `M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h-${w.toFixed(1)}z`;

/** The holes and specks a stencil leaves in a number. */
export const SPECKS = mask(220, 120, Array.from({ length: 150 }, (_, i) => {
  const r = 0.5 + ((i * 37) % 11) / 9;
  return hole((i * 73.3 + (i % 7) * 11) % 218, (i * 41.7 + (i % 5) * 17) % 118, r, r * 1.2);
}));

/** The scratches in a bar's paint, along it: mostly specks, a long one here and there. */
export const WEAR = `${mask(256, 64, Array.from({ length: 110 }, (_, i) => {
  const long = i % 9 === 0 ? 10 + ((i * 13) % 14) : i % 3 === 0 ? 4 + ((i * 7) % 5) : 1 + ((i * 5) % 3) * 0.6;
  return hole((i * 97.3 + (i % 7) * 13) % (254 - long), (i * 23.9 + (i % 5) * 9) % 62, long, 0.8 + ((i * 11) % 7) / 6);
}), 0.25)} 0 0 / 256px 64px`;
