// Run with Node.js 22.13 or newer. All records stay in memory.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const db = new DatabaseSync(':memory:');
const dir = new URL('../docs/projects/editions/field/', import.meta.url);
const read = name => readFileSync(new URL(name, dir), 'utf8');
const run = query => db.prepare(query).all();
const audit = read('field-audit.sql');
const baseline = run(audit);
assert.deepEqual(baseline.map(row => row.finding), [
  'match', 'sheet only', 'review: status differs', 'ambiguous: repeated key',
  'ambiguous: repeated key', 'review: missing key', 'match', 'review: status differs',
  'ambiguous: repeated key', 'report only'
]);

// The same pair of rows exercises every status combination without changing the other keys.
const blanks = [null, '', ' ', '\t', '\n\r', ' \u00a0\t'];
const variants = [...blanks, 'Complete', 'Pending', 'Complete '];
const fixture = audit.replace("('S01','A01','Complete')", "('S01','A01',?)")
                     .replace("('R01','A01','Complete')", "('R01','A01',?)");
const check = db.prepare(fixture);
for (const left of variants) {
  for (const right of variants) {
    const rows = check.all(left, right);
    const expected = blanks.includes(left) || blanks.includes(right)
      ? 'review: missing status'
      : left === right ? 'match' : 'review: status differs';
    assert.equal(rows.length, 10);
    assert.equal(rows.filter(r => r.record_key === 'A01').length, 2);
    rows.forEach((r, index) => {
      if (r.record_key !== 'A01') return assert.deepEqual(r, baseline[index]);
      assert.equal(r.status, r.source === 'sheet' ? left : right);
      assert.equal(r.finding, expected);
    });
  }
}

const changed = run(audit.replace("('R02','A03','Pending')", "('R02','A03','Complete')"));
assert.deepEqual(changed.filter((row, i) => row.finding !== baseline[i].finding)
                        .map(row => row.row_id), ['S03', 'R02']);
const rates = run(read('opportunity-analytics.sql')).map(row => Object.values(row));
assert.deepEqual(rates, [
  ['North', 4, 3, 2, 1, 1, 75, 50],
  ['South', 4, 2, 2, 2, 2, 50, 100]
]);
db.close();
console.log('Passed the original example, 81 status pairs, the R02 exercise and both territories.');
