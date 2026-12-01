# Initial analytical data dictionary

Source: NHS England monthly A&E Attendances and Emergency Admissions CSV files; see `data/source_manifest.csv` for the selected files and checksums. This model preserves source categories for investigation; it does not assert that all are additive or comparable across time.

## SQLite tables

- `source_file`: one row per reporting month, with filename, publication page, checksum, revision note and download date when known.
- `activity`: one row per month, provider code and department category. `provider_name` and `parent_org` are the strings reported in that file. Department categories are Type 1, Type 2 and Other. `attendances`, `over_four_hours`, `booked_attendances` and `booked_over_four_hours` are copied from the corresponding published columns. The database keeps booked counts separate. The dashboard export combines them with the corresponding attendance and over-four-hour counts.
- `published_total`: attendance and over-four-hour totals copied from each file's total row for each department category.

The table does not yet include emergency admissions and decision-to-admit waits, although their source columns are checked during reconciliation. The data has no patient-level records. Provider identifiers are retained as reported, without mapping organisational changes.

The pipeline rejects missing or nonnumeric counts, altered checksums, changed headers, duplicate providers, unexpected periods, over-four-hour counts greater than attendances, and provider totals that do not match the published total row. This strict policy requires review when source format or data changes. It is not a comprehensive assessment of source data quality. The [dashboard methodology](dashboard-methodology.md) explains the combined counts, definitions and commentary comparison.
