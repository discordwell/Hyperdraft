import { describe, expect, it } from "vitest";
import * as phone from "../phone.ts";
import { collectPhone, PHONE_ATTR, REACH } from "../phone.ts";
import { ATTR } from "../../src/page.ts";

describe("the phone walker", () => {
  const source = collectPhone.toString();

  it("names nothing of its module, so page.evaluate can send its source into any page", () => {
    for (const name of Object.keys(phone).filter((k) => k !== "collectPhone")) expect(source, name).not.toMatch(new RegExp(`\\b${name}\\b`));
  });

  it("reads only the attributes the page contract names, and the shell's own it lists", () => {
    const read = [...new Set(source.match(/data-[a-z][a-z-]*/g) ?? [])].sort();
    const known = new Set<string>([...Object.values(ATTR), ...PHONE_ATTR]);
    expect(read.filter((a) => !known.has(a))).toEqual([]);
    for (const a of PHONE_ATTR) expect(read, a).toContain(a);
  });

  it("reads each press area as far as REACH says", () => {
    expect(source).toMatch(new RegExp(`REACH_PX = ${REACH}\\b`));
  });
});
