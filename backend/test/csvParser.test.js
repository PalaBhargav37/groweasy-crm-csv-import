const test = require("node:test");
const assert = require("node:assert/strict");
const { parseCsv } = require("../src/services/csvParser");

test("parseCsv handles arbitrary headers and returns row objects", () => {
  const csv = "Full Name,Email Address,Phone\nJohn Doe,john@x.com,9876543210\n";
  const { rows, headers } = parseCsv(csv);
  assert.deepEqual(headers, ["Full Name", "Email Address", "Phone"]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]["Full Name"], "John Doe");
});

test("parseCsv tolerates ragged rows without throwing", () => {
  const csv = "a,b,c\n1,2\n1,2,3,4\n";
  const { rows } = parseCsv(csv);
  assert.equal(rows.length, 2);
});

test("parseCsv returns empty rows array for header-only CSV", () => {
  const csv = "a,b,c\n";
  const { rows } = parseCsv(csv);
  assert.equal(rows.length, 0);
});
