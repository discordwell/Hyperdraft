// The title on the shortest phones, the browser's own bars there: an iPhone in Safari, a small one in an app (title-fits.ts).

import { fits } from "./title-fits.ts";

fits([{ width: 750, height: 340 }, { width: 712, height: 300 }, { width: 844, height: 390 }], (what) => what.tap({ timeout: 40_000 }));
