import test from "node:test";
import assert from "node:assert/strict";
import {estimate,needed,simulate,validate,recommend} from "../lib/engine.js";
const make=(over={})=>({name:"Test",users:10,traffic:Array(24).fill(70),storageGb:10,dataOutGb:10,osControl:false,campusData:false,...over});
test("70% target and minimum instance",()=>assert.deepEqual(needed([0,70,71,140],100),[1,1,2,2]));
test("fixed 70 req/s cost calculations",()=>{
 const r=estimate(make()); const c=Object.fromEntries(r.costs.map(x=>[x.key,x]));
 assert.equal(c.ondemand.compute,2880);assert.equal(c.reserved.compute,1728);assert.equal(c.paas.compute,4320);assert.equal(c.saas.compute,1500);
 assert.equal(c.ondemand.storage,20);assert.equal(c.ondemand.transfer,50);assert.equal(c.ondemand.total,2950);
 assert.equal(c.onprem.compute,9666.67);assert.equal(r.mixed.base,1);assert.equal(r.mixed.total,1798);
 assert.deepEqual(r.simulation.breachHours,[]);
});
test("one-hour delay and immediate scale down",()=>{
 const traffic=Array(24).fill(0);traffic[1]=210;traffic[2]=210;
 const s=simulate(traffic,"VM",100,4);
 assert.equal(s.hours[1].serving,1);assert.equal(s.hours[2].serving,3);assert.equal(s.hours[3].serving,1);
 assert.deepEqual(s.breachHours,[1]);assert.equal(s.peak,3);assert.equal(s.wastePercent,61.11);
});
test("PaaS one step limit",()=>{const s=simulate(Array(24).fill(420),"PaaS",150,6,1);assert.deepEqual(s.hours.slice(0,4).map(x=>x.serving),[1,2,3,4]);assert.deepEqual(s.breachHours,[0,1,2]);});
test("rules prioritise OS and campus",()=>{assert.equal(recommend(make({osControl:true,standardSoftware:true})).service,"IaaS");assert.equal(recommend(make({standardSoftware:true})).service,"SaaS");assert.equal(recommend(make({campusData:true,sharedInstitutions:true})).deployment,"Hybrid");assert.equal(recommend(make({campusData:true})).deployment,"Private");assert.equal(recommend(make({sharedInstitutions:true})).deployment,"Community");assert.equal(recommend(make()).deployment,"Public");});
test("validation rejects missing or invalid input",()=>{for(const w of [make({traffic:[1]}),make({traffic:Array(24).fill(-1)}),make({users:1.5}),make({users:"3"}),make({campusData:"false"}),make({storageGb:NaN})])assert.throws(()=>validate(w));});
test("all-zero workload still requires 1 instance",()=>{const r=estimate(make({traffic:Array(24).fill(0),users:0,storageGb:0,dataOutGb:0}));assert.equal(r.simulation.peak,1);assert.equal(r.simulation.wastePercent,0);assert.equal(r.costs[0].total,2880);});
test("mixed plan is no more expensive than either reserved or OD",()=>{const r=estimate(make({traffic:Array.from({length:24},(_,i)=>i*35)}));assert.ok(r.mixed.total<=r.costs[0].total);assert.ok(r.mixed.total<=r.costs[1].total);});
