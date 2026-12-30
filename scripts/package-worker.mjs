import fs from "node:fs/promises";
import path from "node:path";
const types = {
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
};
const assets = Object.create(null);
async function walk(dir = "out") {
  for (const ent of await fs.readdir(dir, { withFileTypes: true })) {
    const f = path.join(dir, ent.name);
    if (ent.isDirectory()) await walk(f);
    else {
      const mime = types[path.extname(f)];
      if (!mime) continue;
      const bytes = await fs.readFile(f);
      assets["/" + path.relative("out", f).split(path.sep).join("/")] = [
        mime,
        bytes.toString("base64"),
      ];
    }
  }
}
await walk();
if (
  !assets["/index.html"] ||
  !Object.keys(assets).some((k) => k.startsWith("/_next/static/"))
)
  throw new Error("Missing Next export");
await fs.mkdir("dist/server", { recursive: true });
const code = await fs.readFile("worker/requests.mjs", "utf8");
const fx = `export default {async fetch(request,env){
 const api=await requestAPI(request,env); if(api)return api;
 if(!["GET","HEAD"].includes(request.method)) return new Response("Method not allowed",{status:405});
 const p=new URL(request.url).pathname.replace(/%5B/gi,"[").replace(/%5D/gi,"]"), joined=(p.endsWith("/")?p:p+"/")+"index.html", key=Object.hasOwn(assets,p)?p:Object.hasOwn(assets,joined)?joined:p;
 const has=Object.hasOwn(assets,key), actual=has?key:"/404.html";
 const item=assets[actual]; if(!item)return new Response("Not found",{status:404});
 const body=request.method==="HEAD"?null:Uint8Array.from(atob(item[1]),c=>c.charCodeAt(0));
 return new Response(body,{status:has?200:404,headers:{"Content-Type":item[0],"Cache-Control":"private, "+(has&&key.startsWith("/_next/static/")?"max-age=86400":"no-cache"),"X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"same-origin"}});
}};\n`;
const source = code + "\nconst assets=" + JSON.stringify(assets) + ";\n" + fx;
await fs.writeFile("dist/server/index.js", source);
console.log(
  "Packaged",
  Object.keys(assets).length,
  "static assets with the request Worker.",
);
