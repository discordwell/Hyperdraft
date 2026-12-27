#!/bin/bash
# q.sh <tag> cmd...: runs it, its output to <tag>.log, "done" at the end
t=$1; shift; "$@" > ~/lab/cats19/$t.log 2>&1; echo "done $?" >> ~/lab/cats19/$t.log
