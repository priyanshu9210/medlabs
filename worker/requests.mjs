const branches = new Set(["chandigarh-22", "karnal-7"]);
const symptomCases = new Set([
  "cough-example",
  "stomach-example",
  "skin-example",
]);
const kinds = new Set([
  "availability",
  "prescription-demo",
  "symptom-demo",
  "lab-demo",
]);
const roles = new Set(["unassigned", "demo-pharmacist", "demo-support"]);
const states = new Set(["submitted", "under-review", "closed"]);
const transitions = { submitted: "under-review", "under-review": "closed" };
const reference =
  /^M[LSB]-[A-F\d]{8}-[A-F\d]{4}-[A-F\d]{4}-[A-F\d]{4}-[A-F\d]{12}$/;
const cookieName = "__Host-medlabs-demo";
const sessionId = (request) =>
  request.headers
    .get("cookie")
    ?.match(/(?:^|;\s*)__Host-medlabs-demo=([a-f\d-]{36})(?:;|$)/)?.[1];
const cookie = (value, max) =>
  `${cookieName}=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${max}`;
const respond = (body, status = 200, headers = {}) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
const fail = (error, status) => respond({ error }, status);
const bad = () => fail("Invalid demo request.", 400);
const notFound = () => fail("Request not found in this branch.", 404);
const conflict = () =>
  fail(
    "This request changed or cannot move to that status. Refresh and try again.",
    409,
  );
const tableFor = (id) =>
  id.startsWith("MS-")
    ? "symptom_requests"
    : id.startsWith("MB-")
      ? "lab_requests"
      : "requests";
const base = (table) =>
  `SELECT owner_scope,id,branch,kind,scenario,${table === "requests" ? "fulfilment,outcome" : "NULL AS fulfilment,NULL AS outcome"},${table === "lab_requests" ? "slot" : "NULL AS slot"},status,created_at,updated_at FROM ${table}`;
const view = `SELECT b.id,b.branch,b.kind,b.scenario,b.fulfilment,b.outcome,b.slot,COALESCE(w.status,b.status) AS status,
  COALESCE(w.assignee,'unassigned') AS assignee,COALESCE(w.revision,'initial') AS revision,
  b.created_at,COALESCE(w.updated_at,b.updated_at) AS updated_at`;
const join =
  " AS b LEFT JOIN request_workflow w ON w.owner_scope=b.owner_scope AND w.branch=b.branch AND w.id=b.id";
const allowedKeys = (obj, keys) =>
  Object.keys(obj).length === keys.length &&
  keys.every((k) => Object.hasOwn(obj, k));
