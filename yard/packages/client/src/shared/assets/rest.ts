// The places and outlines of every scene a new run does not open on (scripts/first-scene.ts cuts them), handed to the
// modules that show them once this part has come (app/parts.ts REST).

import { addOutlines } from "../../stage/outline.ts";
import { addTiny } from "./tiny.ts";

declare const __MORE_OUTLINES__: Readonly<Record<string, string>> | undefined;
declare const __MORE_TINY__: Readonly<Record<string, string>> | undefined;

if (typeof __MORE_OUTLINES__ !== "undefined") addOutlines(__MORE_OUTLINES__);
if (typeof __MORE_TINY__ !== "undefined") addTiny(__MORE_TINY__);
