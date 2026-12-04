# What changed when we used 30 months?

The main study covers July 2023 to December 2025. The January to March 2026 pilot was kept separate. See the [study plan](benchmark-protocol.md), [monthly results](../analysis/benchmark_monthly_results.csv) and [source manifest](../data/benchmark_source_manifest.csv).

| Period | Eligible provider-months | Changed sides after accounting for department mix | Changed sides by at least 1 percentage point on both sides |
| --- | ---: | ---: | ---: |
| July 2023 to December 2024 | 2,196 | 709 (32.3%) | 497 (22.6%) |
| January to December 2025 | 1,452 | 455 (31.3%) | 290 (20.0%) |
| All 30 months | 3,648 | 1,164 (31.9%) | 787 (21.6%) |

Reversals occurred in all 30 months. The monthly proportion ranged from 25.6% to 40.5%. Of 122 distinct reporting codes, 100 had a reversal in at least one eligible month. The five codes with the most reversals accounted for 141 out of 1,164. The Type 1-only comparison reversed 1,199 provider-months (32.9%). Lowering the minimum Type 1 attendance count to 500 or raising it to 2,000 left the eligible rows unchanged.

All 30 source files reconciled to their own published total rows. The September 2024 file had six extra fields that were empty in every data row. The pipeline checks those fields before dropping them. NHS England lists a correction to the November 2024 XLS that affected provider-level four-hour percentages. This study used the linked CSV, and equivalence with the corrected workbook is still unverified. Excluding November 2024 gives 1,125 reversals in 3,526 provider-months (31.9%). [NHS England correction notice](https://www.england.nhs.uk/statistics/statistical-work-areas/ae-waiting-times-and-activity/ae-attendances-and-emergency-admissions-2024-25/)

These are repeated monthly observations using the reporting codes in each release. The comparison adjusts for department type. Other differences, including patient severity and changes in which services report under an organisation, still matter. Matched comparisons of revisions and reporting footprints are separate work.

## Reproduce the results

Save the exact CSVs linked in the source manifest, with their original filenames, under `data/processed/benchmark/raw/`. Run from the project root:

```sh
python3 - <<'PY'
from pathlib import Path
from pipeline.refresh import refresh

study = Path('data/processed/benchmark')
refresh(Path('data/benchmark_source_manifest.csv'), study / 'raw', study)
PY
sqlite3 -readonly -header -csv data/processed/benchmark/activity.sqlite < analysis/benchmark_pilot.sql
```

The research database is separate from the dashboard export.