async function json(request) {
  if (
    !/^application\/json(?:;|$)/i.test(
      request.headers.get("content-type") || "",
    )
  )
    throw new Error("expected JSON");
  const length = Number(request.headers.get("content-length") || 0);
  if (length > 768 || !request.body) throw new Error("invalid body");
  const reader = request.body.getReader(),
    decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0,
    body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 768) {
        await reader.cancel();
        throw new Error("too long");
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
  } finally {
    reader.releaseLock();
  }
  const o = JSON.parse(body);
  if (!o || typeof o !== "object" || Array.isArray(o))
    throw new Error("expected object");
  return o;
}
export async function requestAPI(request, env) {
  const u = new URL(request.url),
    api = u.pathname;
  if (!api.startsWith("/api/")) return null;
  const isAccount = api === "/api/demo-account",
    isStaff = api === "/api/staff";
  const stock = api === "/api/stock" || api === "/api/publish";
  if (!stock && !isAccount && !isStaff && api !== "/api/requests")
    return fail("Not found.", 404);
  const owner = request.headers.get("oai-authenticated-user-id");
  if (!owner) return fail("Sign in to this private test site first.", 401);
  if (!env.DB) return fail("Request storage is unavailable.", 503);
  const method = request.method;
  if (
    !(
      isAccount
        ? ["GET", "POST", "DELETE"]
        : isStaff
          ? ["GET", "PATCH"]
          : ["GET", "POST"]
    ).includes(method)
  )
    return fail("Method not allowed.", 405);
  if (
    method !== "GET" &&
    (request.headers.get("sec-fetch-site") === "cross-site" ||
      u.origin !== request.headers.get("origin"))
  )
    return fail("Use the test site to submit requests.", 403);
  const db = env.DB;
  const active = async () => {
    const sid = sessionId(request);
    return (
      !!sid &&
      !!(await db
        .prepare(
          "SELECT 1 FROM demo_accounts WHERE owner_scope=? AND session_id=? AND expires_at>?",
        )
        .bind(owner, sid, Date.now())
        .first())
    );
  };
  const visible = async (id, branch) =>
    db
      .prepare(
        view +
          " FROM (" +
          base(tableFor(id)) +
          ")" +
          join +
          " WHERE b.owner_scope=? AND b.id=? AND b.branch=?",
      )
      .bind(owner, id, branch)
      .first();
  try {
    if (stock) return await bulletin(request, env, u, api === "/api/publish");
    if (isAccount) {
      if (method === "GET") return respond({ active: await active() });
      if (method === "POST") {
        if (
          !allowedKeys(await json(request).catch(() => ({ invalid: true })), [])
        )
          return bad();
        const sid = crypto.randomUUID(),
          seconds = 3600;
        await db
          .prepare(
            "INSERT INTO demo_accounts(owner_scope,session_id,expires_at) VALUES(?,?,?) ON CONFLICT(owner_scope) DO UPDATE SET session_id=excluded.session_id,expires_at=excluded.expires_at",
          )
          .bind(owner, sid, Date.now() + seconds * 1000)
          .run();
        return respond({ active: true }, 200, {
          "Set-Cookie": cookie(sid, seconds),
        });
      }
      const sid = sessionId(request);
      if (sid)
        await db
          .prepare(
            "DELETE FROM demo_accounts WHERE owner_scope=? AND session_id=?",
          )
          .bind(owner, sid)
          .run();
      return respond({ active: false }, 200, { "Set-Cookie": cookie("", 0) });
    }
    if (method === "GET") {
      const branch = u.searchParams.get("branch"),
        id = u.searchParams.get("id"),
        type = u.searchParams.get("type"),
        status = u.searchParams.get("status"),
        ref = u.searchParams.get("ref")?.trim().toUpperCase();
      if (isStaff) {
        if (
          !branches.has(branch) ||
          (type !== null && !kinds.has(type)) ||
          (status !== null && !states.has(status)) ||
          (ref && !/^[A-Z0-9-]{1,39}$/.test(ref))
        )
          return bad();
        if (!permitted(env, request, branch))
          return fail("Branch access required.", 403);
        if (id !== null) {
          if (!reference.test(id)) return bad();
          const record = await visible(id, branch);
          if (!record) return notFound();
          const { results } = await db
            .prepare(
              "SELECT field,old_value,new_value,created_at FROM request_events WHERE owner_scope=? AND branch=? AND id=? ORDER BY created_at DESC,rowid DESC LIMIT 100",
            )
            .bind(owner, branch, id)
            .all();
          return respond({ request: record, events: results });
        }
      }
      const where = isStaff
        ? " WHERE owner_scope=? AND branch=?"
        : " WHERE owner_scope=?";
      const bind = isStaff ? [owner, branch] : [owner],
        criteria = [],
        filter = [];
      if (isStaff && type) {
        criteria.push("b.kind=?");
        filter.push(type);
      }
      if (isStaff && status) {
        criteria.push("COALESCE(w.status,b.status)=?");
        filter.push(status);
      }
      if (isStaff && ref) {
        criteria.push("instr(b.id,?)>0");
        filter.push(ref);
      }
      const { results } = await db
        .prepare(
          view +
            " FROM (" +
            ["requests", "symptom_requests", "lab_requests"]
              .map((t) => base(t) + where)
              .join(" UNION ALL ") +
            ")" +
            join +
            (criteria.length ? " WHERE " + criteria.join(" AND ") : "") +
            " ORDER BY b.created_at DESC,b.id DESC LIMIT 100",
        )
        .bind(...bind, ...bind, ...bind, ...filter)
        .all();
      return respond({ requests: results });
    }
    const data = await json(request).catch(() => null);
    if (!data) return bad();
    if (method === "POST") {
      const { branch, kind, scenario, slot } = data,
        lab = kind === "lab-demo";
      const delivery = kind === "prescription-demo" && "fulfilment" in data;
      if (delivery && !["collect", "delivery"].includes(data.fulfilment))
        return bad();
      if (
        !branches.has(branch) ||
        !allowedKeys(
          data,
          delivery
            ? ["branch", "kind", "scenario", "fulfilment"]
            : lab
              ? ["branch", "kind", "scenario", "slot"]
              : ["branch", "kind", "scenario"],
        )
      )
        return bad();
      if (!(
        (kind === "availability" && ["refill", "general"].includes(scenario)) ||
        (kind === "prescription-demo" && scenario === "sample") ||
        (kind === "symptom-demo" && symptomCases.has(scenario)) ||
        (lab &&
          ["blood-count", "glucose"].includes(scenario) &&
          ["slot-a", "slot-b"].includes(slot))
      ))
        return bad();
      const gated = lab || kind === "prescription-demo";
      if (gated && !(await active()))
        return fail(
          "Start the demo account before submitting this request.",
          403,
        );
      const time = new Date().toISOString(),
        id =
          (lab ? "MB-" : kind === "symptom-demo" ? "MS-" : "ML-") +
          crypto.randomUUID().toUpperCase(),
        table = tableFor(id);
      const cols = delivery ? ",fulfilment" : lab ? ",slot" : "",
        extra = delivery || lab ? ",?" : "";
      const select = gated
        ? `SELECT ?,?,?,?,?,?,?${extra} WHERE EXISTS(SELECT 1 FROM demo_accounts WHERE owner_scope=? AND session_id=? AND expires_at>?)`
        : `VALUES(?,?,?,?,?,?,?${extra})`;
      const values = [
        id,
        owner,
        branch,
        kind,
        scenario,
        time,
        time,
        ...(delivery ? [data.fulfilment] : lab ? [slot] : []),
        ...(gated ? [owner, sessionId(request), Date.now()] : []),
      ];
      const record = await db
        .prepare(
          `INSERT INTO ${table}(id,owner_scope,branch,kind,scenario,created_at,updated_at${cols}) ${select} RETURNING id,branch,kind,scenario,${lab ? "slot" : "NULL AS slot"},status,created_at,updated_at`,
        )
        .bind(...values)
        .first();
      return record
        ? respond({ request: record }, 201)
        : fail("Start the demo account before submitting this request.", 403);
    }
    const { branch, id, field, value, revision } = data;
    if (
      !allowedKeys(data, ["branch", "id", "field", "value", "revision"]) ||
      !branches.has(branch) ||
      typeof id !== "string" ||
      !reference.test(id) ||
      !(
        revision === "initial" ||
        (typeof revision === "string" && /^[a-f\d-]{36}$/.test(revision))
      ) ||
      !(
        (field === "outcome" &&
          ["available", "partial", "unavailable", "clarify"].includes(value)) ||
        (field === "status" && states.has(value)) ||
        (field === "assignee" && roles.has(value))
      )
    )
      return bad();
    if (!permitted(env, request, branch))
      return fail("Branch access required.", 403);
    const row = await visible(id, branch);
    if (!row) return notFound();
    if (
      row.revision !== revision ||
      (field === "status" && transitions[row.status] !== value) ||
      (field === "assignee" && row.status === "closed")
    )
      return conflict();
    if (field === "outcome") {
      if (row.kind !== "prescription-demo" || row.status !== "under-review")
        return conflict();
      const result = await db
        .prepare(
          "UPDATE requests SET outcome=? WHERE owner_scope=? AND id=? AND branch=? AND outcome IS ? AND ?=COALESCE((SELECT revision FROM request_workflow WHERE owner_scope=? AND id=? AND branch=?),'initial')",
        )
        .bind(
          value,
          owner,
          id,
          branch,
          row.outcome,
          revision,
          owner,
          id,
          branch,
        )
        .run();
      return result.meta.changes
        ? respond({ request: await visible(id, branch) })
        : conflict();
    }
    if (
      row.kind === "prescription-demo" &&
      field === "status" &&
      value === "closed" &&
      !row.outcome
    )
      return conflict();
    if (row[field] === value) return respond({ request: row });
    const next = crypto.randomUUID(),
      when = new Date().toISOString();
    // Only the winning revision gets an audit event. D1 batches commit atomically.
    const [write] = await db.batch([
      db
        .prepare(
          `INSERT INTO request_workflow(owner_scope,branch,id,status,assignee,revision,updated_at)
     SELECT ?,?,?,?,?,?,? WHERE ?='initial' OR EXISTS(SELECT 1 FROM request_workflow WHERE owner_scope=? AND branch=? AND id=?)
     ON CONFLICT(owner_scope,branch,id) DO UPDATE SET status=excluded.status,assignee=excluded.assignee,revision=excluded.revision,updated_at=excluded.updated_at
     WHERE request_workflow.revision=?`,
        )
        .bind(
          owner,
          branch,
          id,
          field === "status" ? value : row.status,
          field === "assignee" ? value : row.assignee,
          next,
          when,
          revision,
          owner,
          branch,
          id,
          revision,
        ),
      db
        .prepare(
          "INSERT INTO request_events(revision,owner_scope,branch,id,field,old_value,new_value,created_at) SELECT revision,owner_scope,branch,id,?,?,?,? FROM request_workflow WHERE owner_scope=? AND branch=? AND id=? AND revision=?",
        )
        .bind(field, row[field], value, when, owner, branch, id, next),
    ]);
    return write.meta.changes === 1
      ? respond({ request: await visible(id, branch) })
      : conflict();
  } catch {
    return fail("Could not complete the test request. Try again.", 503);
  }
}

