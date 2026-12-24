#!/bin/bash
# sync.sh "<command there>"  : sends the lab's scripts to machine 4, runs it there, brings what it wrote back
S="ssh -F $HOME/.ssh/$WORKERS"
rsync -a -e "$S" --exclude out --exclude '*.jpg' --exclude '*.txt' --exclude 'ids-*' ~/lab/under16/ worker4:lab/under16/
$S worker4 "cd ~/lab/under16; $1"
rsync -a --exclude vt.txt --exclude wt.txt --exclude serve.txt --exclude land.txt --exclude round.txt --exclude client.txt --exclude far-tests.txt -e "$S" worker4:lab/under16/ ~/lab/under16/
