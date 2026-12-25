import {CONFIG} from "../lib/config.js";
import {send,badMethod} from "../lib/http.js";
export default function handler(req,res){
 if(req.method!=="GET")return badMethod(res,"GET");
 send(res,200,{roll_no:CONFIG.rollNo,problem:CONFIG.problem,commit:process.env.VERCEL_GIT_COMMIT_SHA||process.env.LOCAL_COMMIT||"local-development",database:process.env.DATABASE_URL?"configured":process.env.CLOUDWISE_LOCAL==="1"?"local-test":"not-configured"});
}
