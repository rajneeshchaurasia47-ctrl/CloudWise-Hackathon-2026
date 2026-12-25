import {estimate} from "../lib/engine.js";
import {send,body,badMethod} from "../lib/http.js";
export default async function handler(req,res){
 if(req.method!=="POST")return badMethod(res,"POST");
 try{send(res,200,estimate(await body(req)));}catch(e){send(res,400,{error:e.message});}
}
