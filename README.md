# NHS Emergency Care Insights

A portfolio project exploring public NHS England A&E data through a dashboard and a planned evidence assistant.

Open `index.html` in a browser to explore the July 2023 to March 2026 snapshot. The national overview shows activity and four-hour performance, and the provider explorer compares the same department category with England. The [dashboard methodology](docs/dashboard-methodology.md) explains the calculation, its limits and the checks against official commentaries.

This is an independent project for exploration and learning. It is not an NHS service or a tool for clinical or staffing decisions.

## Reproduce the snapshot

Python 3.9 or later is required. Place the three public NHS England files from the [source manifest](data/source_manifest.csv) unchanged in `data/raw/`. The recorded checksums identify the file versions used for the snapshot. Review revisions before updating the manifest.

```sh
python3 -m unittest discover -s tests -v
python3 -m pipeline.refresh
python3 -m pipeline.export_dashboard
```

The research database must also be built from the files listed in `data/benchmark_source_manifest.csv` as described in [benchmark results](docs/benchmark-results.md). The refresh creates `data/processed/activity.sqlite` and `data/processed/validation_report.json`. The export updates the browser snapshot in `dashboard-data.js`. Raw files and intermediate outputs are kept locally. Read the [data dictionary](docs/data-dictionary.md) for the SQLite schema.

Source data is from NHS England's [monthly A&E statistics](https://www.england.nhs.uk/statistics/statistical-work-areas/ae-waiting-times-and-activity/ae-attendances-and-emergency-admissions-2025-26/) under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
