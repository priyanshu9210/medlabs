import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("proofs", { recursive: true });
const key = process.env.BRANCH_KEY;
assert(key, "Set BRANCH_KEY to the current local Karnal branch key");
const b = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--no-sandbox"],
});
const p = await b.newPage(),
  errors = [];
p.setDefaultTimeout(4500);
p.on("pageerror", (e) => errors.push(e.message));
p.on("request", (r) => {
  if (!r.url().startsWith("http://127.0.0.1:3020/")) errors.push(r.url());
});
const visit = async (path) => {
  await p.goto("http://127.0.0.1:3020/" + path, { waitUntil: "networkidle" });
  assert(
    !/pharmeazy|pharmeasy|demo (account|medicine|delivery)|start with a question|office hours|fictional pharmacy|track an existing request|monthly refill/i.test(
      await p.locator("body").innerText(),
    ),
    path,
  );
};
const click = (name) =>
  p.getByRole("button", { name, exact: true }).first().click();
const seen = (s) => p.getByText(s, { exact: false }).first().waitFor();
await visit("prescription/?branch=karnal-7");
await click("Open private session");
await p.locator("[type=checkbox]").check();
await p.selectOption("[name=fulfilment]", "delivery");
await click("Save for review");
await seen("Saved for review");
await visit("staff/");
await p.selectOption("[name=branch]", "karnal-7");
await p.fill("[name=key]", key);
await click("Unlock");
await click("Start review");
await p.getByLabel("Verification outcome").selectOption("partial");
await seen("delivery · partial");
await click("Close request");
await seen("Status updated");
await click("Prepare draft");
await click("Validate");
await click("Publish");
await seen("published · Within");
await p.screenshot({ path: "proofs/staff-published.png", fullPage: true });
await visit("account/");
await seen("Partly available");
await visit("stock/");
await seen("Paracetamol");
await p.fill("[type=search]", "500");
assert.equal(await p.locator("tbody tr").count(), 1);
await p.fill("[type=search]", "");
await p.getByLabel("Availability", { exact: true }).selectOption("unavailable");
assert.equal(await p.locator("tbody tr").count(), 2);
await p.setViewportSize({ width: 390, height: 844 });
await p.getByLabel("Availability", { exact: true }).selectOption("");
await p.screenshot({ path: "proofs/stock-mobile.png", fullPage: true });
for (const route of [
  "",
  "about/",
  "medicines/",
  "services/",
  "pharmacies/",
  "pharmacies/chandigarh-22/",
  "pharmacies/karnal-7/",
  "account/",
  "stock/",
  "prescription/",
  "policies/",
  "contact/",
]) {
  await visit(route);
  console.log(route, await p.title(), errors.slice(-1));
  for (const lang of ["en", "hi", "pa"]) {
    await p.locator(".mobile select[aria-label=Language]").selectOption(lang);
    await p.waitForFunction((l) => document.documentElement.lang === l, lang);
    await p.evaluate(() => document.fonts.ready);
    if (await p.evaluate(() => document.body.scrollWidth > innerWidth))
      errors.push(route + lang);
  }
}
console.log("Errors", errors);
await b.close();
assert.deepEqual(errors, []);
console.log("PASS browser journeys");
