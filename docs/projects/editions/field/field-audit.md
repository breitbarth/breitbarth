# Field Sales Audit Bot

A spreadsheet and a report disagree about a sale. A reviewer needs to see which rows support the discrepancy before altering either source. This small reconciliation query implements an example of Aaron Breitbarth’s audit concept with fictional data and generic fields.

Run [the SQLite example](field-audit.sql) in an empty SQLite database. If the command-line program is installed, run this from the project folder.

```sh
sqlite3 -header -column :memory: < field-audit.sql
```

Each source contains a **source row identifier**, a **shared record key**, and a **status**. Match on the trimmed key exactly. One row on each side with the same populated status is a match. An empty status or one containing only spaces, nonbreaking spaces, tabs or line breaks needs review, even when both sides are blank. The output keeps the original text. Blank keys, status differences, missing counterparts and repeated keys get a human-readable finding. A repeated key takes precedence over a possible status match.

| Example | Source rows | Expected review result |
| --- | --- | --- |
| A01 | S01, R01 | Match: both Complete |
| A02 | S02 | Sheet only: check whether the report covers the same period |
| A03 | S03, R02 | Status differs: inspect the dated records |
| A04 | S04, S05, R03 | Ambiguous: two sheet rows share the key |
| A05 | R04 | Report only: check the sheet’s scope |
| Blank | S06 | Missing key: trace this source row individually |

**Try a change.** Replace R02’s status with Complete and rerun. Exactly the two A03 rows should change to match. Every other finding should persist. The query keeps all ten input rows visible, including matches and ambiguity. It neither edits records nor decides which source is correct.

To adapt the exercise, supply two already-extracted tables with the same columns. Align the period and record definition before interpreting differences. This edition starts at structured rows; extraction of a production report and matching performance on real data remain untested.
