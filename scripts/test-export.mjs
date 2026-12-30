import assert from "node:assert/strict";
import worker from "../dist/server/index.js";
const origin = "https://demo.test",
  seen = new Set();
const get = (p) => worker.fetch(new Request(new URL(p, origin)), {});
for (const [route, heading] of [
  ["/", "Your local pharmacy"],
  ["/home/", "More than medicines"],
  ["/about/", "Two counters"],
  ["/staff/", "Staff access"],
  ["/pharmacies/karnal-7/", "Pharmacy disclosures"],
  ["/pharmacies/chandigarh-22/", "Pharmacy disclosures"],
]) {
  const result = await get(route);
  assert.equal(result.status, 200, route);
  const html = await result.text();
  assert(html.includes(heading), route);
  assert.match(html, /Priyanshu\. All rights reserved\./);
  for (const match of html.matchAll(/(?:src|href)="(\/(?!\/)[^"]+)"/g)) {
    const href = match[1].replace(/&amp;/g, "&");
    if (seen.has(href)) continue;
    seen.add(href);
    const response = await get(href);
    assert.equal(response.status, 200, href);
    const hash = new URL(href, origin).hash;
    if (hash)
      assert((await response.text()).includes(`id="${hash.slice(1)}"`), href);
  }
}
assert.equal((await get("/api/staff?branch=karnal-7")).status, 401);
assert.equal((await get("/missing")).status, 404);
console.log(
  `PASS: packaged routes, footer, anchor targets and ${seen.size} linked routes/assets.`,
);
