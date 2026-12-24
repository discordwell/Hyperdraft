#!/bin/bash
# see.sh <desk|phone|flat> <game>@<#place>[@typed] …   pictures of the wiki into ~/lab/wiki-frame/mine, taken on the worker
cd ~/wt/wiki-frame; PORT=${PORT:-8791}; $LEAD/bin/far -b ~/lab/wiki-frame/mine env PORT=$PORT node ~/lab/wiki-frame/see.mjs ~/lab/wiki-frame/mine "$@" 2>&1 | grep -v "lead's word\|^$"
