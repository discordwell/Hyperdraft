/** How wide a wound stands open on her. */
export const gape = (n: number): number => (n <= 0 ? 0 : Math.min(1, 0.4 + n / 20));
