import { load } from "cheerio";
import { DatabaseSync } from "node:sqlite";
import { writeFileSync } from "node:fs";
export const source = "https://bidar.nic.in/en/notice_category/tenders/";
export function parse(html) {
  const $ = load(html);
  if (!$("h1").text().includes("Tenders")) throw Error("Unexpected page");
  const rows = [];
  $("table tr").each((_, row) => {
    const cells = $(row).find("td");
    if (!cells.length) return;
    const fields = cells
      .map((_, cell) => $(cell).text().replace(/\s+/g, " ").trim())
      .get();
    const dates = fields.join(" ").match(/\d{2}\/\d{2}\/\d{4}/g);
    if (!fields[0] || !dates?.length) throw Error("Check notice format");
    const link = new URL(
      cells.find("a[href]").first().attr("href") || source,
      source,
    );
    rows.push({
      title: fields[0],
      published: dates[0],
      end: dates[1] || null,
      url: link.protocol === "https:" ? link.href : source,
    });
  });
  if (!rows.length && !/no notice matched/i.test($("body").text()))
    throw Error("Unknown table format");
  return rows;
}
export function save(db, rows, checked) {
  db.exec(
    "CREATE TABLE IF NOT EXISTS notices(title TEXT, published TEXT, end TEXT, url TEXT, seen TEXT, PRIMARY KEY(title,published))",
  );
  const insert = db.prepare("INSERT OR REPLACE INTO notices VALUES(?,?,?,?,?)");
  db.exec("BEGIN");
  try {
    for (const r of rows)
      insert.run(r.title, r.published, r.end, r.url, checked);
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  return db.prepare("SELECT * FROM notices ORDER BY seen DESC").all();
}
export async function collect() {
  const response = await fetch(source, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw Error(response.status);
  const rows = parse(await response.text());
  const checked = new Date().toISOString();
  const notices = save(new DatabaseSync("bidar.sqlite"), rows, checked);
  writeFileSync(
    "public/notices.json",
    JSON.stringify({ checked, source, notices }, null, 2),
  );
  console.log(rows.length, "current notices");
}
