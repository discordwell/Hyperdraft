#!/bin/sh
# Look 4's case batch: (1) every Act 1 case cracked at 1440 by mouse with a still at each turn start and wherever the
# picture or Augie's place changes (the ordinary cases from their first turn, the elites and bosses from a grown deck);
# (2) the sweep on the six cases the new art touched, at the other sizes.
cd "$(dirname "$0")"
S=out/saves4
run() { echo "=== $*"; NOSWEEP=$NS python3 play3.py "$@" 2>&1 | grep -v "^      (" ; }
NS=1
while read -r c w h m p t; do
  [ -z "$c" ] && continue
  run "$c" "$w" "$h" "$m" "$p" "$t"
done <<LIST
somebodys_been_in_her_room 1440 900 mouse crack st-room
night_court 1440 900 mouse crack st-court
fulton_street_at_dawn 1440 900 mouse crack st-fulton
the_jungle_under_the_viaduct 1440 900 mouse crack st-jungle
wine_cellar 1440 900 mouse crack st-cellar
closing_time_at_the_anchor 1440 900 mouse crack st-anchor
ashworth_study 1440 900 mouse crack st-study
chalk_on_the_water_tower 1440 900 mouse crack st-tower
the_gray_homburg 1440 900 mouse crack st-homburg
a_clean_pair_of_hands 1440 900 mouse crack st-hands
ninth_street_shakedown 1440 900 mouse crack st-ninth
smoke_over_tar_street 1440 900 mouse crack st-tar
sorkin_writes_everything_down 1440 900 mouse crack st-sorkin
shell_game_act1 1440 900 mouse crack st-shell
rats_in_the_coal_cellar_act1 1440 900 mouse crack st-coal
a_truck_off_pier_nine_act1 1440 900 mouse crack st-pier
two_drunks_swinging_act1 1440 900 mouse crack st-drunks
the_paddy_wagon_act1 1440 900 mouse crack st-wagon
the_ragmans_cart_act1 1440 900 mouse crack st-cart
coffee_in_the_jungle_act1 1440 900 mouse crack st-coffee
dips_on_the_trolley_act1 1440 900 mouse crack st-dips
save:$S/big_sals_back_office.json 1440 900 mouse crack st-sal
save:$S/twelve_dollars_and_a_watch.json 1440 900 mouse crack st-twelve
save:$S/the_school_on_cable_street.json 1440 900 mouse crack st-school
save:$S/the_ledger_cage.json 1440 900 mouse crack st-cage
save:$S/sorkins_vault.json 1440 900 mouse crack st-vault
save:$S/the_roofs.json 1440 900 mouse crack st-roofs
LIST
NS=0
while read -r c w h m p t; do
  [ -z "$c" ] && continue
  run "$c" "$w" "$h" "$m" "$p" "$t"
done <<LIST
somebodys_been_in_her_room 1024 768 touch crack sw-room-1024t
wine_cellar 1280 720 keys crack sw-cellar-1280k
save:$S/big_sals_back_office.json 1280 720 mouse crack sw-sal-1280
a_truck_off_pier_nine_act1 1024 768 touch crack sw-pier-1024t
save:$S/sorkins_vault.json 1024 768 touch crack sw-vault-1024t
save:$S/the_school_on_cable_street.json 1280 720 mouse crack sw-school-1280
LIST
echo BATCH DONE
