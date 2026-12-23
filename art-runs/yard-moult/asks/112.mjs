// The nine grounds as friezes, 3 to 1: the fight is a miniature 1634 by 532 on the page. And the fields that lie behind everything.
import { readFileSync, writeFileSync } from "node:fs";
const at = (n) => new URL(`./${n}.json`, import.meta.url), read = (n) => JSON.parse(readFileSync(at(n), "utf8"));
const l = [101, 103].flatMap(read).filter((e) => e.out.includes("/ground/"));
writeFileSync(at(112), `${JSON.stringify(l, null, 1)}\n`);
console.log(l.length, l.map((e) => e.out).join(" "));
