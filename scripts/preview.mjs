// Local/managed preview only. Never ship this synthetic identity adapter in the Worker.
import {createServer} from "node:http";
import {Readable} from "node:stream";
import worker from "../dist/server/index.js";
import {localDatabase} from "./local-d1.mjs";
const env=await localDatabase(),port=Number(process.env.PORT||3000);
createServer(async(req,res)=>{
 try{
  const headers=new Headers(req.headers);headers.set("oai-authenticated-user-id","local-synthetic-reviewer");
  // Preserve the preview gateway's browser origin on same-origin form requests.
  const requestOrigin=headers.get("origin");
  const base=requestOrigin&&headers.get("sec-fetch-site")==="same-origin"?requestOrigin:`http://localhost:${port}`;
  const method=req.method;
  const response=await worker.fetch(new Request(new URL(req.url,base),{method,headers,...(method!=="GET"&&method!=="HEAD"?{body:Readable.toWeb(req),duplex:"half"}:{})}),env);
  res.writeHead(response.status,Object.fromEntries(response.headers));
  if(response.body)Readable.fromWeb(response.body).pipe(res);else res.end();
 }catch{res.writeHead(500);res.end("Local test preview unavailable.")}
}).listen(port,"127.0.0.1",()=>console.log(`Synthetic preview listening on ${port}`));
