// The inks of the pages between the fights, an act each, taken from the ridge's picture (art-runs/yard-santa/asks/key/ridge.webp): flat
// colours and one hard shadow tone each. Yellow is limit and the light of a window, and nothing else is yellow.

export type Inks = Readonly<Record<`--${string}`, string>>;

const COMMON: Inks = {
  "--k": "#05070d", "--glow": "#ffe92e", "--glow-2": "#e6cf1c", "--glow-pale": "#fff6a3", "--spent": "#1b2740",
  "--coat": "#b52a2f", "--coat-2": "#7c1a22", "--band": "#e9eef6", "--clay": "#bd6a45", "--clay-2": "#8c4529", "--beard": "#eef1f5", "--beard-2": "#a9b6ca",
  "--fur": "#cfc8bb", "--fur-2": "#91897f", "--mask": "#a83236", "--mask-2": "#6f1c24", "--horn": "#8b8175", "--wicker": "#77684f", "--sack": "#6b7180", "--sack-2": "#434957",
  "--sheet": "#f4f6fb", "--sheet-2": "#c3cde0", "--letters": "#0b1222",
};

/** Act 1, the village: snow under a blue night. `-0` is the row at the back, `-3` the one before us. */
const WHITE: Inks = {
  ...COMMON,
  "--sky": "#0e2f6d", "--sky-2": "#163e88", "--night-deep": "#081a40",
  "--snow-0": "#4f74bd", "--snow-1": "#6083cb", "--snow-2": "#7294d6", "--snow-3": "#87a6e0", "--snow-lit": "#eaf0fd",
  "--shade-0": "#2f5299", "--shade-1": "#3b5ea7", "--shade-2": "#466ab3", "--shade-3": "#5075bd", "--shade-lit": "#a9bfec",
  "--wall-0": "#33426b", "--wall-1": "#3e4a6f", "--wall-2": "#4a5473", "--wall-3": "#575e78", "--wall-lit": "#6d7590",
  "--dark-0": "#1e2947", "--dark-1": "#232c47", "--dark-2": "#292f47", "--dark-3": "#2f3447",
  "--track": "#2a4a96", "--track-bed": "#dbe7ff",
  "--fir": "#0f4530", "--fir-2": "#062a1d", "--board": "#2c4166", "--board-2": "#1c2c49",
};
/** Act 2, the suburbs: the same night, a little more violet over the hedges. */
const SUBURB: Inks = { ...WHITE, "--sky": "#14226f", "--sky-2": "#1e3189", "--night-deep": "#0a1240", "--snow-0": "#4a62c6", "--snow-1": "#5b74d6", "--snow-2": "#7189e4", "--snow-3": "#8b9ef2", "--shade-0": "#31479c", "--shade-1": "#3c53ab", "--shade-2": "#4860ba", "--shade-3": "#546dc8", "--snow-lit": "#e9edff", "--shade-lit": "#aab6f2", "--track": "#1c2c78", "--track-bed": "#a9b9ff" };
/** Act 3, the city: grey-blue between the walls. */
const CITY: Inks = { ...WHITE, "--sky": "#0f2350", "--sky-2": "#1a356d", "--night-deep": "#070f26", "--snow-0": "#4a689f", "--snow-1": "#5a79b2", "--snow-2": "#6d8cc6", "--snow-3": "#83a2da", "--shade-0": "#2c4675", "--shade-1": "#385384", "--shade-2": "#436094", "--shade-3": "#4f6da3", "--snow-lit": "#e8effc", "--shade-lit": "#a7bce0", "--track": "#1b2f5e", "--track-bed": "#c4d8ff" };

export const inksOf = (act: number): Inks => (act === 2 ? SUBURB : act === 3 ? CITY : WHITE);
