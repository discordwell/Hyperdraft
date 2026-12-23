#!/bin/bash
# peek.sh RUN=MOD   what the running measure has so far
export PATH=$HOME/venv/bin:$PATH MCROOT=/tmp/m2l/cc/soul; o=${1%%=*}; grep '}$' /tmp/m2l-out/$o.jsonl > /tmp/m2l-out/peek_$o.jsonl
python /tmp/m2l/lab.py table peek_$o; python /tmp/m2l/stuck.py horrors peek_$o=${1##*=}
