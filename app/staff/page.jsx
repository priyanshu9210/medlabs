"use client";
import { Stock } from "../work";
import { useEffect, useRef, useState } from "react";
import { queueAPI } from "../queue";
const branches = {
  "chandigarh-22": "Sector 22, Chandigarh",
  "karnal-7": "Sector 7, Karnal",
};
const kinds = {
  availability: "Medicine availability",
  "symptom-demo": "Symptoms enquiry",
  "prescription-demo": "Sample prescription",
  "lab-demo": "Sample lab appointment",
};
const states = {
  submitted: "Submitted",
  "under-review": "Under review",
  closed: "Closed",
};
const roles = {
  unassigned: "Unassigned",
  "demo-pharmacist": "Pharmacist",
  "demo-support": "Counter support",
};
const cases = {
  general: "General availability",
  refill: "Previous medicine request",
  sample: "Sample fixture",
  "cough-example": "Cough example",
  "stomach-example": "Stomach discomfort example",
  "skin-example": "Skin irritation example",
  "blood-count": "Full blood count",
  glucose: "Blood glucose",
};
const slots = {
  "slot-a": "Sample slot A · 10:00 IST",
  "slot-b": "Sample slot B · 15:00 IST",
};
const date = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});
const range = (values) =>
  Object.entries(values).map(([key, label]) => (
    <option key={key} value={key}>
      {label}
    </option>
  ));
const endpoint = (branch, fields = {}) =>
  "/api/staff?" +
  new URLSearchParams({
    branch,
    ...Object.fromEntries(Object.entries(fields).filter(([, v]) => v)),
  });
