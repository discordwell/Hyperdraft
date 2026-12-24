// The harbour and the crossing in 3D (crossing.tsx), as the page reads them: a part of the script of its own, fetched once
// the title has drawn (the shell's cinema/later.tsx). Until it is here the title stands on its painted sky, and a fight
// says it is loading.

import { later } from "../../../packages/shell/src/app/later.ts";
import { laterPicture, laterTheatre } from "../../../packages/shell/src/cinema/later.tsx";

const SEA = later(() => import("./crossing.tsx"));

export const Harbour = laterPicture(SEA, (m) => m.Harbour);
export const Crossing = laterTheatre(SEA, (m) => m.Crossing);
