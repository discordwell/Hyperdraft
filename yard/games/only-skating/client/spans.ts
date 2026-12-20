// Written by games/only-skating/art/spans/measure.mjs: do not edit. Each figure's reach left and right of its feet, as
// shares of its height, measured off its idle drawing as the 2D stage measures it; a final's canvas as it was read.

export type Span = { readonly left: number; readonly right: number; readonly canvas?: readonly [number, number] };

export const SPANS: Readonly<Record<string, Span>> = {
  attendant: { left: 0.319, right: 0.138, canvas: [626, 821] },
  bailiff: { left: 0.419, right: 0.214 },
  brute: { left: 0.424, right: 0.599, canvas: [1167, 851] },
  cook: { left: 0.465, right: 0.499 },
  crater_attendant: { left: 0.278, right: 0.171 },
  crawler: { left: 0.695, right: 0.86 },
  deep_attendant: { left: 0.276, right: 0.171 },
  deep_trooper: { left: 0.183, right: 0.254 },
  front_trooper: { left: 0.299, right: 0.216 },
  huntsman: { left: 0.293, right: 0.216 },
  knight: { left: 0.174, right: 0.255 },
  knight_captain: { left: 0.174, right: 0.263 },
  lord: { left: 0.268, right: 0.158 },
  marshal: { left: 0.368, right: 0.311 },
  mentor: { left: 0.345, right: 0.418, canvas: [443, 580] },
  mummer: { left: 0.39, right: 0.201 },
  oathless: { left: 0.172, right: 0.189 },
  owing: { left: 0.428, right: 0.411 },
  pay_wagon: { left: 0.777, right: 0.559 },
  player: { left: 0.291, right: 0.287, canvas: [462, 610] },
  privateer: { left: 0.4, right: 0.211 },
  provost: { left: 0.365, right: 0.221 },
  seer: { left: 0.43, right: 0.158 },
  sergeant: { left: 0.299, right: 0.215 },
  shrine_walker: { left: 0.352, right: 0.331 },
  sister: { left: 0.399, right: 0.239 },
  swarm_mother: { left: 0.4, right: 0.32 },
  trooper: { left: 0.272, right: 0.32, canvas: [771, 689] },
  unbending: { left: 0.165, right: 0.167, canvas: [551, 881] },
  villain: { left: 0.189, right: 0.19, canvas: [525, 791] },
  wright: { left: 0.315, right: 0.227 },
};
