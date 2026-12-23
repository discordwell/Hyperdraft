#!/bin/bash
# keeper-sync.sh DIST...: sends builds, films and states to worker 1.
S="ssh -F $HOME/.ssh/workers.conf"
for d in "$@"; do rsync -a --delete -e "$S" ~/dist-$d worker-w1:; done
rsync -a -e "$S" ~/moth-tools/films ~/moth-tools/states ~/moth-tools/film.mjs ~/moth-tools/films.sh ~/moth-tools/films-phone.sh worker-w1:moth-tools/
