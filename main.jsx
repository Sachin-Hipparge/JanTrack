import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Landmark, MapPin, ChevronDown, Search } from "lucide-react";
import "./style.css";
const tabs = {
  projects: "AMRUT projects",
  works: "Works tenders",
  notices: "District notices",
};
const areas = [
  "Aurad",
  "Basavakalyan",
  "Bhalki",
  "Bidar",
  "Chitguppa",
  "Hulsur",
  "Humnabad",
  "Kamalnagar",
];
const endpoint = (name) =>
  import.meta.env.VITE_STATIC ? "./" + name + ".json" : "/api/" + name;
function App() {
  const [tab, set] = useState("projects");
  return (
    <>
      <header>
        <nav>
          <Landmark /> JanTrack{" "}
          <small>
            <MapPin size={16} /> Karnataka, India
          </small>
        </nav>
      </header>
      <main>
        <section>
          <div>
            <label>PUBLIC WORKS DIRECTORY</label>
            <h1>Bidar district</h1>
          </div>
          <aside>
            {Object.entries(tabs).map(([k, t]) => (
              <button
                key={k}
                className={tab === k ? "active" : ""}
                onClick={() => set(k)}
              >
                {t}
              </button>
            ))}
          </aside>
        </section>
        <Directory key={tab} tab={tab} />
      </main>
    </>
  );
}
function Directory({ tab }) {
  const [data, load] = useState(),
    [q, search] = useState(""),
    [area, select] = useState(""),
    [type, filter] = useState(""),
    [status, stage] = useState(""),
    [limit, show] = useState(25);
  useEffect(() => {
    fetch(endpoint(tab), { cache: "no-store" })
      .then((r) => r.json())
      .then(load)
      .catch(() => load(null));
  }, [tab]);
  if (!data)
    return (
      <p>
        {data === null
          ? "Unable to load this register. Please reload."
          : "Loading records…"}
      </p>
    );
  const checked = (
    <p>
      Retrieved{" "}
      {new Date(data.checked).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
      })}{" "}
      IST · <a href={data.source}>Original source ↗</a>
    </p>
  );
  if (tab === "notices")
    return (
      <article>
        {checked}
        {data.notices.length === 0
          ? "No notices in the district snapshot."
          : data.notices.map((n) => (
              <p key={n.title + n.published}>
                <a href={n.url}>{n.title}</a> · {n.published} –{" "}
                {n.end || "unspecified"} · Last seen {n.seen.slice(0, 10)}
              </p>
            ))}
      </article>
    );
  const works = tab === "works",
    rows = data.rows;
  const category = (r) => (works ? r.Department : r.type);
  const milestone = (r) => (works ? r.Status : r.status);
  const filtered = rows.filter(
    (r) =>
      (!area || (works ? r.areas.includes(area) : r.area === area)) &&
      (!type || type === category(r)) &&
      (!status || status === milestone(r)) &&
      Object.values(r).join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  );
  const options = (values, value, change, name) => (
    <select
      aria-label={name}
      value={value}
      onChange={(e) => {
        change(e.target.value);
        show(25);
      }}
    >
      <option value="">All {name}</option>
      {[...new Set(values)].sort().map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
  return (
    <>
      {works ? (
        <>
          <h2>
            Procurement archive · {rows.at(-1)["Published Date"].slice(0, 10)}{" "}
            to {rows[0]["Published Date"].slice(0, 10)}
          </h2>
          <p>
            Matches by issuing office or work text. Check the site in the
            description. Repeat calls and multi-work packages are possible.
            Tender status describes procurement only.
          </p>
          <p>
            <a href="https://kppp.karnataka.gov.in/">KPPP</a> via{" "}
            <a href="https://github.com/Vonter/karnataka-tenders">
              Vonter/karnataka-tenders
            </a>{" "}
            ·{" "}
            <a href="https://opendatacommons.org/licenses/odbl/1-0/">
              ODbL 1.0
            </a>{" "}
            ·{" "}
            <a download="works.json" href={endpoint(tab)}>
              Download adapted database
            </a>
          </p>
        </>
      ) : (
        <>
          <h2>Approved projects · AMRUT 2.0</h2>
          <p>
            Ministry of Housing and Urban Affairs · Six urban bodies. Hulsur,
            Kamalnagar and rural works are outside this list. See Works tenders
            for historical matches in all eight talukas.
          </p>
          <p>
            NIT means Notice Inviting Tender. An awarded contract does not
            confirm construction has started.
          </p>
        </>
      )}
      {checked}
      <div className="tools">
        <span>
          <Search size={18} />
          <input
            aria-label="Search records"
            placeholder="Search works, wards, IDs…"
            value={q}
            onChange={(e) => {
              search(e.target.value);
              show(25);
            }}
          />
        </span>
        {options(
          works ? areas : rows.map((r) => r.area),
          area,
          select,
          works ? "place mentions" : "towns",
        )}
        {options(
          rows.map(category),
          type,
          filter,
          works ? "departments" : "categories",
        )}
        {options(
          rows.map(milestone),
          status,
          stage,
          works ? "statuses" : "milestones",
        )}
      </div>
      <section>
        <h2>
          {filtered.length} of {rows.length} {works ? "tenders" : "projects"}
        </h2>
        {!works && (
          <b>
            Listed cost · ₹
            {filtered.reduce((sum, r) => sum + Number(r.cost), 0).toFixed(3)} Cr
          </b>
        )}
        <button
          onClick={() => {
            search("");
            select("");
            filter("");
            stage("");
            show(25);
          }}
        >
          Clear filters
        </button>
      </section>
      <div className="table">
        {filtered.slice(0, limit).map((r, i) => {
          const value = works
            ? "₹" + Number(r["Estimated Value"]).toLocaleString("en-IN")
            : "₹" + r.cost + " Cr";
          const details = works
            ? {
                ...r,
                areas: r.areas.join(", ") || "No specific place identified",
              }
            : {
                "Urban body": r.city,
                "Source row": r.number,
                "Project type": r.type,
                "Project cost": value,
                "Reported milestone": r.status,
              };
          return (
            <details key={works ? r["Tender Number"] + i : r.city + r.number}>
              <summary>
                <div>
                  <small>
                    {works ? r.Location : r.area} ·{" "}
                    {works ? r["Published Date"].slice(0, 10) : r.type}
                  </small>
                  {works ? r.Title : r.title}
                </div>
                <b>{milestone(r).replaceAll("_", " ")}</b>
                <div>
                  <small>{works ? "Estimate" : "Project cost"}</small>
                  {value}
                </div>
                <ChevronDown size={18} />
              </summary>
              <article>
                <dl>
                  {Object.entries(details).map(([key, val]) => (
                    <React.Fragment key={key}>
                      <dt>{key}</dt>
                      <dd>{val || "Unreported"}</dd>
                    </React.Fragment>
                  ))}
                </dl>
                <p>
                  Completion deadline, contractor, expenditure and physical
                  progress are unavailable as separate fields in this register.
                </p>
                <a href={works ? "https://kppp.karnataka.gov.in/" : r.url}>
                  {works
                    ? "Look up the tender number on KPPP"
                    : "View municipal project list"}{" "}
                  ↗
                </a>
              </article>
            </details>
          );
        })}
      </div>
      {!filtered.length && (
        <p>No matching records. Try clearing the filters.</p>
      )}
      {filtered.length > limit && (
        <button className="more" onClick={() => show(limit + 25)}>
          Show next {Math.min(25, filtered.length - limit)}
        </button>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
