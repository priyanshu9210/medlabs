import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { applyMigrations, d1Adapter } from "./local-d1.mjs";
import { requestAPI } from "../worker/requests.mjs";
const origin = "https://demo.test",
  db = new DatabaseSync(":memory:");
await applyMigrations(db, ["0000_synthetic_requests", "0001_symptom_requests"]);
const oldId = "ML-1B84D170-81C8-4293-BC69-744A2C062C21";
db.prepare("INSERT INTO requests VALUES(?,?,?,?,?,?,?,?)").run(
  oldId,
  "a",
  "karnal-7",
  "prescription-demo",
  "sample",
  "under-review",
  "2026-12-01",
  "2026-12-01",
);
await applyMigrations(db, ["0002_demo_workflow", "0003_disclosure"]);
const env = {
  ...d1Adapter(db),
  staffKeys: { "karnal-7": "test", "chandigarh-22": "test" },
};
async function call(
  method,
  owner,
  body,
  { sentOrigin = origin, url = "/api/requests", cookie, site } = {},
) {
  const headers = new Headers({ "x-branch-key": "test" });
  if (owner) headers.set("oai-authenticated-user-id", owner);
  if (method !== "GET") headers.set("Origin", sentOrigin);
  if (cookie) headers.set("Cookie", cookie);
  if (site) headers.set("Sec-Fetch-Site", site);
  if (body !== undefined) headers.set("Content-Type", "application/json");
  const result = await requestAPI(
    new Request(origin + url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    env,
  );
  return {
    status: result.status,
    data: await result.json(),
    cookie: result.headers.get("set-cookie"),
  };
}
const availability = {
  kind: "availability",
  branch: "karnal-7",
  scenario: "general",
};
const symptom = {
  kind: "symptom-demo",
  branch: "chandigarh-22",
  scenario: "cough-example",
};
const rx = {
  kind: "prescription-demo",
  branch: "chandigarh-22",
  scenario: "sample",
};
const lab = {
  kind: "lab-demo",
  branch: "karnal-7",
  scenario: "blood-count",
  slot: "slot-b",
};
const account = "/api/demo-account",
  staff = "/api/staff",
  karnal = "karnal-7",
  chandigarh = "chandigarh-22";
const guest = await call("GET", "a", undefined, { url: account });
assert.equal(guest.data.active, false);
for (const url of ["/api/requests", staff + "?branch=" + karnal, account]) {
  assert.equal((await call("GET", null, undefined, { url })).status, 401);
}
assert.equal(
  (
    await call("POST", "a", availability, {
      sentOrigin: "https://elsewhere.test",
    })
  ).status,
  403,
);
assert.equal(
  (await call("POST", "a", {}, { url: account, site: "cross-site" })).status,
  403,
);
for (const data of [
  { ...availability, email: "invalid" },
  { ...availability, branch: "bad" },
  { ...symptom, text: "unexpected" },
  { ...symptom, scenario: "user text" },
  { ...availability, scenario: "x".repeat(1000) },
])
  assert.equal((await call("POST", "a", data)).status, 400);
for (const data of [rx, lab])
  assert.equal((await call("POST", "a", data)).status, 403);
const avail = await call("POST", "a", availability),
  sym = await call("POST", "a", symptom);
assert.equal(avail.status, 201);
assert.equal(sym.status, 201);
assert(sym.data.request.id.startsWith("MS-"));
assert.equal(avail.data.request.owner_scope, undefined);
assert.equal(
  (await call("POST", "a", { password: "invalid" }, { url: account })).status,
  400,
);
const signIn = await call("POST", "a", {}, { url: account });
assert.equal(signIn.status, 200);
assert.match(
  signIn.cookie,
  /^__Host-medlabs-demo=.*; Path=\/; Secure; HttpOnly; SameSite=Strict; Max-Age=3600$/,
);
const cookie = signIn.cookie.split(";")[0];
assert.equal(
  (await call("GET", "a", undefined, { url: account, cookie })).data.active,
  true,
);
assert.equal(
  (await call("GET", "b", undefined, { url: account, cookie })).data.active,
  false,
);
assert.equal((await call("POST", "b", lab, { cookie })).status, 403);
assert.equal(
  (await call("POST", "a", { ...lab, slot: "invalid" }, { cookie })).status,
  400,
);
assert.equal(
  (await call("POST", "a", { ...lab, scenario: "other" }, { cookie })).status,
  400,
);
assert.equal(
  (await call("POST", "a", { ...rx, file: "invalid" }, { cookie })).status,
  400,
);
const prescription = await call("POST", "a", rx, { cookie }),
  labRequest = await call("POST", "a", lab, { cookie });
assert.equal(prescription.status, 201);
assert.equal(labRequest.status, 201);
assert.equal(labRequest.data.request.slot, "slot-b");
const id = labRequest.data.request.id;
assert.equal((await call("GET", "a")).data.requests.length, 5);
assert.deepEqual((await call("GET", "b")).data.requests, []);
const found = await call("GET", "a", undefined, {
  url: `${staff}?branch=${karnal}&type=lab-demo&status=submitted&ref=${id.slice(3, 11)}`,
});
assert.deepEqual(
  found.data.requests.map((r) => r.id),
  [id],
);
assert.equal((await call("GET", "a", undefined, { url: staff })).status, 400);
assert.deepEqual(
  (await call("GET", "b", undefined, { url: staff + "?branch=" + karnal })).data
    .requests,
  [],
);
assert.equal(
  (
    await call("GET", "a", undefined, {
      url: staff + "?branch=" + chandigarh + "&id=" + id,
    })
  ).status,
  404,
);
const patch = (owner, body) => call("PATCH", owner, body, { url: staff });
const first = {
  id,
  branch: karnal,
  field: "assignee",
  value: "demo-pharmacist",
  revision: "initial",
};
assert.equal((await patch("b", first)).status, 404);
assert.equal((await patch("a", { ...first, branch: chandigarh })).status, 404);
assert.equal((await patch("a", { ...first, value: "admin" })).status, 400);
assert.equal(
  (await patch("a", { ...first, field: "status", value: "closed" })).status,
  409,
);
const competitors = await Promise.all([
  patch("a", first),
  patch("a", { ...first, value: "demo-support" }),
]);
assert.deepEqual(competitors.map((r) => r.status).sort(), [200, 409]);
const assigned = competitors.find((r) => r.status === 200).data.request;
const review = await patch("a", {
  ...first,
  field: "status",
  value: "under-review",
  revision: assigned.revision,
});
assert.equal(review.status, 200);
const close = await patch("a", {
  ...first,
  field: "status",
  value: "closed",
  revision: review.data.request.revision,
});
assert.equal(close.status, 200);
assert.equal(
  (await patch("a", { ...first, revision: close.data.request.revision }))
    .status,
  409,
);
const history = await call("GET", "a", undefined, {
  url: staff + "?branch=" + karnal + "&id=" + id,
});
assert.deepEqual(
  history.data.events.map((e) => e.new_value),
  ["closed", "under-review", assigned.assignee],
);
assert.equal(
  (
    await call("GET", "b", undefined, {
      url: staff + "?branch=" + karnal + "&id=" + id,
    })
  ).status,
  404,
);
assert.equal(
  (await patch("a", { ...first, id: oldId, field: "status", value: "closed" }))
    .status,
  409,
);
assert.equal(
  (
    await patch("a", {
      ...first,
      id: oldId,
      field: "outcome",
      value: "partial",
    })
  ).status,
  200,
);
assert.equal(
  (await patch("a", { ...first, id: oldId, field: "status", value: "closed" }))
    .status,
  200,
);
assert.equal(
  (await call("GET", "a")).data.requests.find((r) => r.id === oldId).status,
  "closed",
);
await call("DELETE", "a", undefined, { url: account, cookie });
assert.equal((await call("POST", "a", rx, { cookie })).status, 403);
const newer = (await call("POST", "a", {}, { url: account })).cookie.split(
  ";",
)[0];
db.prepare("UPDATE demo_accounts SET expires_at=0 WHERE owner_scope='a'").run();
assert.equal((await call("POST", "a", lab, { cookie: newer })).status, 403);
console.log(
  "PASS: old data, four sample flows, account and slot gates, isolation, filters, atomic state and audit, sign-out and expiry.",
);
const read = async (b = karnal, internal = true) =>
  call("GET", "a", undefined, {
    url: "/api/" + (internal ? "publish" : "stock") + "?branch=" + b,
  });
const action = async (action, revision) =>
  call(
    "POST",
    "a",
    { action, revision: revision || (await read()).data.revision },
    { url: "/api/publish?branch=" + karnal },
  );
env.staffKeys[chandigarh] = "alternate";
assert.equal((await read(chandigarh)).status, 403);
assert.equal(
  (await call("GET", "a", undefined, { url: staff + "?branch=" + chandigarh }))
    .status,
  403,
);
assert.equal((await read()).data.overdue, true);
assert.equal((await action("publish")).status, 409);
db.exec(
  await (
    await import("node:fs/promises")
  ).readFile("scripts/fixtures.sql", "utf8"),
);
assert.equal((await action("draft")).status, 200);
assert.equal((await action("validate", "initial")).status, 409);
assert.equal((await action("validate")).status, 200);
db.exec("UPDATE batches SET units=0 WHERE branch='karnal-7' AND sku='O01'");
assert.equal((await action("publish")).status, 409);
for (const step of ["draft", "validate", "publish"])
  assert.equal((await action(step)).status, 200);
const disclosure = (await read(karnal, false)).data;
assert.ok(disclosure.publishedAt && !disclosure.overdue);
assert.ok(
  disclosure.rows.every(
    (r) =>
      !("ptr" in r) &&
      !("units" in r) &&
      r.status === "unavailable" &&
      r.ptc === null,
  ),
);
assert.deepEqual((await read(chandigarh, false)).data.rows, []);
env.hospitalDisclosure = { [karnal]: true };
assert.ok("ptr" in (await read(karnal, false)).data.rows[0]);
await action("draft");
assert.equal((await read()).data.publishedAt, disclosure.publishedAt);
db.exec("UPDATE bulletins SET published_at='2001-01-01T00:00:00.000Z'");
assert.equal((await read()).data.overdue, true);
console.log(
  "PASS: branch permissions, validation, expiry of publication, disclosure projection, stale data and price suppression.",
);
