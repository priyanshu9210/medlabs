// Local/managed preview only. Never ship this synthetic identity adapter in the Worker.
import { createServer } from "node:http";
import { Readable } from "node:stream";
import worker from "../dist/server/index.js";
import { localDatabase } from "./local-d1.mjs";
const env = await localDatabase(),
  port = Number(process.env.PORT || 3020);
env.staffKeys = Object.fromEntries(
  ["chandigarh-22", "karnal-7"].map((b) => [b, crypto.randomUUID()]),
);
console.log("Private branch access for this run", env.staffKeys);
// Exercise the real publication transitions once per disposable local database.
if (process.env.EMPTY_STOCK !== "1")
  for (const [branch, key] of Object.entries(env.staffKeys)) {
    const origin = "http://127.0.0.1:" + port;
    const url = origin + "/api/publish?branch=" + branch;
    const headers = {
      origin,
      "x-branch-key": key,
      "oai-authenticated-user-id": "fixture-publisher",
      "content-type": "application/json",
    };
    for (const action of ["draft", "validate", "publish"]) {
      const { revision } = await (
        await worker.fetch(new Request(url, { headers }), env)
      ).json();
      const response = await worker.fetch(
        new Request(url, {
          headers,
          method: "POST",
          body: JSON.stringify({ action, revision }),
        }),
        env,
      );
      if (!response.ok) throw Error("Unable to prepare local disclosure");
    }
  }
createServer(async (req, res) => {
  try {
    const headers = new Headers(req.headers);
    const visitor = headers
      .get("cookie")
      ?.match(/(?:^|;\s*)visitor=([a-f0-9-]{36})(?:;|$)/)?.[1];
    const uid = visitor || crypto.randomUUID();
    headers.set("oai-authenticated-user-id", uid);

    const base = `http://127.0.0.1:${port}`;
    if (headers.get("host") !== new URL(base).host) {
      res.writeHead(403);
      res.end("Use " + base);
      return;
    }
    const method = req.method;
    const response = await worker.fetch(
      new Request(new URL(req.url, base), {
        method,
        headers,
        ...(method !== "GET" && method !== "HEAD"
          ? { body: Readable.toWeb(req), duplex: "half" }
          : {}),
      }),
      env,
    );
    const out = Object.fromEntries(response.headers);
    if (!visitor)
      out["set-cookie"] = [
        ...(out["set-cookie"] ? [out["set-cookie"]] : []),
        `visitor=${uid}; Path=/; HttpOnly; SameSite=Strict`,
      ];
    res.writeHead(response.status, out);
    if (response.body) Readable.fromWeb(response.body).pipe(res);
    else res.end();
  } catch {
    res.writeHead(500);
    res.end("Local test preview unavailable.");
  }
}).listen(port, "127.0.0.1", () =>
  console.log(`Private preview at http://127.0.0.1:${port}`),
);
