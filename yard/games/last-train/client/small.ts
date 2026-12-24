// The paintings whose very small copies come first, with the page's own script: what the first minutes of a run show. A
// build makes two sheets of small copies by this (packages/shell/node/small.ts), these on the first; art.tsx has both.

/** The cards of the deck a run begins with, those Buck may hold out, and the commoner ones a first win offers. */
const CARDS = "headbutt|brace|coal_shovel|steam_hammer|bellows|hot_box|scalding_jet|pressure_valve|well_done|handful_of_coal|branding_iron|steam_curtain|trip_hammer|ratchet|switchback|mail_car|milk_run|graze|hot_lunch|clinkers_rake|ash_blanket|slag_shot|hot_hooves|shake_the_grate|cowcatcher|bull_bar|buffer_stop|powder_car|kerosene|straw_cow|loose_coupling|cowhand|cattle_car|stock_pen|hay_wagon|rivet_gun|cattle_prod|rattle_the_rails|sand_the_rails|moving_violation|cow_pie|full_freight|axle_grease|get_off_my_train";
/** The people of the first stops, and the first act's foes. */
const FOLK = "player|engine|car_empty|car_caboose|stoker|ox|trader|villain|devil|mabel|old_milkers|cow_on_the_line|yard_bull|heeler|brand_hand|fence_rider|rustler|cow_tipper|notice_imp|gandy_dancer|rodeo_clown|bronc_rider|brand_inspector|ramrod|milk_train|hangman|hook_car|riverboat_queen|medicine_show";

export default {
  /** The folder of the finals, from here. */
  from: "../../../../art-runs/yard-last-train/final/night-line",
  /** Those beside them: the shed's inside, and what the night of the title and of a run's end is painted from (night.tsx). */
  also: ["page/shed", "page/moon", "page/menu_car", "page/menu_car_hard", "page/menu_car_small", "land/1-sky", "land/1-far", "land/1-near", "land/1-floor", "land/1-track"].map((name) => `${name}.webp`),
  /** The names of the first sheet's. */
  first: new RegExp(`^(?:page/\\w+|land/1-\\w+|panel\\.(?:home_cab|a1_\\w+)|bg\\.low_country\\.\\w+|char\\.(?:${FOLK})\\.idle|card\\.(?:${CARDS})|char\\.car_(?:${CARDS})\\.idle)$`),
};
