# LivingContactList

A rep takes responsibility for a prospect who is expecting a follow-up. Can they find the promise, its owner and the due date without asking the previous rep?

This two-table worksheet is a public demonstration of Aaron Breitbarth’s sales-team data concept. Copy the headings into a spreadsheet to try the workflow. All names, roles and records below are fictional.

### Current contacts

| Contact key | Organization or alias | Current owner | Next action | Due date | Status |
| --- | --- | --- | --- | --- | --- |
| C001 | Example Workshop | Casey | Send the two scheduling options requested | 2026-10-08 | Open |

### History

| Event key | Contact key | Date | Change | Previous owner | New owner | Action agreed |
| --- | --- | --- | --- | --- | --- | --- |
| E001 | C001 | 2026-10-05 | Captured | | Robin | Confirm preferred follow-up |
| E002 | C001 | 2026-10-06 | Requested options | Robin | Robin | Send two scheduling options on October 8 |
| E003 | C001 | 2026-10-07 | Accepted handoff | Robin | Casey | Keep October 8 commitment |

**Try the handoff.** One person plays Robin and another plays Casey. Before reassigning, Robin records the existing promise and checks that Casey accepts it. Append one history event and update the same contact’s current owner. Leave the date in place unless the prospect agrees to change it.

**Read the result.** Filter current contacts to Casey, Open and due on or before October 8. C001 should appear once. Filter history to C001 and read in event order. You should see why the commitment survived the handoff. After completing it, append a completion event and enter the next agreed action or set the status to Closed.

To reuse the worksheet, clear the sample rows, assign stable keys, and keep each contact’s current row unique. Record one event per meaningful change. This edition demonstrates the data model and a single workflow. A shared, multi-user application would need its own access and update controls.
