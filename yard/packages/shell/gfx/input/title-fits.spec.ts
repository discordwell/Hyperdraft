// The title on a desk: a large window, the design's own, and a small laptop's (title-fits.ts).

import { fits } from "./title-fits.ts";

fits([{ width: 1728, height: 934 }, { width: 1440, height: 900 }, { width: 1280, height: 640 }], (what) => what.click({ timeout: 40_000 }));
