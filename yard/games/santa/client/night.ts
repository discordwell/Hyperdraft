// The inks of the pages between the fights, an act each, taken from the ridge's picture (art-runs/yard-santa/asks/key/ridge.webp): flat
// colours and one hard shadow tone each. Yellow is limit and the light of a window, and nothing else is yellow.

export type Inks = Readonly<Record<`--${string}`, string>>;

const COMMON: Inks = {
  "--k": "#05070d", "--glow": "#ffe92e", "--glow-2": "#e6cf1c", "--glow-pale": "#fff6a3", "--spent": "#1b2740",
  "--coat": "#b52a2f", "--coat-2": "#7c1a22", "--band": "#e9eef6", "--clay": "#bd6a45", "--clay-2": "#8c4529", "--beard": "#eef1f5", "--beard-2": "#a9b6ca",
  "--fur": "#cfc8bb", "--fur-2": "#91897f", "--mask": "#a83236", "--mask-2": "#6f1c24", "--horn": "#8b8175", "--wicker": "#77684f", "--sack": "#6b7180", "--sack-2": "#434957",
  "--sheet": "#f4f6fb", "--sheet-2": "#c3cde0", "--letters": "#0b1222",
};

/** Act 1, the old houses: snow under a blue night. `-0` is the row at the back, `-3` the one before us. */
const WHITE: Inks = {
  ...COMMON,
  "--sky": "#0e2f6d", "--sky-2": "#163e88", "--night-deep": "#081a40",
  "--snow-0": "#4f74bd", "--snow-1": "#6083cb", "--snow-2": "#7294d6", "--snow-3": "#87a6e0", "--snow-lit": "#eaf0fd",
  "--shade-0": "#2f5299", "--shade-1": "#3b5ea7", "--shade-2": "#466ab3", "--shade-3": "#5075bd", "--shade-lit": "#a9bfec",
  "--wall-0": "#33426b", "--wall-1": "#3e4a6f", "--wall-2": "#4a5473", "--wall-3": "#575e78", "--wall-lit": "#6d7590",
  "--dark-0": "#1e2947", "--dark-1": "#232c47", "--dark-2": "#292f47", "--dark-3": "#2f3447",
  "--fir": "#0f4530", "--fir-2": "#062a1d", "--board": "#2c4166", "--board-2": "#1c2c49",
};
/** Act 2, summer: tin roofs under a warm green night. */
const GREEN: Inks = { ...WHITE, "--sky": "#0b4a43", "--sky-2": "#14665b", "--night-deep": "#062a28", "--snow-0": "#2f7f6e", "--snow-1": "#3c8d78", "--snow-2": "#4d9e85", "--snow-3": "#61b094", "--shade-0": "#1d5b50", "--shade-1": "#256658", "--shade-2": "#2f7362", "--shade-3": "#39806c", "--snow-lit": "#e6f6ee", "--shade-lit": "#a6d6c1" };
/** Act 3, on call: glass and brake lights. */
const RED: Inks = { ...WHITE, "--sky": "#4a1230", "--sky-2": "#6d1a3a", "--night-deep": "#250817", "--snow-0": "#7f2c48", "--snow-1": "#943851", "--snow-2": "#ab4861", "--snow-3": "#bf5c6f", "--shade-0": "#571c36", "--shade-1": "#692440", "--shade-2": "#7d2f48", "--shade-3": "#8c3850", "--snow-lit": "#fbe9ee", "--shade-lit": "#e0aebb" };

export const inksOf = (act: number): Inks => (act === 2 ? GREEN : act === 3 ? RED : WHITE);
