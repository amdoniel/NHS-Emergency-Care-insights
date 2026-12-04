# How much does the benchmark change the answer?

**Research question:** How often does an English A&E provider move from above its benchmark to below it, or vice versa, when the comparison accounts for its mix of department types?

## What already exists

NHS England publishes provider comparisons and rankings. Its public data gateway changed the four-hour metric to the acute trust footprint in April 2026, including the historical series displayed in the report. Acute footprint tables and Type 3 attribution were already in use before the gateway switch. A comparison before and after April alone would mix a reporting change with any actual change in performance. [Gateway methodology](https://data.england.nhs.uk/about) · [NHS England attribution guidance](https://www.england.nhs.uk/long-read/capital-guidance-update-2024-25/)

Earlier studies examined the drivers of long A&E waits and the effects of the four-hour rule. The HospitalWaits developer separately reported to Parliament that revised releases and changing reporting organisations can make comparisons difficult to reproduce. [Study of factors associated with long waits](https://pmc.ncbi.nlm.nih.gov/articles/PMC7072048/) · [Written evidence on revisions](https://committees.parliament.uk/writtenevidence/169848/html/) · [Written evidence on reporting changes](https://committees.parliament.uk/writtenevidence/169849/html/)

In this initial review, I did not find a published study measuring how often the same provider-month moves above or below its benchmark under these specific alternatives. A full literature search would be needed before making a first-of-its-kind claim.

## What I checked

I used the three validated monthly returns from January to March 2026. The pilot covers reporting organisations with at least 1,000 Type 1 attendances in a month, including booked attendances. For each organisation, its own counts are excluded from all peer benchmarks.

The headline comparison uses all department types. A second comparison uses Type 1 only. A third keeps all types the provider actually reported, then weights the rest-of-England rates by the provider's attendance shares. This asks what rate would be expected for that department mix at peer rates. A reversal occurs when the two gaps have opposite signs.

| Month | Eligible providers | Reversals with Type 1 only | Reversals with department-mix benchmark | Mix reversals at least 1 percentage point on both sides |
| --- | ---: | ---: | ---: | ---: |
| January 2026 | 121 | 43 | 39 | 29 |
| February 2026 | 121 | 41 | 36 | 21 |
| March 2026 | 121 | 30 | 28 | 17 |
| Total provider-months | 363 | 114 | 103 | 67 |

The mix result is 103 of 363 provider-months (28.4%). Requiring at least one percentage point on each side gives 67 of 363 (18.5%). Changing the minimum Type 1 volume to 500 or 2,000 left the eligible observations and results unchanged in this sample. These are repeated observations over three months and should not be treated as 363 unique organisations or as a national long-run estimate. Department type does not account for patient severity, and a change in benchmark does not show a change in care quality.

To reproduce the table after refreshing the project database, run:

```sh
sqlite3 data/processed/activity.sqlite < analysis/benchmark_pilot.sql
```

## What to build on

Start with a longer panel of at least 12 months and hold January to March 2026 out of the confirmation sample. Set the comparison rules, minimum volumes and materiality threshold before running the extended analysis. Report the direction and size of each change, results by month, and coverage exclusions. Use the same reporting month for all comparisons.

Next, check whether original and revised releases and both reporting footprints are available for the same provider-month. Compare versions or footprints one at a time, using matched observations. Publish coverage for each check. If a paired comparison cannot be verified, mark it unavailable. The April gateway change is useful context, but the matched comparison is what isolates the effect of changing the definition.

The dashboard can then show the headline gap, the gap after accounting for department mix and the source behind both comparisons. The research output should include the full results table and the code that reproduces it.
