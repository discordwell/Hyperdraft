// Whether her train still stands as the title's own painting of it shows it. That painting lies over the stage until the
// stage has all its pictures (../night.tsx `PaintedPlace`); it goes, the train under it is the same one in the same place,
// and only then does it pull out: so no picture turns into another before the player, a standing train leaves.

let still = true;
export const stands = (): boolean => still;
/** The painting is gone, or there was none to wait for. */
export const mayLeave = (): void => {
  still = false;
};
