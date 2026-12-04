-- Compare each provider with the rest of England in the same month.
WITH provider_counts AS (
    SELECT month, provider_code, department_type,
           attendances + booked_attendances AS visits,
           attendances + booked_attendances - over_four_hours - booked_over_four_hours AS within_four
    FROM activity
), benchmark_counts AS (
    SELECT *,
           SUM(visits) OVER (PARTITION BY month, department_type) - visits AS peer_type_visits,
           SUM(within_four) OVER (PARTITION BY month, department_type) - within_four AS peer_type_within
    FROM provider_counts
), comparisons AS (
    SELECT month, provider_code,
           SUM(CASE WHEN department_type = 'Type 1' THEN visits ELSE 0 END) AS type1_visits,
           MAX(CASE WHEN department_type = 'Type 1' THEN
               100.0 * (1.0 * within_four / NULLIF(visits, 0) - 1.0 * peer_type_within / NULLIF(peer_type_visits, 0))
           END) AS type1_gap,
           100.0 * (1.0 * SUM(within_four) / NULLIF(SUM(visits), 0)
               - 1.0 * SUM(peer_type_within) / NULLIF(SUM(peer_type_visits), 0)) AS overall_gap,
           CASE WHEN SUM(CASE WHEN visits > 0 AND peer_type_visits <= 0 THEN 1 ELSE 0 END) = 0 THEN
               100.0 * SUM(CASE WHEN visits = 0 THEN 0
                   ELSE within_four - 1.0 * visits * peer_type_within / peer_type_visits END)
                   / NULLIF(SUM(visits), 0)
           END AS mix_adjusted_gap
    FROM benchmark_counts
    GROUP BY month, provider_code
)
SELECT month, COUNT(*) AS eligible,
       SUM(CASE WHEN overall_gap * type1_gap < 0 THEN 1 ELSE 0 END) AS type1_reversals,
       SUM(CASE WHEN overall_gap * mix_adjusted_gap < 0 THEN 1 ELSE 0 END) AS mix_reversals,
       SUM(CASE WHEN overall_gap * mix_adjusted_gap < 0
                AND ABS(overall_gap) >= 1 AND ABS(mix_adjusted_gap) >= 1 THEN 1 ELSE 0 END) AS mix_reversals_at_least_1pp
FROM comparisons
WHERE type1_visits >= 1000 AND mix_adjusted_gap IS NOT NULL
GROUP BY month
ORDER BY month;
