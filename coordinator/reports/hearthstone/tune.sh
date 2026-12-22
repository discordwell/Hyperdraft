#!/bin/bash
# tune.sh GAMES : each weight of the bot a step up and down against the bot as it is
$LEAD/reports/hearthstone/many.sh $1 2 "${@:2}" | grep chooser | cut -c1-80
