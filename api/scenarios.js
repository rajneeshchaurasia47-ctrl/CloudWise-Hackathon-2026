import {validate,estimate} from "../lib/engine.js";
import {save,get,list} from "../lib/store.js";
import {send,body,badMethod,storageError} from "../lib/http.js";
export default async function handler(req,res){
 if(req.method==="POST"){
   let w;try{w=validate(await body(req));}catch(e){return send(res,400,{error:e.message});}
   try{const s=await save(w);return send(res,201,{...s,url:"/scenario/"+s.id});}catch(e){return storageError(res,e);}
 }
 if(req.method==="GET"){
  try{const id=new URL(req.url,"https://cloudwise.local").searchParams.get("id");
    if(id){const item=await get(id);return item?send(res,200,{...item,estimate:estimate(item.workload)}):send(res,404,{error:"Scenario not found."});}
    return send(res,200,{scenarios:await list()});
  }catch(e){return storageError(res,e);}
 }
 return badMethod(res,"GET, POST");
}
