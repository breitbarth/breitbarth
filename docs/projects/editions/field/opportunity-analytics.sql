-- SQLite: a fictional weekly cohort, observed through the same cutoff.
-- One assignment per lead; a lead can generate several activity records.
WITH assignments(lead, territory) AS (
    VALUES ('N1','North'), ('N2','North'), ('N3','North'), ('N4','North'),
           ('S1','South'), ('S2','South'), ('S3','South'), ('S4','South')
),
activity(lead, day, kind) AS (
    VALUES ('N1','2026-10-05','attempt'), ('N1','2026-10-06','contact'),
           ('N1','2026-10-07','followup'), ('N1','2026-10-08','sale'),
           ('N2','2026-10-05','attempt'), ('N2','2026-10-06','attempt'),
           ('N3','2026-10-06','attempt'), ('N3','2026-10-06','contact'),
           ('N4','2026-10-12','attempt'),
           ('S1','2026-10-05','attempt'), ('S1','2026-10-05','contact'),
           ('S1','2026-10-07','followup'), ('S1','2026-10-08','sale'),
           ('S2','2026-10-06','attempt'), ('S2','2026-10-06','contact'),
           ('S2','2026-10-08','followup'), ('S2','2026-10-09','sale')
),
lead_flags AS (
    SELECT a.lead, a.territory,
           MAX(CASE WHEN e.kind = 'attempt' THEN 1 ELSE 0 END) AS attempted,
           MAX(CASE WHEN e.kind = 'contact' THEN 1 ELSE 0 END) AS contacted,
           MAX(CASE WHEN e.kind = 'followup' THEN 1 ELSE 0 END) AS followed_up,
           MAX(CASE WHEN e.kind = 'sale' THEN 1 ELSE 0 END) AS sold
      FROM assignments a
      LEFT JOIN activity e ON a.lead = e.lead AND e.day <= '2026-10-09'
     GROUP BY a.lead, a.territory
)
SELECT territory, COUNT(*) AS assigned, SUM(attempted) AS attempted,
       SUM(contacted) AS contacted, SUM(followed_up) AS followed_up,
       SUM(sold) AS sold,
       ROUND(100.0 * SUM(attempted) / COUNT(*), 1) AS attempt_pct_of_assigned,
       ROUND(100.0 * SUM(sold * contacted) / NULLIF(SUM(contacted), 0), 1)
           AS sale_pct_of_contacted
  FROM lead_flags
 GROUP BY territory
 ORDER BY territory;
