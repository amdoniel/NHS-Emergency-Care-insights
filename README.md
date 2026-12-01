# NHS-Emergency-Care-insights

A portfolio project exploring public NHS England A&E data through a dashboard and an evidence-grounded assistant.

An independent early prototype exploring how public NHS England A&E statistics and official definitions might be made easier to understand. It is not an NHS service and is not intended for clinical or staffing decisions.

Open `index.html` in a browser. The interface deliberately shows no figures: the three source files have only undergone initial structural and internal reconciliation checks; the measures still need independent verification. See [research and scope](docs/research.md) for the selected source, questions, findings, limitations and next steps.

This is a static prototype, not the finished pipeline, dashboard, Power BI report or AI assistant. No data refresh, database, analytics, model or deployment is implemented. No patient or internal NHS data is used.

The original CSVs are kept locally under `data/raw/` and are excluded from the repository pending confirmation of their reuse terms. Obtain them from the NHS England publication page listed in the source manifest.

## Run the data checks

Requires Python 3.9 or later; no third-party packages are needed. Download the three files listed in `data/source_manifest.csv` from the linked NHS England publication page and place them unchanged in `data/raw/`. The recorded checksums identify the exact versions used here. A newer revision will need review and an updated manifest.

```sh
python3 -m unittest discover -s tests -v
python3 -m pipeline.refresh
```

A successful refresh writes `data/processed/activity.sqlite` and `data/processed/validation_report.json`. The static prototype is not connected to this database. The checks reconcile provider rows against the total row in the same file, not a separate publication; four-hour percentages and comparability are not yet verified. Invalid input stops the refresh before the database is replaced. Source files and generated outputs are excluded from the repository.
