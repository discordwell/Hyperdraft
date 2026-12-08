#!/bin/sh
# d.sh '{"op":"shot","name":"x"}' : one command to the held page (driver.mjs).
curl -s -X POST "http://127.0.0.1:${DRIVER_PORT:-4878}/" -d "$1"
echo
