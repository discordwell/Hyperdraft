#!/bin/bash
# seams-get.sh PREFIX script...: how far each film is, fetches the frames, measures them.
P=$1; shift; for f in "$@"; do ssh -n -F ~/.ssh/workers.conf worker-w4 "echo $f: \$(ls ~/films/$P-$f | wc -l) \$(tail -1 ~/films/$P-$f/log.txt | cut -c1-300); grep -h 'PAGE ERR\|^ERR\|NOT' ~/films/$P-$f/log.txt | head -5"; rsync -a --delete -e "ssh -F $HOME/.ssh/workers.conf" worker-w4:films/$P-$f ~/results/films/; done
