// Written by art/painted/lay.py: do not edit. How far each painted foe reaches to both sides of his feet, in shares of the height a
// figure is built in, and how high he is as he stands, what he holds over his head with him, in the same.
export const PAINTED: Readonly<Partial<Record<string, { readonly left: number; readonly right: number; readonly top: number }>>> = {
  attendant: { left: 0.12, right: 0.13, top: 1.06 },
  old_no: { left: 0.67, right: 0.34, top: 1.09 },
  brute: { left: 0.41, right: 0.36, top: 1.09 },
  crater_attendant: { left: 0.14, right: 0.23, top: 1.09 },
  deep_attendant: { left: 0.13, right: 0.15, top: 1.09 },
  lord: { left: 0.31, right: 0.62, top: 1.09 },
  no_flip: { left: 0.16, right: 0.18, top: 1.09 },
  no_spin: { left: 0.22, right: 0.18, top: 1.09 },
  no_grind: { left: 0.20, right: 0.18, top: 1.09 },
  no_hands: { left: 0.21, right: 0.18, top: 1.09 },
};
