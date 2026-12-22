#!/bin/bash
S="ssh -F $HOME/.ssh/$WORKERS worker4"
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" /tmp/finb/t/ worker4:/tmp/finb/t/
$S ". ~/venv/bin/activate; cd /tmp/finb/t; timeout 90 node pump.mjs $*"
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker4:/tmp/finb/shots/ /tmp/finb/shots/
