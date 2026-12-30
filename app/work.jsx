"use client";
import { useState, useEffect } from "react";
import { queueAPI as api } from "./queue";
import { useShop } from "./frame";
import { locations } from "./config";
const date = (s) =>
  s
    ? new Date(s).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST"
    : "—";
const account = "/api/demo-account";
export function Journey({ mode }) {
  const { t, branch, changeBranch } = useShop(),
    [active, A] = useState(false),
    [busy, B] = useState(true),
    [error, E] = useState(""),
    [saved, S] = useState(null),
    [rows, R] = useState([]);
  const rx = mode === "prescription-demo",
    lab = mode === "lab-demo",
    profile = mode === "account",
    guest = !profile && !rx && !lab;
  const types = {
    "lab-demo": t("Lab appointment", "लैब अपॉइंटमेंट", "ਲੈਬ ਮੁਲਾਕਾਤ"),
    "symptom-demo": t(
      "Ask about symptoms",
      "लक्षणों की जानकारी",
      "ਲੱਛਣਾਂ ਦੀ ਜਾਣਕਾਰੀ",
    ),
    availability: t(
      "Medicine availability",
      "दवा की उपलब्धता",
      "ਦਵਾਈ ਦੀ ਉਪਲਬਧਤਾ",
    ),
    "prescription-demo": t("Prescription", "पर्चा", "ਪਰਚੀ"),
  };
  const statuses = {
    submitted: t("Awaiting review", "जाँच बाकी", "ਜਾਂਚ ਬਾਕੀ"),
    "under-review": t("Under review", "जाँच जारी", "ਜਾਂਚ ਜਾਰੀ"),
    closed: t("Closed", "बंद", "ਬੰਦ"),
    available: t("Available", "उपलब्ध", "ਉਪਲਬਧ"),
    partial: t("Partly available", "कुछ उपलब्ध", "ਕੁਝ ਉਪਲਬਧ"),
    unavailable: t("Unavailable", "उपलब्ध नहीं", "ਉਪਲਬਧ ਨਹੀਂ"),
    clarify: t("Clarification needed", "स्पष्टीकरण चाहिए", "ਸਪਸ਼ਟੀਕਰਨ ਚਾਹੀਦਾ ਹੈ"),
  };
  async function run(fn) {
    B(true);
    E("");
    try {
      await fn();
    } catch (e) {
      if (e.status === 403) A(false);
      E(
        t(
          "Unable to complete this step. Check your session and retry.",
          "कृपया फिर प्रयास करें।",
          "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
        ),
      );
    } finally {
      B(false);
    }
  }
  function refresh() {
    run(async () => {
      A((await api("GET", null, account)).active);
      if (profile) R((await api()).requests);
    });
  }
  useEffect(() => {
    refresh();
  }, []);
  function send(e) {
    e.preventDefault();
    let fields = Object.fromEntries(new FormData(e.currentTarget));
    run(async () =>
      S((await api("POST", { branch, kind: mode, ...fields })).request),
    );
  }
  const login = (
    <button
      disabled={busy}
      onClick={() =>
        run(async () =>
          A(
            (
              await api(
                active ? "DELETE" : "POST",
                active ? undefined : {},
                account,
              )
            ).active,
          ),
        )
      }
    >
      {active
        ? t("Sign out", "साइन आउट", "ਸਾਈਨ ਆਊਟ")
        : t("Open private session", "निजी सत्र खोलें", "ਨਿੱਜੀ ਸੈਸ਼ਨ ਖੋਲ੍ਹੋ")}
    </button>
  );
  return (
    <div className="panel">
      {!profile && (
        <h3>
          {types[mode]} · {locations[branch]}
        </h3>
      )}{" "}
      {rx && (
        <div className="rxnote">
          <strong>
            {t(
              "Before you share a prescription",
              "पर्चा देने से पहले",
              "ਪਰਚੀ ਦੇਣ ਤੋਂ ਪਹਿਲਾਂ",
            )}
          </strong>
          <p>
            {t(
              "Keep the whole prescription visible, including the date, medicine names and strengths. Bring the original to the counter.",
              "तारीख, दवा के नाम और मात्रा सहित पूरा पर्चा दिखाएँ। असली पर्चा साथ लाएँ।",
              "ਤਾਰੀਖ, ਦਵਾਈਆਂ ਦੇ ਨਾਂ ਅਤੇ ਮਾਤਰਾ ਸਮੇਤ ਪੂਰੀ ਪਰਚੀ ਦਿਖਾਓ। ਅਸਲ ਪਰਚੀ ਨਾਲ ਲਿਆਓ।",
            )}
          </p>
        </div>
      )}
      <p>
        {guest
          ? t("Guest access", "अतिथि", "ਮਹਿਮਾਨ")
          : t(
              "Private session · 1 hour",
              "निजी सत्र · 1 घंटा",
              "ਨਿੱਜੀ ਸੈਸ਼ਨ · 1 ਘੰਟਾ",
            )}{" "}
        ·{" "}
        {t(
          "Preset examples only. Nothing is sent to a pharmacy.",
          "केवल उदाहरण। कोई जानकारी बाहर नहीं जाती।",
          "ਸਿਰਫ਼ ਉਦਾਹਰਨਾਂ। ਕੋਈ ਜਾਣਕਾਰੀ ਬਾਹਰ ਨਹੀਂ ਜਾਂਦੀ।",
        )}
      </p>
      {busy && (
        <p role="status">{t("Please wait…", "प्रतीक्षा करें…", "ਉਡੀਕ ਕਰੋ…")}</p>
      )}
      {error && (
        <p role="alert">
          {error}{" "}
          <button onClick={refresh}>
            {t("Retry", "फिर प्रयास करें", "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ")}
          </button>
        </p>
      )}
      {profile ? (
        <>
          <div className="actions">
            {login}
            <button disabled={busy} onClick={refresh}>
              {t("Refresh", "फिर देखें", "ਦੁਬਾਰਾ ਵੇਖੋ")}
            </button>
            <a href="/services/#support">{types["lab-demo"]} ↗</a>
            <a href="/prescription/">{types["prescription-demo"]} ↗</a>
          </div>
          <h3>
            {t(
              "Requests on this browser",
              "इस ब्राउज़र के अनुरोध",
              "ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਦੀਆਂ ਬੇਨਤੀਆਂ",
            )}
          </h3>
          {!busy && !rows.length && !error && (
            <p>{t("No requests yet.", "कोई अनुरोध नहीं।", "ਕੋਈ ਬੇਨਤੀ ਨਹੀਂ।")}</p>
          )}
          {rows.map((r) => (
            <article key={r.id}>
              <strong>
                {types[r.kind]} · {locations[r.branch]}
              </strong>
              <p>
                {date(r.created_at)} · {statuses[r.status]}{" "}
                {r.outcome && " · " + statuses[r.outcome]}
              </p>
              {r.outcome && (
                <p>
                  {t(
                    "Discuss items and confirm the price at the counter before collection or delivery. No supply has been authorised.",
                    "काउंटर पर दवा और दाम की पुष्टि करें।",
                    "ਕਾਊਂਟਰ ਤੇ ਦਵਾਈ ਅਤੇ ਕੀਮਤ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ।",
                  )}
                </p>
              )}
              <code>{r.id}</code>
            </article>
          ))}
        </>
      ) : saved ? (
        <div role="status">
          <h3>
            {t("Saved for review", "जाँच के लिए सहेजा गया", "ਜਾਂਚ ਲਈ ਸੰਭਾਲਿਆ")}
          </h3>
          <code>{saved.id}</code>
          <a className="line" href="/account/">
            {t("View status", "स्थिति देखें", "ਸਥਿਤੀ ਵੇਖੋ")} →
          </a>
        </div>
      ) : !guest && !active ? (
        login
      ) : (
        <form onSubmit={send}>
          {rx && (
            <>
              <p>
                {t(
                  "A pharmacist must verify the prescription and confirm stock and prices. This step cannot authorise supply.",
                  "फ़ार्मासिस्ट पर्चा, स्टॉक और कीमत जाँचेंगे।",
                  "ਫ਼ਾਰਮਾਸਿਸਟ ਪਰਚੀ, ਸਟਾਕ ਤੇ ਕੀਮਤ ਜਾਂਚੇਗਾ।",
                )}
              </p>
              <label>
                {t("Branch", "शाखा", "ਸ਼ਾਖਾ")}
                <select
                  value={branch}
                  onChange={(e) => changeBranch(e.target.value)}
                >
                  {Object.entries(locations).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  required
                  name="scenario"
                  value="sample"
                />{" "}
                {t(
                  "Attach the practice prescription",
                  "अभ्यास पर्चा जोड़ें",
                  "ਅਭਿਆਸ ਪਰਚੀ ਜੋੜੋ",
                )}
              </label>
              <label>
                {t("Preference", "विकल्प", "ਚੋਣ")}
                <select name="fulfilment">
                  <option value="collect">
                    {t("Collection", "काउंटर से लें", "ਕਾਊਂਟਰ ਤੋਂ ਲਓ")}
                  </option>
                  <option value="delivery">
                    {t(
                      "Delivery · free within 2 km, then ₹30/km",
                      "डिलीवरी · 2 किमी के बाद ₹30/किमी",
                      "ਡਿਲੀਵਰੀ · 2 ਕਿਮੀ ਮਗਰੋਂ ₹30/ਕਿਮੀ",
                    )}
                  </option>
                </select>
              </label>
            </>
          )}
          {lab && (
            <>
              <label>
                {t("Test", "जाँच", "ਜਾਂਚ")}
                <select name="scenario">
                  <option value="blood-count">CBC</option>
                  <option value="glucose">
                    {t("Glucose", "ग्लूकोज़", "ਗਲੂਕੋਜ਼")}
                  </option>
                </select>
              </label>
              <label>
                {t("Preferred time", "समय", "ਸਮਾਂ")}
                <select name="slot">
                  <option value="slot-a">10:00 IST</option>
                  <option value="slot-b">15:00 IST</option>
                </select>
              </label>
            </>
          )}
          {mode === "symptom-demo" && (
            <label>
              {t("Topic", "विषय", "ਵਿਸ਼ਾ")}
              <select name="scenario">
                <option value="cough-example">
                  {t("Cough", "खाँसी", "ਖੰਘ")}
                </option>
                <option value="skin-example">
                  {t("Skin", "त्वचा", "ਚਮੜੀ")}
                </option>
                <option value="stomach-example">
                  {t("Stomach", "पेट", "ਪੇਟ")}
                </option>
              </select>
            </label>
          )}
          {mode === "availability" && (
            <input type="hidden" name="scenario" value="general" />
          )}
          <button disabled={busy}>
            {guest
              ? t(
                  "Request a counter discussion",
                  "काउंटर पर बात करें",
                  "ਕਾਊਂਟਰ ਤੇ ਗੱਲ ਕਰੋ",
                )
              : t("Save for review", "जाँच के लिए सहेजें", "ਜਾਂਚ ਲਈ ਸੰਭਾਲੋ")}
          </button>
        </form>
      )}
    </div>
  );
}
const price = (n) => (n == null ? "—" : "₹" + (n / 100).toFixed(2));
export function Stock({ branch, staff = false }) {
  const { t } = useShop(),
    [data, D] = useState(null),
    [q, Q] = useState(""),
    [status, F] = useState(""),
    [error, E] = useState(""),
    [busy, B] = useState(true);
  const url = "/api/" + (staff ? "publish" : "stock") + "?branch=" + branch;
  async function load(action) {
    B(true);
    E("");
    try {
      if (action) await api("POST", { action, revision: data.revision }, url);
      D(await api("GET", null, url));
    } catch (e) {
      E(
        e.status === 409
          ? "Inventory changed. Refresh and prepare a fresh draft."
          : t(
              "List unavailable. Please retry.",
              "सूची नहीं मिली।",
              "ਸੂਚੀ ਨਹੀਂ ਮਿਲੀ।",
            ),
      );
    } finally {
      B(false);
    }
  }
  useEffect(() => {
    load();
  }, [branch]);
  const list = (staff ? data?.draft : data?.rows) || [],
    rows = list.filter(
      (r) =>
        (!status || r.status === status) &&
        [r.sku, r.name, r.pack]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase()),
    );
  const state = {
    available: t("Available", "उपलब्ध", "ਉਪਲਬਧ"),
    unavailable: t("Unavailable", "उपलब्ध नहीं", "ਉਪਲਬਧ ਨਹੀਂ"),
  };
  const ptr = list.some((r) => "ptr" in r),
    head = [
      t("Medicine", "दवा", "ਦਵਾਈ"),
      t("Pack", "पैक", "ਪੈਕ"),
      t("Status", "स्थिति", "ਸਥਿਤੀ"),
      "List · INR",
      ...(ptr ? ["PTR"] : []),
      "PTC",
    ];
  const body = rows.map((r) => [
    r.name + " · " + r.sku,
    r.pack,
    state[r.status],
    price(r.list_price),
    ...(ptr ? [price(r.ptr)] : []),
    price(r.ptc),
  ]);
  return (
    <div className="stock">
      <p>
        {t(
          "List is the current published price list. PTC is the patient price.",
          "सूची में प्रकाशित मूल्य और PTC में रोगी का मूल्य है।",
          "ਸੂਚੀ ਵਿੱਚ ਪ੍ਰਕਾਸ਼ਿਤ ਕੀਮਤ ਤੇ PTC ਵਿੱਚ ਮਰੀਜ਼ ਦੀ ਕੀਮਤ ਹੈ।",
        )}
      </p>
      <p>
        {t(
          "Illustrative stock only. A dash means no verified price is published. Confirm availability with the branch.",
          "केवल उदाहरण। डैश का अर्थ है सत्यापित मूल्य नहीं मिला।",
          "ਸਿਰਫ਼ ਉਦਾਹਰਨ। ਡੈਸ਼ ਦਾ ਮਤਲਬ ਹੈ ਪੁਸ਼ਟੀ ਕੀਤੀ ਕੀਮਤ ਨਹੀਂ ਮਿਲੀ।",
        )}
      </p>
      {busy && <p role="status">…</p>}
      {error && (
        <p role="alert">
          {error}{" "}
          <button onClick={() => load()}>
            {t("Retry", "फिर प्रयास करें", "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ")}
          </button>
        </p>
      )}
      {data && (
        <>
          <p>
            {t("Last published", "प्रकाशित", "ਪ੍ਰਕਾਸ਼ਿਤ")} ·{" "}
            {date(data.publishedAt)}{" "}
            {data.overdue && data.publishedAt
              ? t(" · Review due", " · समीक्षा बाकी", " · ਸਮੀਖਿਆ ਬਾਕੀ")
              : ""}
          </p>
          {staff && (
            <div className="actions">
              <strong role="status">
                {data.phase} · {data.overdue ? "Review due" : "Within 7 days"}
              </strong>
              {["draft", "validate", "publish"].map((a, i) => (
                <button
                  key={a}
                  disabled={
                    busy ||
                    (i === 1 && data.phase !== "draft") ||
                    (i === 2 && data.phase !== "validated")
                  }
                  onClick={() => load(a)}
                >
                  {["Prepare draft", "Validate", "Publish"][i]}
                </button>
              ))}
              <a href={"/stock/?branch=" + branch}>Public list ↗</a>
            </div>
          )}
          <div className="actions">
            <input
              type="search"
              aria-label="Search medicines"
              placeholder={t(
                "Name, code or strength",
                "नाम या कोड",
                "ਨਾਮ ਜਾਂ ਕੋਡ",
              )}
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            <select
              aria-label="Availability"
              value={status}
              onChange={(e) => F(e.target.value)}
            >
              <option value="">{t("All statuses", "सभी", "ਸਾਰੇ")}</option>
              {Object.entries(state).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <button disabled={!body.length} onClick={() => window.print()}>
              {t("Print", "प्रिंट", "ਪ੍ਰਿੰਟ")}
            </button>
            {!!body.length && (
              <a
                download={branch + ".csv"}
                href={
                  "data:text/csv;charset=utf-8," +
                  encodeURIComponent(
                    "\ufeff" +
                      [head, ...body]
                        .map((row) =>
                          row
                            .map((s) => '"' + s.replaceAll('"', '""') + '"')
                            .join(","),
                        )
                        .join("\r\n"),
                  )
                }
              >
                CSV ↓
              </a>
            )}
          </div>
          {!body.length ? (
            <p>
              {list.length
                ? t("No matches", "कोई परिणाम नहीं", "ਕੋਈ ਨਤੀਜਾ ਨਹੀਂ")
                : t(
                    "No list published yet.",
                    "सूची अभी प्रकाशित नहीं हुई।",
                    "ਸੂਚੀ ਅਜੇ ਪ੍ਰਕਾਸ਼ਿਤ ਨਹੀਂ ਹੋਈ।",
                  )}
            </p>
          ) : (
            <table>
              <thead>
                <tr>
                  {head.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((r) => (
                  <tr key={r[0]}>
                    {r.map((c, i) => (
                      <td key={i} data-label={head[i]}>
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}
