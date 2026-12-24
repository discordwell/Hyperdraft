#!/bin/bash
# do.sh <file.js | ->: runs js on the open page on machine 1 (env of hand.mjs); its pictures come back into ~/lab/hs-eleven
curl -sm280 --data-binary @${1:--} http://127.0.0.1:8379
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" --include '*.png' --include 'b/' --include 'b/*' --include 'reel/' --include 'reel/**' --exclude '*' worker1:lab/hs-eleven/ ~/lab/hs-eleven/
