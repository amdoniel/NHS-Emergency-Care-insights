# Initial research and scope

This document records the initial investigation. See the [dashboard methodology](dashboard-methodology.md) for the subsequent calculation and commentary comparison.

Research date: 1 December 2026. This is a starting investigation, not a completed data validation.

## Source selection

Use NHS England's [monthly A&E Attendances and Emergency Admissions collection](https://www.england.nhs.uk/statistics/statistical-work-areas/ae-waiting-times-and-activity/) as the candidate source. It covers attendances across A&E types and the number discharged, admitted or transferred within four hours, with provider-level reporting. Its monthly return is distinct from the supplementary ECDS publication. The [2025–26 publication page](https://www.england.nhs.uk/statistics/statistical-work-areas/ae-waiting-times-and-activity/ae-attendances-and-emergency-admissions-2025-26/) lists revised monthly files; for example, March 2026 is marked revised 14 May 2026. The [October 2026 commentary](https://www.england.nhs.uk/statistics/wp-content/uploads/sites/2/2026/11/Statistical-commentary-October-2026-DW43tf-1.pdf) notes revisions to the first six months of 2026/27. Record the exact file and vintage, not just the month.

## Five initial questions

1. How many attendances were reported in England in a selected month?
2. What percentage were discharged, admitted or transferred within four hours?
3. How have attendances changed over the selected period?
4. What definition and denominator does the source use?
5. What should be checked before comparing providers or months?

## Investigation still required

Download and preserve at least three original monthly files from different periods, including a revised file. Inspect headers, footnotes, provider codes, totals, missing values, department categories and changes in layout. Determine the period only after this inspection. Reconcile at least one calculation with the original publication before displaying numbers. Confirm the reuse terms for each asset. A national percentage should use compatible summed numerators and denominators, not an unweighted mean of provider percentages. Do not assume missing is zero or a change is causal.

The [data-quality page](https://www.england.nhs.uk/statistics/statistical-work-areas/ae-waiting-times-and-activity/data-quality/) is a necessary part of the review. The [public data gateway methodology](https://data.england.nhs.uk/about) states that its four-hour metric moved to an acute trust footprint from April 2026; this is a warning to investigate, not proof that the same change applies to the chosen monthly return.

## Sample inspection: January to March 2026

Three CSV files supplied from the NHS England publication have been preserved in `data/raw`. Their original filenames and SHA-256 hashes are recorded in `data/source_manifest.csv`. Download dates and exact file URLs were not supplied, so these are recorded as unknown rather than inferred. The publication page identifies January and March as revised 14 May 2026.

All three files have the same 22 columns. Each has provider records and one total row. January and March mark the total row's period as `TOTAL`, while February retains the month in that field; the organisation code identifies the total in all three. Provider counts are 197, 197 and 199 respectively, with no duplicate provider codes in each file. The three attendance columns contained only numeric values in the inspected provider rows. Their provider sums exactly matched the corresponding published total rows in all three files.

Adding the three published attendance totals gives January 2,235,696, February 2,043,572 and March 2,351,347. This is an internal reconciliation against the total row in each same CSV, not an independent check against a separate commentary. Booked appointment columns are present and must be investigated before treating them as additional attendance counts. Four-hour calculations and cross-period comparability remain unverified. No conclusions about causes are supported by these checks.

Next, obtain or inspect the corresponding official commentary and collection guidance to independently reconcile the totals and establish how booked attendances and over-four-hour counts relate to the published percentage. Check licensing for each file before redistribution. No complete ingestion pipeline exists yet.

## Assistant and evaluation

The evidence guide is static and source-linked; it is not an AI assistant or retrieval system. The planned assistant should use controlled calculations for numbers, retrieve approved documents for definitions, cite evidence, and refuse unsupported or clinical questions. No retrieval, model, numerical or answer-quality evaluation has yet been run. Power BI, deployment and automated refresh have not been implemented.
