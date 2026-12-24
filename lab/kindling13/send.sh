#!/bin/bash
# send.sh : this worktree as it is now goes to machine 1 beside the one `far` keeps there (~/lab/kindling13/tree), where run13.sh builds and films it when its turn comes
S="ssh -F $HOME/.ssh/$WORKERS"; T=~/lab/kindling13/tree
$S worker1 "mkdir -p $T/frontend ~/lab/kindling13; cd $T; [ -d .git ] || git init -q .; [ -e frontend/node_modules ] || ln -s ~/Hyperdraft/frontend/node_modules frontend/node_modules"
rsync -a --delete --exclude /.git --exclude node_modules --exclude __pycache__ --exclude /frontend/dist --exclude /storage --exclude shots --exclude .pytest_cache --exclude assets/card_art -e "$S" ~/wt/kin/ worker1:$T/
rsync -a --exclude tree --exclude before --exclude 'a[0-9]*' -e "$S" ~/lab/kindling13/ worker1:lab/kindling13/
