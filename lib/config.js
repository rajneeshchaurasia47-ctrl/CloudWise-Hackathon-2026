// ABES Cloud fictional rate card; change system parameters here for viva.
export const CONFIG = Object.freeze({
  rollNo: "2500321540145",
  problem: 2,
  days: 30,
  hours: 24,
  utilization: 0.70,
  minInstances: 1,
  scaleUpDelay: 1,
  reservedDiscount: 0.40,
  vm: [
    { size: "Small", vcpu: 2, ramGb: 4, capacity: 100, hourly: 4 },
    { size: "Medium", vcpu: 4, ramGb: 8, capacity: 200, hourly: 8 },
    { size: "Large", vcpu: 8, ramGb: 16, capacity: 400, hourly: 16 }
  ],
  paas: {capacity: 150, hourly: 6, scaleUpStep: 1},
  saasPerUser: 150,
  onPrem: {capacity: 400, purchase: 240000, amortMonths: 36, monthlyUpkeep: 3000},
  storagePerGb: 2,
  transferPerGb: 5
});
export const TEMPLATES = {
  erp:[20,15,10,10,10,20,70,140,250,360,310,280,240,320,300,260,180,120,70,55,40,35,25,20],
  food:[30,20,15,12,15,25,50,90,100,120,180,320,420,360,220,150,180,240,400,560,510,320,160,70],
  steady:Array(24).fill(140),
  launch:[10,10,10,10,10,15,20,40,120,240,500,750,650,450,260,150,80,50,40,30,20,20,15,10]
};
