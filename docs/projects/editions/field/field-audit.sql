-- SQLite: compare fictional rows from a team spreadsheet and a report export.
WITH sheet(row_id, record_key, status) AS (
    VALUES ('S01','A01','Complete'), ('S02','A02','Pending'),
           ('S03','A03','Complete'), ('S04','A04','Pending'),
           ('S05','A04','Complete'), ('S06','','Pending')
),
report(row_id, record_key, status) AS (
    VALUES ('R01','A01','Complete'), ('R02','A03','Pending'),
           ('R03','A04','Complete'), ('R04','A05','Complete')
),
source_rows AS (
    SELECT 'sheet' AS source, row_id, NULLIF(TRIM(record_key), '') AS key, status FROM sheet
    UNION ALL
    SELECT 'report', row_id, NULLIF(TRIM(record_key), ''), status FROM report
),
counts AS (
    SELECT key,
           SUM(CASE WHEN source = 'sheet' THEN 1 ELSE 0 END) AS sheet_n,
           SUM(CASE WHEN source = 'report' THEN 1 ELSE 0 END) AS report_n,
           MAX(CASE WHEN source = 'sheet' THEN status END) AS sheet_status,
           MAX(CASE WHEN source = 'report' THEN status END) AS report_status
      FROM source_rows
     WHERE key IS NOT NULL
     GROUP BY key
),
decisions AS (
    SELECT key, CASE
        WHEN sheet_n > 1 OR report_n > 1 THEN 'ambiguous: repeated key'
        WHEN sheet_n = 0 THEN 'report only'
        WHEN report_n = 0 THEN 'sheet only'
        WHEN NULLIF(TRIM(sheet_status, char(9,10,11,12,13,32,160)), '') IS NULL
          OR NULLIF(TRIM(report_status, char(9,10,11,12,13,32,160)), '') IS NULL
          THEN 'review: missing status'
        WHEN sheet_status = report_status THEN 'match'
        ELSE 'review: status differs'
    END AS finding
    FROM counts
)
SELECT r.source, r.row_id, r.key AS record_key, r.status,
       COALESCE(d.finding, 'review: missing key') AS finding
  FROM source_rows r
  LEFT JOIN decisions d ON r.key = d.key
 ORDER BY r.source DESC, r.row_id;