function Queue({ scope }) {
  const [branch, Branch] = useState(scope),
    [type, Type] = useState(""),
    [status, Status] = useState(""),
    [input, Input] = useState(""),
    [ref, Ref] = useState("");
  const [initial, Initial] = useState(false),
    [refresh, Refresh] = useState(0),
    [rows, Rows] = useState([]),
    [result, Result] = useState("loading"),
    [feedback, Feedback] = useState("");
  const [working, Working] = useState(false),
    [details, Details] = useState(null),
    [timeline, Timeline] = useState(null),
    [historyError, HistoryError] = useState(false);
  const guard = useRef(false),
    detailKey = useRef(0);
  useEffect(() => {
    Branch(scope);
    Initial(true);
  }, []);
  useEffect(() => {
    if (!initial) return;
    let alive = true;
    Result("loading");
    Rows([]);
    queueAPI("GET", undefined, endpoint(branch, { type, status, ref })).then(
      (d) => {
        if (alive) {
          Rows(d.requests);
          Result("ready");
        }
      },
      () => {
        if (alive) Result("error");
      },
    );
    return () => {
      alive = false;
    };
  }, [branch, type, status, ref, refresh, initial]);
  function clearDetails() {
    detailKey.current++;
    Details(null);
    Timeline(null);
    HistoryError(false);
  }
  async function history(id) {
    const key = ++detailKey.current;
    Details(id);
    Timeline(null);
    HistoryError(false);
    try {
      const d = await queueAPI("GET", undefined, endpoint(branch, { id }));
      if (key === detailKey.current) Timeline(d.events);
    } catch {
      if (key === detailKey.current) HistoryError(true);
    }
  }
  async function update(row, field, value) {
    if (guard.current) return;
    guard.current = true;
    Working(true);
    Feedback("");
    try {
      await queueAPI(
        "PATCH",
        { branch, id: row.id, field, value, revision: row.revision },
        "/api/staff",
      );
      Feedback(field === "status" ? "Status updated." : "Test role updated.");
      if (details === row.id) await history(row.id);
    } catch (e) {
      Feedback(e.message);
      if (details === row.id) await history(row.id);
    } finally {
      Refresh((n) => n + 1);
      Working(false);
      guard.current = false;
    }
  }
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="test-banner">Staff workflow test · sample data only</div>
      <main id="main" tabIndex={-1} className="public-main staff-main">
        <p className="eye">PRIVATE TEST WORKSPACE</p>
        <h1>Staff queue</h1>
        <p className="lead">
          Review sample requests one branch at a time. Assignments are test
          labels. They do not invite anyone or grant access.
        </p>
        <Stock branch={branch} staff />
        <section className="paper staff-panel" aria-labelledby="staff-list">
          <div className="queueHead">
            <h2 id="staff-list">Branch requests</h2>
            <button
              type="button"
              disabled={working || result === "loading"}
              onClick={() => Refresh((n) => n + 1)}
            >
              Refresh
            </button>
          </div>
          <form
            className="staff-filters"
            onSubmit={(e) => {
              e.preventDefault();
              clearDetails();
              Ref(input.trim());
              Refresh((n) => n + 1);
            }}
          >
            <strong>{branches[branch]}</strong>
            <label>
              Request type
              <select
                value={type}
                disabled={working}
                onChange={(e) => {
                  clearDetails();
                  Type(e.target.value);
                }}
              >
                <option value="">All request types</option>
                {range(kinds)}
              </select>
            </label>
            <label>
              Status
              <select
                value={status}
                disabled={working}
                onChange={(e) => {
                  clearDetails();
                  Status(e.target.value);
                }}
              >
                <option value="">All statuses</option>
                {range(states)}
              </select>
            </label>
            <label>
              Request reference
              <input
                type="search"
                maxLength={39}
                placeholder="e.g. MB-123"
                value={input}
                disabled={working}
                onChange={(e) =>
                  Input(e.target.value.replace(/[^A-Za-z0-9-]/g, ""))
                }
              />
            </label>
            <button className="primary" disabled={working}>
              Search
            </button>
            {ref && (
              <button
                type="button"
                disabled={working}
                onClick={() => {
                  Input("");
                  Ref("");
                  clearDetails();
                }}
              >
                Clear search
              </button>
            )}
          </form>
          <p role="status">
            {feedback ||
              (result === "loading"
                ? "Loading requests…"
                : result === "ready"
                  ? `${rows.length === 100 ? "Latest 100" : rows.length} ${rows.length === 1 ? "request" : "requests"} · ${branches[branch]}`
                  : "")}
          </p>
          {result === "error" && (
            <p role="alert">
              Could not load this queue. Check your private sign-in and select
              Refresh to try again.
            </p>
          )}
          {result === "ready" && !rows.length && (
            <p>
              {type || status || ref
                ? "No requests match these filters. Try clearing a filter."
                : "No sample requests for this branch yet. Use the same browser for practice requests."}
            </p>
          )}
          <ul className="staff-list">
            {rows.map((row) => (
              <li key={row.id}>
                <article>
                  <div className="staff-row">
                    <div>
                      <h3>{kinds[row.kind]}</h3>
                      <p>
                        {cases[row.scenario]}
                        {row.slot ? " · " + slots[row.slot] : ""}
                      </p>
                      <small className="request-id">{row.id}</small>
                    </div>
                    <p className="queue-state">{states[row.status]}</p>
                  </div>
                  {row.kind === "prescription-demo" && (
                    <p>
                      {row.fulfilment} · {row.outcome || "Awaiting decision"}
                    </p>
                  )}
                  {row.kind === "prescription-demo" &&
                    row.status === "under-review" && (
                      <label>
                        Verification outcome
                        <select
                          disabled={working}
                          value={row.outcome || ""}
                          onChange={(e) =>
                            update(row, "outcome", e.target.value)
                          }
                        >
                          <option disabled value="">
                            Choose after review
                          </option>
                          {[
                            "available",
                            "partial",
                            "unavailable",
                            "clarify",
                          ].map((v) => (
                            <option key={v}>{v}</option>
                          ))}
                        </select>
                      </label>
                    )}
                  <div className="staff-controls">
                    <label>
                      Assigned role
                      <select
                        value={row.assignee}
                        disabled={working || row.status === "closed"}
                        onChange={(e) =>
                          update(row, "assignee", e.target.value)
                        }
                      >
                        {range(roles)}
                      </select>
                    </label>
                    {row.status !== "closed" && (
                      <button
                        type="button"
                        className="primary"
                        disabled={
                          working ||
                          (row.kind === "prescription-demo" &&
                            row.status === "under-review" &&
                            !row.outcome)
                        }
                        onClick={() =>
                          update(
                            row,
                            "status",
                            row.status === "submitted"
                              ? "under-review"
                              : "closed",
                          )
                        }
                      >
                        {row.status === "submitted"
                          ? "Start review"
                          : "Close request"}
                      </button>
                    )}
                    <button
                      type="button"
                      aria-expanded={details === row.id}
                      aria-controls={
                        details === row.id ? "timeline-" + row.id : undefined
                      }
                      disabled={working}
                      onClick={() =>
                        details === row.id ? clearDetails() : history(row.id)
                      }
                    >
                      Activity history
                    </button>
                  </div>
                  {details === row.id && (
                    <div className="staff-timeline" id={"timeline-" + row.id}>
                      <h4>
                        Activity history <span>(IST)</span>
                      </h4>
                      {historyError ? (
                        <>
                          <p role="alert">
                            Could not load the activity history.
                          </p>
                          <button
                            type="button"
                            disabled={working}
                            onClick={() => history(row.id)}
                          >
                            Retry history
                          </button>
                        </>
                      ) : !timeline ? (
                        <p role="status">Loading activity…</p>
                      ) : !timeline.length ? (
                        <p>No assignment or status changes recorded yet.</p>
                      ) : (
                        <ol>
                          {timeline.map((event, i) => {
                            const values =
                              event.field === "status" ? states : roles;
                            return (
                              <li key={event.created_at + i}>
                                <time dateTime={event.created_at}>
                                  {date.format(new Date(event.created_at))}
                                </time>
                                <p>
                                  {event.field === "status"
                                    ? "Status"
                                    : "Assigned role"}
                                  : {values[event.old_value]} →{" "}
                                  {values[event.new_value]}
                                </p>
                              </li>
                            );
                          })}
                        </ol>
                      )}
                    </div>
                  )}
                </article>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
export default function Staff() {
  const [scope, S] = useState(""),
    [feedback, F] = useState("");
  async function unlock(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget),
      b = form.get("branch");
    sessionStorage.staffKey = form.get("key");
    F("Checking…");
    try {
      await queueAPI("GET", null, endpoint(b));
      S(b);
      F("");
    } catch {
      sessionStorage.removeItem("staffKey");
      F("Check the branch and access key.");
    }
  }
  return scope ? (
    <>
      <div className="lockbar">
        <strong>{branches[scope]}</strong>
        <button
          onClick={() => {
            sessionStorage.removeItem("staffKey");
            S("");
          }}
        >
          Lock branch
        </button>
      </div>
      <Queue scope={scope} />
    </>
  ) : (
    <main id="main" className="wrap page">
      <h1>Staff access</h1>
      <form onSubmit={unlock}>
        <label>
          Branch<select name="branch">{range(branches)}</select>
        </label>
        <label>
          Local access key
          <input name="key" required type="password" autoComplete="off" />
        </label>
        <button>Unlock</button>
        <p role="status">{feedback}</p>
      </form>
    </main>
  );
}
