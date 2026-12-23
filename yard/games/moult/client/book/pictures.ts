// The grounds of the book, which stand on a field of their own (Field.tsx) and are cut clear where the sky would be.

const at = (name: string): string => new URL(`./pic/${name}.webp`, import.meta.url).href;
export const GROUNDS: Readonly<Record<string, string>> = Object.fromEntries(["hanger-wood", "hollow-beech", "fallen-oak", "sand-pit", "chalk-hole"].map((g) => [`ground/${g}`, at("hanger-wood")]));
