# Field-sales opportunity analytics

**Decision.** Two teams received four opportunities each. Which queue should a manager inspect before assigning more work? Compare attempts, actual contacts, follow-ups and completed sales for the same set of assignments through Friday, October 9, 2026. This example uses fictional territories and events.

Run [the SQLite query](opportunity-analytics.sql) against an empty database. It defines its sample inside the query and writes nothing. If the SQLite command-line program is installed, run the following from this folder.

```sh
sqlite3 -header -column :memory: < opportunity-analytics.sql
```

| Territory | Assigned | Attempted | Contacted | Followed up | Sold | Attempted / assigned | Sold among contacted |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| North | 4 | 3 | 2 | 1 | 1 | 75% | 50% |
| South | 4 | 2 | 2 | 2 | 2 | 50% | 100% |

**Read the difference.** North has one contacted lead with no recorded follow-up. South has two assignments with no recorded attempt. Those are different queues. A manager can ask the North team whether a customer agreed to another contact, and ask the South team whether the unworked assignments had been available for long enough to act on. The records cannot tell us what either answer will be.

**Check the counts.** N2 has two attempts and contributes one attempted lead. N4’s first attempt falls after the cutoff, so N4 counts only as assigned in this window. The sales conversion denominator contains contacted leads. A territory with zero contacts would show an empty conversion percentage. To inspect individual records, replace the final SELECT with `SELECT * FROM lead_flags ORDER BY territory, lead;`.

The demonstration is a new implementation of Aaron Breitbarth’s assignment-to-outcome analysis concept. This small cohort illustrates how to choose a review queue. It provides no estimate of sales lift or of rep or territory quality.
