#!/bin/sh
# Art-hub: the contact sheets of the screens between cases, from final/B and the in-place looks (hub_look.py).
# usage: sh hub_sheets.sh  (from art-runs/yard-noir)
set -e
F=final/B; S=sheets/hub-art-B; L=looks/hub/in_place
mkdir -p $S
python3 -B catalog/B/hub_look.py $F $L >/dev/null
magick $F/map.harrow.webp -resize 1600x1000 $S/01_map.png
cp $L/map_pins.png $S/02_map_act1_pins.png
cp $L/map_acts.png $S/03_map_lights_by_act.png
magick $F/office.base.webp -background '#2fc4ee' -flatten -resize 1440x900 $S/04_office_alone.png
cp $L/office_acts.png $S/05_office_by_act_with_augie.png
cp $L/office_hotspots.png $S/06_office_hotspots_drawn_back.png
magick montage -background '#8a8a8a' $F/office.prop.*.webp $F/office.glass.*.webp -tile 9x1 -geometry 220x300+6+6 $S/07_props_and_visitors.png 2>/dev/null
magick montage -background '#222' $F/office.window.1.webp $F/office.window.2.webp $F/office.window.3.webp $F/dayoff.library.webp -tile 4x1 -geometry x500+6+6 $S/08_windows_and_library.png 2>/dev/null
cp $L/intro.png $S/09_intro_in_sequence.png
magick montage -background '#222' $F/shop.pawnshop.webp $F/shop.gilded_bell.webp -tile 2x1 -geometry 836x+6+6 $S/10_shops_alone.png 2>/dev/null
cp $L/shops.png $S/11_shops_with_host_and_wares.png
magick montage -background '#8a8a8a' $F/person.doc.webp $F/person.ida.webp $F/person.vendor.webp $F/bust.vendor.webp -tile 4x1 -geometry x600+6+6 $S/12_people.png 2>/dev/null
cp $L/district_flats.png $S/13_district_flats_stations.png
cp $L/district_narrows.png $S/14_district_narrows_stations.png
ls $S
