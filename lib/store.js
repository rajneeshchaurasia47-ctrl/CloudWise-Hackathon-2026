import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile, readdir } from "node:fs/promises";
import { join } from "node:path";
const localDir=process.env.CLOUDWISE_LOCAL_DIR||join(process.cwd(),".local");
let sql;
async function database(){
  if(!process.env.DATABASE_URL) throw Object.assign(new Error("Cloud database is not configured. Set DATABASE_URL."),{status:503});
  if(!sql){const {neon}=await import("@neondatabase/serverless");sql=neon(process.env.DATABASE_URL);}
  await sql`CREATE TABLE IF NOT EXISTS cloudwise_scenarios(id UUID PRIMARY KEY, name VARCHAR(80) NOT NULL, workload JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
  return sql;
}
const local=()=>process.env.CLOUDWISE_LOCAL==="1"&&!process.env.VERCEL;
const valid=id=>typeof id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export async function save(workload){
 const id=randomUUID(), item={id,name:workload.name,workload,created_at:new Date().toISOString()};
 if(local()){await mkdir(localDir,{recursive:true});await writeFile(join(localDir,id+".json"),JSON.stringify(item));return item;}
 const db=await database();
 await db`INSERT INTO cloudwise_scenarios(id,name,workload) VALUES (${id},${workload.name},${JSON.stringify(workload)}::jsonb)`;
 return item;
}
export async function get(id){
 if(!valid(id)) return null;
 if(local()){try{return JSON.parse(await readFile(join(localDir,id+".json"),"utf8"))}catch(e){if(e.code==="ENOENT")return null;throw e;}}
 const db=await database(), rows=await db`SELECT id,name,workload,created_at FROM cloudwise_scenarios WHERE id=${id}::uuid`;
 return rows[0]||null;
}
export async function list(){
 if(local()){await mkdir(localDir,{recursive:true});return (await Promise.all((await readdir(localDir)).filter(x=>x.endsWith(".json")).map(async x=>JSON.parse(await readFile(join(localDir,x),"utf8"))))).sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,100).map(({id,name,created_at})=>({id,name,created_at}));}
 const db=await database();
 return db`SELECT id,name,created_at FROM cloudwise_scenarios ORDER BY created_at DESC LIMIT 100`;
}
