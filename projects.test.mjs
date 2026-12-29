import { test } from "node:test";
import assert from "node:assert/strict";
import { cityRows, match } from "./projects.mjs";
test("retain source precision and reject incomplete municipal reports", () => {
  const html =
    "<table><tr><td>1</td><td>Lake</td><td>Water</td><td>0.045</td><td>NIT Issued</td></tr></table>";
  assert.equal(cityRows(html, "Bidar", "Bidar", "url", 1)[0].cost, "0.045");
  assert.throws(() => cityRows(html, "Bidar", "Bidar", "url", 2));
});
test("separate office matches from site mentions and exclude goods", () => {
  const record = {
    Location: "PWD Division Office Bidar",
    Category: "WORKS",
    Title: "School at Hulsur",
  };
  assert.deepEqual(match(record).areas, ["Hulsur"]);
  assert.equal(match({ ...record, Category: "GOODS" }), undefined);
  assert.equal(
    match({ ...record, Location: "Mysuru", Title: "Park" }),
    undefined,
  );
});
