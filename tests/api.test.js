import test from "node:test";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
test("local HTTP endpoints and scenario persistence",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"cloudwise-test-"));
 const env={...process.env,PORT:"0",CLOUDWISE_LOCAL:"1",CLOUDWISE_LOCAL_DIR:dir};delete env.DATABASE_URL;delete env.VERCEL;
 const server=spawn(process.execPath,["server.js"],{env,stdio:["ignore","pipe","pipe"]});
 try{
  const port=await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error("Server startup timeout")),5000);
   let text="";server.stdout.on("data",chunk=>{text+=chunk;const m=text.match(/localhost:(\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});
   server.once("error",e=>{clearTimeout(timer);reject(e)});
   server.once("exit",()=>{clearTimeout(timer);reject(Error("Server stopped"))});
  });
  const base="http://127.0.0.1:"+port;
  const get=async path=>fetch(base+path);
  const post=(path,data)=>fetch(base+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const h=await (await get("/health")).json();assert.equal(h.roll_no,"2500321540145");assert.equal(h.problem,2);
  assert.equal((await (await get("/api/config")).json()).templates.erp.length,24);
  const w={name:"API test",users:10,traffic:Array(24).fill(70),storageGb:10,dataOutGb:10,osControl:true,campusData:true};
  const e=await (await post("/api/estimate",w)).json();assert.equal(e.costs[0].total,2950);assert.equal(e.recommendation.service,"IaaS");
  const response=await post("/api/scenarios",w);assert.equal(response.status,201);const saved=await response.json();
  const loaded=await(await get("/api/scenarios?id="+saved.id)).json();assert.equal(loaded.estimate.workload.name,"API test");
  assert.equal((await(await get("/api/scenarios")).json()).scenarios.length,1);
  assert.equal((await get(saved.url)).status,200);
  assert.equal((await get("/api/scenarios?id=invalid")).status,404);
  assert.equal((await post("/api/estimate",{...w,traffic:[]})).status,400);
  assert.equal((await get("/api/estimate")).status,405);
 }finally{server.kill();await rm(dir,{recursive:true,force:true});}
});
