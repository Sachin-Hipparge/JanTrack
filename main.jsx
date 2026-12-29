import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Landmark,
  MapPin,
  Search,
  ChevronDown,
  ArrowUpRight,
  Route,
  Droplets,
  School,
  Trees,
  Hospital,
} from "lucide-react";
import "./style.css";
const stages = ["Ongoing", "Upcoming", "Completed"];
const projects = [
  [
    "Ring road resurfacing",
    "Bidar",
    0,
    340,
    "Mar 2027",
    65,
    Route,
    "Public Works",
  ],
  [
    "Village water supply network",
    "Bhalki",
    0,
    185,
    "Jun 2027",
    42,
    Droplets,
    "Rural Water Supply",
  ],
  [
    "Government school extension",
    "Aurad",
    1,
    78,
    "Dec 2027",
    0,
    School,
    "School Education",
  ],
  [
    "Community park restoration",
    "Basavakalyan",
    2,
    42,
    "Oct 2026",
    100,
    Trees,
    "Municipality",
  ],
  [
    "Primary health centre upgrade",
    "Humnabad",
    0,
    120,
    "Apr 2027",
    80,
    Hospital,
    "Health",
  ],
  [
    "Stormwater drain construction",
    "Chitguppa",
    1,
    94,
    "Sep 2027",
    0,
    Droplets,
    "Municipality",
  ],
  [
    "Rural link road improvements",
    "Hulsur",
    2,
    216,
    "Nov 2026",
    100,
    Route,
    "Public Works",
  ],
  [
    "School library construction",
    "Kamalnagar",
    1,
    32,
    "Aug 2027",
    0,
    School,
    "School Education",
  ],
];
function App() {
  const [data, setData] = useState(),
    [official, toggle] = useState(false),
    [q, search] = useState(""),
    [area, select] = useState(""),
    [status, filter] = useState(""),
    [open, expand] = useState("");
  useEffect(() => {
    fetch(import.meta.env.VITE_STATIC ? "./notices.json" : "/api/notices")
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null));
  }, []);
  const list = projects.filter(
    ([name, t, s]) =>
      (!area || area === t) &&
      (!status || status === stages[s]) &&
      (name + " " + t).toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <header>
        <nav>
          <Landmark /> JanTrack{" "}
          <small>
            <MapPin size={16} /> Bidar district, Karnataka
          </small>
        </nav>
      </header>
      <main>
        <section>
          <div>
            <label>PUBLIC WORKS / KARNATAKA</label>
            <h1>Bidar district</h1>
          </div>
          <aside>
            {["Demo projects", "Official notices"].map((x, i) => (
              <button
                key={x}
                className={official === !!i ? "active" : ""}
                onClick={() => toggle(!!i)}
              >
                {x}
              </button>
            ))}
          </aside>
        </section>
        {official ? (
          <article>
            <h2>District tender notices</h2>
            {data === null ? (
              "Could not load the saved notices."
            ) : !data ? (
              "Loading…"
            ) : (
              <>
                <p>
                  Last checked{" "}
                  {new Date(data.checked).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })}{" "}
                  IST
                </p>
                <a href={data.source}>Bidar district tender page ↗</a>
                {!data.notices.length && (
                  <p>
                    No notices found on this page. Other departments may publish
                    projects separately.
                  </p>
                )}
                {data.notices.map((n) => (
                  <article key={n.title + n.published}>
                    <a href={n.url}>{n.title} ↗</a>
                    <p>
                      Notice dates {n.published} – {n.end || "unspecified"} ·
                      Last seen {n.seen.slice(0, 10)}
                    </p>
                  </article>
                ))}
                <p>
                  Notice dates do not establish construction deadlines or
                  progress.
                </p>
              </>
            )}
          </article>
        ) : (
          <>
            <p>
              Fictional projects for practice. See Official notices for district
              records.
            </p>
            <div className="stats">
              {["All projects", ...stages].map((x, i) => (
                <button
                  key={x}
                  className={"c" + i}
                  aria-pressed={status === (i ? x : "")}
                  onClick={() => filter(i ? x : "")}
                >
                  <i />
                  {x}
                  <strong>
                    {projects.filter((r) => !i || r[2] === i - 1).length}
                  </strong>
                </button>
              ))}
            </div>
            <section>
              <h2>
                Project directory <em>{list.length}</em>
              </h2>
              <div className="tools">
                <span>
                  <Search size={18} />
                  <input
                    placeholder="Search projects"
                    value={q}
                    onChange={(e) => search(e.target.value)}
                  />
                </span>
                <select
                  aria-label="Taluka"
                  value={area}
                  onChange={(e) => select(e.target.value)}
                >
                  <option value="">All talukas</option>
                  {projects
                    .map((r) => r[1])
                    .sort()
                    .map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                </select>
              </div>
            </section>
            <div className="table">
              <div className="row heading">
                <b>Project / Taluka</b>
                <b>Status</b>
                <b>Estimate</b>
                <b>Deadline</b>
                <b>Progress</b>
              </div>
              {list.map(([name, t, s, c, d, p, Icon, dept]) => (
                <React.Fragment key={name}>
                  <button
                    className={"row c" + (s + 1)}
                    aria-expanded={open === name}
                    onClick={() => expand(open === name ? "" : name)}
                  >
                    <span>
                      <Icon />
                      <div>
                        {name}
                        <small>{t}</small>
                      </div>
                    </span>
                    <b>
                      <i />
                      {stages[s]}
                    </b>
                    <div>₹{c >= 100 ? c / 100 + " Cr" : c + " L"}</div>
                    <div>{d}</div>
                    <span>
                      <progress max="100" value={p} />
                      {p}%
                    </span>
                    <ChevronDown size={16} />
                  </button>
                  {open === name && (
                    <article>
                      Department · {dept} &nbsp; / &nbsp; Estimated cost · ₹
                      {(c * 100000).toLocaleString("en-IN")} &nbsp; / &nbsp;
                      Demo only
                    </article>
                  )}
                </React.Fragment>
              ))}
              {!list.length && (
                <article>
                  No matching projects.{" "}
                  <button
                    onClick={() => {
                      filter("");
                      search("");
                      select("");
                    }}
                  >
                    Clear filters
                  </button>
                </article>
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
