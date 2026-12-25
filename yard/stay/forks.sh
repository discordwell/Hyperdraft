#!/bin/bash
cd ~/w/skate-stay/yard; rm -f /tmp/try-stay/fork*.txt
f() { nice -n 10 node stay/fork.ts "$@" >> /tmp/try-stay/fork$1.txt 2>&1; }
a() { A=$1; F=$2; D=$3
f $A none fights=$F decks=$D; f $A home parts=long_ride_home fights=$F decks=$D; f $A stamp parts=stamp_of_approval fights=$F decks=$D; f $A notched parts=notched_deck fights=$F decks=$D
f $A cover cards=cover_shot,five_forty fights=$F decks=$D; f $A cover+ cards=cover_shot+,five_forty+ fights=$F decks=$D; f $A whip cards=whiplash_claim+ fights=$F decks=$D; f $A hat parts=hat_on_the_ground fights=$F decks=$D
f $A photo+ cards=photo_incentive+ fights=$F decks=$D; f $A finders parts=finders_keepers cards=lunch_money+ fights=$F decks=$D
f $A lunch cards=lunch_money fights=$F decks=$D; f $A high5 cards=high_five fights=$F decks=$D; f $A high5+ cards=high_five+ fights=$F decks=$D; f $A salad+ cards=salad_grind+ fights=$F decks=$D; f $A days+ cards=one_of_these_days+ fights=$F decks=$D; f $A chipper parts=wood_chipper fights=$F decks=$D; f $A ten deal=the-same-ten fights=$F decks=$D; }
a 1 a1-pilgrims,a1-again,a1-label 2 & a 2 a2-trench,a2-first-scouts 4 & a 3 a3-first-brooms,a3-next 3 & wait; echo END >> /tmp/try-stay/fork1.txt
