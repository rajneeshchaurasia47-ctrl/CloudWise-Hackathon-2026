import http from "node:http";
import {readFile} from "node:fs/promises";
import path from "node:path";
import {execFileSync} from "node:child_process";
import estimate from "./api/estimate.js";
import health from "./api/health.js";
import config from "./api/config.js";
import scenarios from "./api/scenarios.js";
process.env.CLOUDWISE_LOCAL ||= "1";
try{process.env.LOCAL_COMMIT=execFileSync("git",["rev-parse","HEAD"],{stdio:["ignore","pipe","ignore"]}).toString().trim()}catch{}
const handlers={"/api/config":config,"/api/estimate":estimate,"/api/health":health,"/health":health,"/api/scenarios":scenarios};
const files={"/":"index.html","/index.html":"index.html","/app.js":"app.js","/style.css":"style.css"};
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8"};
const server=http.createServer(async(req,res)=>{
 let url;try{url=new URL(req.url,"http://localhost");}catch{res.writeHead(400);return res.end();}
 const handler=handlers[url.pathname];if(handler)return await handler(req,res);
 const f=files[url.pathname]||(url.pathname.startsWith("/scenario/")?"index.html":null);
 if(!f){res.writeHead(404);return res.end("Not found");}
 try{const data=await readFile(path.join("public",f));res.writeHead(200,{"Content-Type":mime[path.extname(f)]});res.end(data);}catch{res.writeHead(500);res.end("File error");}
});
server.listen(Number(process.env.PORT||3000),()=>console.log("CloudWise running: http://localhost:"+server.address().port));
