#!/bin/sh
# Look 3's batch: every Act 1 case cracked (nine at each size), then eight ordinary cases passed by fighting.
cd "$(dirname "$0")"
run() { echo "=== $*"; python3 play3.py "$@" 2>&1 | grep -v "^  sweep\|^      (" ; }
while read -r c w h m p t; do
  [ -z "$c" ] && continue
  run "$c" "$w" "$h" "$m" "$p" "$t"
done <<'LIST'
somebodys_been_in_her_room 1440 900 mouse crack room-1440
wine_cellar 1440 900 mouse crack cellar-1440
big_sals_back_office 1440 900 mouse crack sal-1440
the_ledger_cage 1440 900 mouse crack cage-1440
night_court 1440 900 mouse crack court-1440
ashworth_study 1440 900 mouse crack study-1440
the_gray_homburg 1440 900 mouse crack homburg-1440
shell_game_act1 1440 900 mouse crack shell-1440
coffee_in_the_jungle_act1 1440 900 mouse crack coffee-1440
fulton_street_at_dawn 1280 720 keys crack fulton-1280k
the_jungle_under_the_viaduct 1280 720 mouse crack jungle-1280
sorkins_vault 1280 720 mouse crack vault-1280
closing_time_at_the_anchor 1280 720 mouse crack anchor-1280
chalk_on_the_water_tower 1280 720 mouse crack tower-1280
ninth_street_shakedown 1280 720 keys crack ninth-1280k
twelve_dollars_and_a_watch 1280 720 mouse crack twelve-1280
rats_in_the_coal_cellar_act1 1280 720 mouse crack coal-1280
the_ragmans_cart_act1 1280 720 mouse crack cart-1280
the_roofs 1024 768 touch crack roofs-1024t
a_clean_pair_of_hands 1024 768 touch crack hands-1024t
smoke_over_tar_street 1024 768 touch crack tar-1024t
sorkin_writes_everything_down 1024 768 touch crack sorkin-1024t
the_school_on_cable_street 1024 768 touch crack school-1024t
a_truck_off_pier_nine_act1 1024 768 touch crack pier-1024t
the_paddy_wagon_act1 1024 768 touch crack wagon-1024t
dips_on_the_trolley_act1 1024 768 touch crack dips-1024t
fulton_street_at_dawn 1440 900 mouse fight fulton-fight-1440
ninth_street_shakedown 1024 768 touch fight ninth-fight-1024t
closing_time_at_the_anchor 1440 900 mouse fight anchor-fight-1440
two_drunks_swinging_act1 1280 720 mouse fight drunks-fight-1280
coffee_in_the_jungle_act1 1280 720 mouse fight coffee-fight-1280
shell_game_act1 1024 768 touch fight shell-fight-1024t
dips_on_the_trolley_act1 1440 900 mouse fight dips-fight-1440
the_ragmans_cart_act1 1024 768 touch fight cart-fight-1024t
LIST
echo BATCH DONE
