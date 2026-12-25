export function send(res,status,data){res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(data));}
export async function body(req){
 if(req.body!==undefined){if(typeof req.body==="string"){if(req.body.length>32000)throw new Error("Request too large.");return JSON.parse(req.body);}return req.body;}
 let raw=""; for await(const chunk of req){raw+=chunk;if(raw.length>32000)throw new Error("Request too large.");}
 return JSON.parse(raw||"{}");
}
export function badMethod(res,allowed){res.setHeader("Allow",allowed);send(res,405,{error:"Method not allowed."});}
export function storageError(res,e){console.error("Scenario operation failed:",e.status||e.code||"db error");send(res,e.status||503,{error:e.status?e.message:"Scenario database unavailable. Check configuration and try again."});}
