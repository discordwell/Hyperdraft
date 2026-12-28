// After every test of the page. The files share one worker (vitest.config.ts), and a page that stood up says from when on
// what it offers could be seen (come.ts): left so, the next file's lever takes no press.
import { afterEach } from "vitest";
import { seenFrom } from "../come.ts";

afterEach(() => seenFrom(Number.NEGATIVE_INFINITY));
