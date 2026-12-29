import { load } from "cheerio";
import { parse } from "csv-parse/sync";
import { writeFileSync, renameSync } from "node:fs";
export const index = "https://amrut.mohua.gov.in/approvedProjects/state";
export const archive =
  "https://raw.githubusercontent.com/Vonter/karnataka-tenders/main/csv/AllTenders.csv";
const towns = {
  AURAD: "Aurad",
  BASAVAKALYAN: "Basavakalyan",
  BHALKI: "Bhalki",
  BIDAR: "Bidar",
  CHITGOPPA: "Chitguppa",
  HOMNABAD: "Humnabad",
  HULSUR: "Hulsur",
  KAMALNAGAR: "Kamalnagar",
};
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
  if (!response.ok) throw Error(url + " " + response.status);
  return response.text();
}
function save(name, source, rows) {
  if (!rows.length) throw Error("Empty " + name);
  const file = "public/" + name + ".json";
  writeFileSync(
    file + ".tmp",
    JSON.stringify({ checked: new Date().toISOString(), source, rows }),
  );
  renameSync(file + ".tmp", file);
  console.log(rows.length, name);
}
function link(href) {
  const url = new URL(href, index);
  if (
    url.origin !== new URL(index).origin ||
    !url.pathname.startsWith("/approvedProjects/")
  )
    throw Error("Unexpected report URL");
  return url.href;
}
export function cityRows(html, area, city, url, expected) {
  const $ = load(html),
    rows = [];
  $("tr").each((_, tr) => {
    const cells = $(tr)
      .find("td")
      .toArray()
      .map((td) => $(td).text().trim().replace(/\s+/g, " "));
    const [number, title, type, cost, status] = cells;
    if (!/^\d+$/.test(number)) return;
    if (
      cells.length !== 5 ||
      !title ||
      !type ||
      !status ||
      !cost ||
      !Number.isFinite(Number(cost.replaceAll(",", "")))
    )
      throw Error("Unexpected project fields in " + city);
    rows.push({ area, city, url, number, title, type, cost, status });
  });
  if (rows.length !== expected)
    throw Error(city + " count mismatch " + rows.length + " / " + expected);
  return rows;
}
export async function projects() {
  const $ = load(await get(index));
  const state = $("a")
    .toArray()
    .find((a) => $(a).text().trim().toUpperCase() === "KARNATAKA");
  const page = load(await get(link($(state).attr("href"))));
  const rows = [],
    found = new Set();
  for (const a of page("td a").toArray()) {
    const city = page(a).text().trim(),
      area = towns[city.split(" (")[0].toUpperCase()];
    if (!area) continue;
    const url = link(page(a).attr("href"));
    const count = Number(page(a).closest("td").next().text().trim());
    rows.push(...cityRows(await get(url), area, city, url, count));
    found.add(area);
  }
  if (found.size < 6) throw Error("Missing municipal reports");
  save("projects", index, rows);
}
const aliases = {
  Aurad: "aurad",
  Bhalki: "bhalki",
  Basavakalyan: "basava ?kalyan",
  Hulsur: "hulso?or|hulsur",
  Kamalnagar: "kamal ?nagar",
  Humnabad: "h[ou]mn?abad",
  Chitguppa: "chita?g[ou]ppa",
  Bidar: "bidar",
};
export function match(row) {
  if (row.Category !== "WORKS") return;
  const text = row.Title + " " + row.Description;
  const areas = Object.entries(aliases)
    .filter(
      ([name, re]) =>
        new RegExp("\\b(" + re + ")\\b", "i").test(text) &&
        (name !== "Bidar" || /bidar (taluk|city|town)|at bidar\b/i.test(text)),
    )
    .map(([name]) => name);
  const office = row.Location || "";
  const local =
    /\b(bidar|bhalki|basava ?kalyan|h[ou]mnabad|chita?g[ou]ppa|aurad)\b/i;
  if (
    !local.test(office) &&
    !(/\bbidar\b/i.test(text) && !/bidarahalli/i.test(text))
  )
    return;
  return {
    ...row,
    areas,
    reason: local.test(office)
      ? "Issuing office match"
      : "Bidar mentioned in work text",
  };
}
export async function tenders() {
  const records = parse(await get(archive), {
    columns: true,
    delimiter: ";",
    bom: true,
    skip_empty_lines: true,
  });
  const rows = records.map(match).filter(Boolean);
  if (rows.length < 1000 || rows.some((r) => !r["Tender Number"] || !r.Title))
    throw Error("Incomplete archive");
  save("works", archive, rows);
}
