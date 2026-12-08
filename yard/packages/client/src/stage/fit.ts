// The scale the stage drew the enemies' row at (layout/encounter.ts `rowFit`,
// measured from the art's own reach as it loads), reported to the page so the
// chips, the line and the aim stand by the figures as drawn. Screen look 1,
// defect 11: in a crowded row the stage drew the figures smaller than the
// layout thought, so a bubble kept clear of where the faces were not and stood
// on where they were. One number per store; 1 until the stage has drawn a row.

type Fit = { readonly get: () => number; readonly set: (k: number) => void; readonly subscribe: (fn: () => void) => () => void };

const fits = new WeakMap<object, Fit>();

/** The row's scale for the page of `store`. */
export function stageFit(store: object): Fit {
  let f = fits.get(store);
  if (f !== undefined) return f;
  let k = 1;
  const listeners = new Set<() => void>();
  f = {
    get: () => k,
    set: (next) => {
      // To a hundredth, and only for a change of more than one: the page lays the row out again for the scale it reads,
      // which moves the slots the scale is fitted at, so a fit that sat on a hundredth's edge flipped between two (0.86
      // and 0.87 several times a frame after a wave walked in) and the row crept for seconds (motion look, defect 10).
      const r = Math.round(Math.min(1, next) * 100) / 100;
      if (Math.abs(r - k) < 0.015) return;
      k = r;
      for (const fn of listeners) fn();
    },
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
  fits.set(store, f);
  return f;
}
