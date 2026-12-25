import { CONFIG as C } from "./config.js";
export const money = n => Math.round((n + Number.EPSILON) * 100) / 100;
const sum = a => a.reduce((x,y)=>x+y,0);
const MAX_RPS = 100000;
function number(v, name, max, integer=false) {
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > max || (integer && !Number.isInteger(v))) throw new Error(name+" must be "+(integer?"an integer":"a number")+" between 0 and "+max+".");
  return v;
}
export function validate(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Workload must be an object.");
  if (!Array.isArray(raw.traffic) || raw.traffic.length !== 24) throw new Error("Traffic must contain exactly 24 hourly values.");
  for (const k of ["osControl","campusData"]) if (typeof raw[k] !== "boolean") throw new Error(k+" must be true or false.");
  for (const k of ["sharedInstitutions","standardSoftware"]) if (raw[k] !== undefined && typeof raw[k] !== "boolean") throw new Error(k+" must be true or false.");
  const name = (raw.name || "Untitled scenario");
  if (typeof name !== "string" || name.length > 80) throw new Error("Name must be 1–80 characters.");
  return {name:name.trim() || "Untitled scenario", users:number(raw.users,"Users",1000000,true), traffic:raw.traffic.map((x,i)=>number(x,"Hour "+i,MAX_RPS)), storageGb:number(raw.storageGb,"Storage GB",1000000), dataOutGb:number(raw.dataOutGb,"Data-out GB",1000000), osControl:raw.osControl, campusData:raw.campusData, sharedInstitutions:raw.sharedInstitutions === true, standardSoftware:raw.standardSoftware === true };
}
export function needed(traffic,capacity) {
  return traffic.map(r=>Math.max(C.minInstances,Math.ceil(r/(capacity*C.utilization))));
}
function costRow(key,label,compute,storage,transfer,detail) {
  return {key,label,compute:money(compute),storage:money(storage),transfer:money(transfer),total:money(compute+storage+transfer),detail};
}
export function recommend(w) {
  let service, serviceReason;
  if(w.osControl){service="IaaS";serviceReason="OS-level control is required, so virtual machines provide access to the operating system."}
  else if(w.standardSoftware){service="SaaS";serviceReason="A standard application meets the workload and no operating-system control is required."}
  else {service="PaaS";serviceReason="A custom app without OS-level requirements can deploy on a managed application platform."}
  let deployment,deploymentReason;
  if(w.campusData && w.sharedInstitutions){deployment="Hybrid";deploymentReason="Keep sensitive data on campus and share only non-sensitive services with partners."}
  else if(w.campusData){deployment="Private";deploymentReason="The workload requires data to stay on campus."}
  else if(w.sharedInstitutions){deployment="Community";deploymentReason="Participating institutions share common infrastructure and governance."}
  else{deployment="Public";deploymentReason="No campus-only or shared-governance constraint was specified; use a public provider."}
  return {service,serviceReason,deployment,deploymentReason};
}
// Reactive scaling: reductions are immediate; requests to add capacity take effect
// after CONFIG.scaleUpDelay hours. Maintain at least one serving instance.
export function simulate(traffic, kind, cap, price, step=Infinity) {
  const required=needed(traffic,cap), peak=Math.max(...required);
  let serving=C.minInstances;
  const hours=[];
  for(let h=0;h<24;h++){
    if(h>=C.scaleUpDelay){
      const requested=required[h-C.scaleUpDelay];
      if(requested>serving) serving=Math.min(requested,serving+step);
    }
    if(serving>required[h]) serving=required[h];
    serving=Math.max(C.minInstances,serving);
    hours.push({hour:h,rps:traffic[h],needed:required[h],serving,fixed:peak,breach:serving<required[h]});
  }
  const idealHours=sum(required), actualHours=sum(hours.map(x=>x.serving)), fixedHours=peak*24;
  return {kind,capacity:cap,price,peak,idealHours,actualHours,fixedHours,hours,
    wastePercent:money(100*(fixedHours-idealHours)/fixedHours),
    fixedMonthly:money(fixedHours*price*C.days), idealMonthly:money(idealHours*price*C.days),
    actualMonthly:money(actualHours*price*C.days),
    savings:money((fixedHours-actualHours)*price*C.days),
    idealSavings:money((fixedHours-idealHours)*price*C.days),
    breachHours:hours.filter(x=>x.breach).map(x=>x.hour)};
}
export function estimate(raw) {
  const w=validate(raw), storage=w.storageGb*C.storagePerGb, transfer=w.dataOutGb*C.transferPerGb;
  const monthHours=C.days*C.hours;
  const sizes=C.vm.map(vm=>{
    const req=needed(w.traffic,vm.capacity), peak=Math.max(...req);
    return {...vm, peak, req, od:sum(req)*vm.hourly*C.days, reserved:peak*vm.hourly*(1-C.reservedDiscount)*monthHours};
  });
  const od=sizes.reduce((a,b)=>b.od<a.od?b:a);
  const reserved=sizes.reduce((a,b)=>b.reserved<a.reserved?b:a);
  const p=needed(w.traffic,C.paas.capacity);
  const onPeak=Math.max(...needed(w.traffic,C.onPrem.capacity));
  const costs=[
    costRow("ondemand","On-demand IaaS",od.od,storage,transfer,od.size+" VM · ideal elastic demand"),
    costRow("reserved","Reserved IaaS",reserved.reserved,storage,transfer,reserved.peak+" × "+reserved.size+" VM · all 720 hours"),
    costRow("paas","PaaS",sum(p)*C.paas.hourly*C.days,storage,transfer,"Managed app instances · ideal demand"),
    costRow("saas","SaaS",w.users*C.saasPerUser,storage,transfer,w.users+" subscriptions"),
    costRow("onprem","On-premise",onPeak*(C.onPrem.purchase/C.onPrem.amortMonths+C.onPrem.monthlyUpkeep),storage,transfer,onPeak+" server(s) · 36-month amortization")
  ];
  // Every possible single-size VM configuration and reserved baseline is evaluated.
  let mixed=null;
  for(const s of sizes){
    for(let base=0;base<=s.peak;base++){
      const reservedCompute=base*s.hourly*(1-C.reservedDiscount)*monthHours;
      const peakCompute=sum(s.req.map(n=>Math.max(0,n-base)))*s.hourly*C.days;
      const total=reservedCompute+peakCompute+storage+transfer;
      if(!mixed||total<mixed.total) mixed={size:s.size,base,peak:s.peak,reservedCompute:money(reservedCompute),onDemandCompute:money(peakCompute),total:money(total)};
    }
  }
  const cheapestCloud=costs.filter(x=>x.key!=="onprem").reduce((a,b)=>b.total<a.total?b:a);
  const owningMonthly=onPeak*C.onPrem.monthlyUpkeep+storage+transfer;
  // Cash comparison for first hardware lifetime; buying all servers is an upfront expense.
  const breakEven=Array.from({length:C.onPrem.amortMonths+1},(_,month)=>({month,cloud:money(month*cheapestCloud.total),onPrem:money(onPeak*C.onPrem.purchase+month*owningMonthly)}));
  const first=breakEven.find(x=>x.month>0&&x.onPrem<=x.cloud);
  return {workload:w,recommendation:recommend(w),costs,mixed,cheapestCloud,
    simulation:simulate(w.traffic,od.size+" IaaS VM",od.capacity,od.hourly),
    paasSimulation:simulate(w.traffic,"PaaS app instance",C.paas.capacity,C.paas.hourly,C.paas.scaleUpStep),
    breakEven:{cloudPlan:cheapestCloud.label,month:first?.month??null,points:breakEven},
    assumptions:["30-day month; 720 hours.","All options include the common modeled storage and outbound transfer rates.","On-demand and PaaS cost comparison budgets ideal required capacity; simulator separately shows delayed actual capacity and SLA shortfalls.","Reserved and on-premise provision for peak at 70% utilization.","A new day starts with one serving instance. PaaS scales up by one serving instance per hour; IaaS can request multiple.","SLA breach means serving capacity is below target-utilization demand; saving during breach is not equivalent service.","Break-even compares upfront purchase and upkeep against cheapest listed cloud plan during the first 36-month server life."]};
}
