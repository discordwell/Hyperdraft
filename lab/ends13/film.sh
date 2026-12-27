#!/bin/bash
# film.sh "<page> desk|phone [back]"... : films on machine $W (port 9313, this worktree served there), brings it here and lays the sheets. LABEL: a folder for it.
W=${W:-1}; C=~/lab/ends13; q=$(printf '%q ' "$@"); H=worker$W; S="ssh -F $HOME/.ssh/$WORKERS"
$S $H "mkdir -p $C"; rsync -a -e "$S" $C/see10.mjs $C/films.sh $C/pages $H:$C/
$S $H "~/bin/heavy bash -c 'exec 9>&-; exec \"\$@\"' _ bash $C/films.sh ${PORT:-9313} $q"
for m in "$@"; do read -r f size back <<< "$m"; g=${f%%-*}; mkdir -p $C/$g; rsync -a --delete -e "$S" $H:$C/$g/$f-$size/ $C/$g/$f-$size${LABEL:+-$LABEL}/ && ~/venv/bin/python $C/lay10.py $C/$g/$f-$size${LABEL:+-$LABEL} > $C/$g/$f-$size${LABEL:+-$LABEL}/said.txt; cat $C/$g/$f-$size${LABEL:+-$LABEL}/said.txt | cut -c1-900; done
