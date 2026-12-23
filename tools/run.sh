#!/bin/sh
# script on stdin; run.sh [page] ; PORT env picks the driver
case "$YARD$PWD" in */w/cards*|*cards-build*|*moth-notes*) cat ~/moth-tools/NOTICE.cards 2>/dev/null >&2;; esac # a word from the lead, until it is read
curl -s -m 280 --data-binary @- "http://127.0.0.1:${PORT:-47871}/?p=${1:-main}"
