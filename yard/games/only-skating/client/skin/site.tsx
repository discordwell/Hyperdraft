// The city in 3D (city.ts), as the page reads it: a part of the script of its own, fetched once the title has drawn (the
// shell's cinema/later.tsx). Until it is here the title has the city's plate and her own final, and a fight says it is
// loading.

import { later } from "../../../../packages/shell/src/app/later.ts";
import { laterPicture, laterTheatre } from "../../../../packages/shell/src/cinema/later.tsx";

const CITY = later(() => import("./city.ts"));

export const Theatre = laterTheatre(CITY, (m) => m.Theatre);
export const CoverPicture = laterPicture(CITY, (m) => m.CoverPicture);
