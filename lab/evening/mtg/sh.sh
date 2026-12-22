#!/bin/bash
cd ~/lab/evening/mtg/shots; o=$1; c=$2; w=$3; shift 3; ~/venv/bin/python ../sheet.py $o.png $c $w "${@/%/.png}"
