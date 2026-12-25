import {CONFIG,TEMPLATES} from "../lib/config.js";
import {send,badMethod} from "../lib/http.js";
export default function handler(req,res){if(req.method!=="GET")return badMethod(res,"GET");send(res,200,{config:CONFIG,templates:TEMPLATES});}
