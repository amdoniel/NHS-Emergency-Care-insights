# A&E benchmark study plan

Set on 4 December 2026, before running the benchmark on the historical files.

The study asks how often an A&E provider moves from above its benchmark to below it, or the other way round, when the comparison accounts for its mix of department types.

- **Pilot:** January to March 2026. These results informed the study rules.
- **Main study:** July 2023 to December 2025, covering 30 months. July starts after NHS England restored four-hour reporting from the field-testing trusts in June 2023. [NHS England collection](https://www.england.nhs.uk/statistics/statistical-work-areas/ae-waiting-times-and-activity/)
- **Separate checks:** Report calendar 2025 and July 2023 to December 2024 as predefined subsets. Examine matched revisions or reporting footprints separately when both files can be verified.

Use the monthly provider CSV listed by NHS England for each month. Record the exact link, its published label, the download date and SHA-256. Reconcile provider totals to the file total. Log any provider-level correction or reconciliation difference. Check whether corrections published in different formats affect the analysis. Investigate missing or invalid counts before including an affected observation.

Include provider-months with at least 1,000 Type 1 attendances, including booked appointments, and a valid benchmark for each department type the provider reports. For each month, compare with the rest of England after removing the provider from the totals. Calculate the overall gap and the gap against England's department-specific rates weighted by the provider's attendance shares. Count sign reversals using unrounded values and separately count reversals with gaps of at least one percentage point on both sides. Exact ties count as no reversal. Report Type 1-only reversals as a secondary check.

Report monthly counts and denominators, the pooled proportion of provider-months, and repeat the analysis with 500 and 2,000 Type 1 attendances as eligibility thresholds. Count repeated observations as provider-months. Look at whether the pattern is concentrated in a specific period or in a small number of providers before drawing broader conclusions. The benchmark adjusts for department type. It does not adjust for patient severity or establish changes in care quality.
