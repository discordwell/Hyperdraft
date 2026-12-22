#!/bin/bash
# robot.sh game size moves seed
S="ssh -F $HOME/.ssh/$WORKERS worker4"
$S ". ~/venv/bin/activate; mkdir -p /tmp/finb/rob-$1-$2; cd /tmp/finb/rob-$1-$2; timeout 500 node ~/tools/play.mjs $1 $2 8301 $3 $4" > /tmp/finb/rob-$1-$2.log 2>&1
