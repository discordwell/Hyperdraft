#!/bin/bash
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" --exclude tree worker1:lab/kindling13/ ~/lab/kindling13/
