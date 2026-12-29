import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { parse, save } from "./collector.mjs";
const heading = "<h1>Tenders</h1>";
test("recognizes an empty listing", () =>
  assert.deepEqual(
    parse(heading + "Sorry, no notice matched this category."),
    [],
  ));
test("rejects unexpected markup", () =>
  assert.throws(() => parse(heading + "Maintenance")));
test("repeat imports update the same row and preserve old records", () => {
  const db = new DatabaseSync(":memory:");
  const rows = parse(
    heading +
      "<table><tr><td>Road</td><td>01/03/2026</td><td>30/03/2026</td></tr></table>",
  );
  assert.equal(rows[0].end, "30/03/2026");
  save(db, rows, "first");
  assert.equal(save(db, rows, "second").length, 1);
  assert.equal(save(db, [], "third")[0].seen, "second");
});
