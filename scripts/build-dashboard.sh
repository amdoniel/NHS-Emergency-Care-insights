#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
mkdir -p dist/docs dist/data
cp index.html style.css dashboard.js dashboard-data.js dist/
cp docs/dashboard-methodology.md docs/benchmark-results.md docs/benchmark-protocol.md dist/docs/
mkdir -p dist/analysis
cp analysis/benchmark_monthly_results.csv analysis/benchmark_pilot.sql dist/analysis/
cp data/source_manifest.csv data/benchmark_source_manifest.csv dist/data/
