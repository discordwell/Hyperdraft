// Serves the built site under a subpath for Playwright's webServer (gfx/serve.ts): `node e2e/serve.ts <port>`.

import { serve } from "../gfx/serve.ts";

const s = await serve(Number(process.argv[2] ?? 4318));
console.log(`serving dist at ${s.url}`);
