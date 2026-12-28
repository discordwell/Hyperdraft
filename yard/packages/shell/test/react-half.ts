// The half of React a game's page test draws with, a setup file of its client's vitest.config.ts: the production one, which
// a player's browser runs. The development half spent a third of the time of a file that draws many pages on warnings no
// test reads (2026-12-23). `act` stands in the development half alone, so a test that takes it from React, itself or by a
// helper of a test folder (mounted.ts), gets that one: React asks for NODE_ENV as it loads, after this file.

import { expect } from "vitest";
import { acts } from "./acts.ts";

process.env["NODE_ENV"] = acts(expect.getState().testPath!) ? "test" : "production";
