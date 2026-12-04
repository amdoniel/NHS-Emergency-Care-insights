#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
mkdir -p dist/docs dist/data
cp index.html style.css dashboard.js dashboard-data.js dist/
cp docs/dashboard-methodology.md dist/docs/
cp data/source_manifest.csv dist/data/
