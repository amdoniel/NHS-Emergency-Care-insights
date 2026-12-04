# Dashboard methodology

The dashboard covers January to March 2026 using NHS England's [monthly A&E publication](https://www.england.nhs.uk/statistics/statistical-work-areas/ae-waiting-times-and-activity/ae-attendances-and-emergency-admissions-2025-26/). File names, revision notes and SHA-256 checksums are in the [source manifest](../data/source_manifest.csv). The dashboard is a fixed historical snapshot.

The export adds each department's booked attendance column to its corresponding attendance column. It also adds booked breaches to the corresponding over-four-hour column. The within-four-hour count is total attendances minus total over-four-hour attendances. The rate divides the within-four-hour count by total attendances. Rates for England sum counts before dividing, so percentages are weighted by activity. A zero denominator leaves the rate unavailable.

The pipeline reconciles every numeric column to the corresponding total row. A separate check against the original monthly commentaries gives the following England totals across all department types.

| Month | CSV attendance total | Commentary attendance total | CSV within four hours | Commentary within four hours | Both rates, rounded |
| --- | ---: | ---: | ---: | ---: | ---: |
| [January](https://www.england.nhs.uk/statistics/wp-content/uploads/sites/2/2026/02/Statistical-commentary-January-2026-tSD37a.pdf) | 2,319,296 | 2,320,266 | 1,680,358 | 1,681,284 | 72.5% |
| [February](https://www.england.nhs.uk/statistics/wp-content/uploads/sites/2/2026/03/Statistical-commentary-February-2026-fWG20v.pdf) | 2,117,450 | 2,117,450 | 1,568,084 | 1,568,084 | 74.1% |
| [March](https://www.england.nhs.uk/statistics/wp-content/uploads/sites/2/2026/04/Statistical-commentary-March-2026-G4dal2.pdf) | 2,432,272 | 2,432,253 | 1,875,561 | 1,875,443 | 77.1% |

January and March use CSVs marked revised 14 May 2026. The dashboard keeps the counts from those files. The source commentaries above are the original releases, so their differing counts are shown separately. Provider-level figures have been checked against the CSV structure and national totals. Separate publication checks apply to the national figures in the table.

Provider rows use the organisation codes as reported. Missing provider months are shown as unavailable. A recorded zero is distinct from a missing month. The England comparison uses the same department filter and may reflect a different mix of activity. The dashboard does not include acute trust footprint mappings. Three months of totals describe the reported activity and do not establish seasonality or causes.

Dashboard data is attributed to NHS England under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). See [NHS England's website terms](https://www.england.nhs.uk/terms-and-conditions-2/).

## Extended dashboard and benchmark

The dashboard also includes July 2023 to December 2025, the 30-month research study. January to March 2026 is the separate pilot. The selected month controls the headline figures and provider benchmark. The charts show up to six months ending in the selected month. The source and checksum for every research month are in the [benchmark source manifest](../data/benchmark_source_manifest.csv).

For the selected provider and month, the overall comparison uses its four-hour rate against the rest-of-England rate, excluding the provider. The department-mix benchmark weights the rest-of-England rate for each department type by the provider's attendance share in that type. The gap is the provider's rate minus the benchmark, expressed in percentage points. Both measures include booked attendances and use all department types, regardless of the overview's department filter. A zero attendance denominator or unavailable peer rate is reported as unavailable.

This is a descriptive comparison, not a patient case-mix or severity adjustment. A sign reversal is calculated before rounding, so a displayed gap of 0.0 can be close to zero. The benchmark study applied a minimum of 1,000 Type 1 attendances to its reported results. The dashboard allows exploration of all reporting providers and does not apply that threshold. More details and the eligibility rules are in [benchmark results](benchmark-results.md).

The November 2024 linked CSV was used in the research. NHS England published a correction notice for the corresponding XLS, and its equivalence with the CSV remains unverified. The research report includes a sensitivity check excluding that month.