const permitted = (env, request, branch) =>
  branches.has(branch) &&
  !!env.staffKeys?.[branch] &&
  request.headers.get("x-branch-key") === env.staffKeys[branch];
async function bulletin(request, env, u, staff) {
  const branch = u.searchParams.get("branch"),
    db = env.DB;
  if (!branches.has(branch)) return bad();
  if (staff && !permitted(env, request, branch))
    return fail("Branch access required.", 403);
  const current = await db
    .prepare("SELECT * FROM bulletins WHERE branch=?")
    .bind(branch)
    .first();
  const publishedAt = current?.published_at || null;
  const overdue =
    !publishedAt || Date.now() - Date.parse(publishedAt) >= 7 * 86400000;
  const projection = (rows) =>
    rows.map(({ ptr, ...row }) =>
      env.hospitalDisclosure?.[branch] === true ? { ...row, ptr } : row,
    );
  if (request.method === "GET") {
    const rows = projection(JSON.parse(current?.published || "[]"));
    return respond(
      staff
        ? {
            rows,
            publishedAt,
            overdue,
            phase: current?.phase || "new",
            revision: current?.revision || "initial",
            draft: JSON.parse(current?.draft || "[]"),
          }
        : { rows, publishedAt, overdue },
    );
  }
  if (!staff || request.method !== "POST")
    return fail("Method not allowed.", 405);
  const data = await json(request).catch(() => null);
  if (!data || !allowedKeys(data, ["action", "revision"])) return bad();
  const { action, revision } = data;
  if (
    revision !== (current?.revision || "initial") ||
    !(
      action === "draft" ||
      (action === "validate" && current?.phase === "draft") ||
      (action === "publish" && current?.phase === "validated")
    )
  )
    return conflict();
  const { results } = await db
    .prepare(
      `SELECT m.sku,m.name,m.pack,m.ptr,m.ptc,m.list_price,m.currency,
 CASE WHEN sum(CASE WHEN b.expiry>=date('now','+330 minutes') THEN b.units ELSE 0 END)>0 THEN 'available' ELSE 'unavailable' END AS status FROM medicines m LEFT JOIN batches b ON b.branch=m.branch AND b.sku=m.sku WHERE m.branch=? GROUP BY m.sku ORDER BY m.name,m.sku`,
    )
    .bind(branch)
    .all();
  const draft = JSON.stringify(results);
  if (
    action !== "draft" &&
    (!results.length ||
      draft !== current.draft ||
      results.some(
        (r) =>
          !r.name.trim() ||
          !r.pack.trim() ||
          (r.ptc != null && r.list_price != null && r.ptc > r.list_price),
      ))
  )
    return fail("Inventory changed or invalid. Prepare a fresh draft.", 409);
  const next = crypto.randomUUID(),
    phase = { draft: "draft", validate: "validated", publish: "published" }[
      action
    ],
    publish = action === "publish";
  const result = await db
    .prepare(
      `INSERT INTO bulletins VALUES(?,?,?,?,?,?) ON CONFLICT(branch) DO UPDATE SET phase=excluded.phase,draft=excluded.draft,published=excluded.published,published_at=excluded.published_at,revision=excluded.revision WHERE bulletins.revision=?`,
    )
    .bind(
      branch,
      phase,
      draft,
      publish ? draft : current?.published || null,
      publish ? new Date().toISOString() : publishedAt,
      next,
      revision,
    )
    .run();
  return result.meta.changes ? respond({ phase }) : conflict();
}
