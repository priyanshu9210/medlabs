import QR from "qrcode";
import jsQR from "jsqr";
import sharp from "sharp";
import { chromium } from "playwright-core";
import { brand, locations } from "../app/config.js";
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const root = process.env.PRINT_ORIGIN || "http://127.0.0.1:3020";
if (
  root !== "http://127.0.0.1:3020" &&
  (!root.startsWith("https://") || new URL(root).origin !== root)
)
  throw Error("Use a verified HTTPS origin");
mkdirSync("print", { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--no-sandbox"],
});
const p = await b.newPage();
for (const [id, label] of Object.entries(locations))
  for (const size of ["A4", "A5"]) {
    const url = root + "/pharmacies/" + id + "/",
      svg = await QR.toString(url, {
        type: "svg",
        errorCorrectionLevel: "Q",
        margin: 4,
        color: { dark: "#0a2146" },
      });
    const file = "print/" + id + "-" + size;
    const width = size === "A4" ? 210 : 148;
    await p.setContent(
      `<style>@page{size:${size};margin:0}@font-face{font-family:m;src:url(data:font/woff2;base64,${readFileSync("public/fonts/manrope.woff2").toString("base64")})}body{margin:0;text-align:center;font:600 ${width * 0.032}mm m;color:#102444}header{background:#073fc3;color:white;font-size:1.85em;padding:.65em;letter-spacing:-.05em;font-weight:800}header svg{width:1.35em;vertical-align:-.13em;margin-right:.22em}h1{font-size:1.65em;line-height:1.12;letter-spacing:-.05em;margin:.7em 0 .3em}main svg{width:64%;margin:.65em auto;display:block}footer{background:#ffdf66;margin:2em auto 0;padding:1em;font-size:.64em}b{font-size:.66em}</style><header>${readFileSync("app/icon.svg", "utf8").replace("#073fc3", "white")}${brand}</header><p>${label} · Open 24 hours</p><h1>Scan for branch details<br>and medicine prices</h1><main>${svg}</main><b>${url}</b><footer>${root.startsWith("http:") ? "Private pitch · Local test URL · Works only on the host computer" : "Open the camera on your phone and point it at the code"}</footer>`,
    );
    await p.evaluate(() => document.fonts.ready);
    await p.pdf({
      path: file + ".pdf",
      preferCSSPageSize: true,
      printBackground: true,
    });
    const bytes = execFileSync(
      "pdftoppm",
      ["-png", "-singlefile", "-r", "112", file + ".pdf"],
      { maxBuffer: 8e6 },
    );
    const { data, info } = await sharp(bytes)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    assert.equal(
      jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data,
      url,
    );
    console.log(size, url, "decoded");
  }
await b.close();
