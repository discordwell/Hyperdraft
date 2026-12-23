#!/bin/bash
# do.sh <file.js | ->: runs js on the open page on machine 1 (env of hand.mjs); its pictures come back into ~/lab/hs-ninth
curl -sm280 --data-binary @${1:--} http://127.0.0.1:8389
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" --include '*.png' --include 'b/' --include 'b/*' --include 'reel/' --include 'reel/**' --exclude '*' worker1:lab/hs-ninth/ ~/lab/hs-ninth/
