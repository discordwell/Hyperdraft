// The very small copies of the comic's paintings, which stand softly in a panel until its painting is there: those of the intro on the first sheet, which comes with the reader, and the others on the second. The build packs them (the shell's
// `node/small.ts`) and reads this file by itself: nothing may be imported here.

type Size = readonly [sheet: number, tall: number, wide: number];
const copy = (name: string): Size => (/^\d/.test(name) ? [0, 96, 3] : [1, 44, 3]);
export default { from: "./art", copy };
