#!/bin/sh
# One command to the look-5 driver: d.sh '{"op":"load","id":"run/..."}'
curl -s -m 120 -X POST http://127.0.0.1:4839/ -d "$1"; echo
