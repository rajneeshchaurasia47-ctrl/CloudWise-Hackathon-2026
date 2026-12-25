# CloudWise Demo & Viva (simple English)

## Record a 2–3 minute video
**0:00–0:20** — "Hello, I am Rajnish Kumar, CSE Data Science, section C. My roll number is 2500321540145. This is CloudWise, problem number two of the cloud hackathon. It helps startups compare cloud costs and choose a suitable service model."

**0:20–0:50** — "Here I select College ERP. I enter the users, 24 hourly traffic values, storage and outbound data. When OS-level control is needed, CloudWise recommends IaaS. Otherwise, a managed PaaS or SaaS service is suggested. For data that must stay on campus, it recommends private or hybrid cloud."

**0:50–1:20** — "These are five monthly costs based on the fictional ABES rate card. The application separates compute, storage and transfer. We calculate required instances as ceiling of requests per second divided by capacity multiplied by 70 percent, with at least one instance."

**1:20–1:50** — "Here the chart compares required, serving and fixed peak capacity. New instances become available after one hour. A breach happens if serving capacity is lower than required capacity. The application shows waste and cost savings. It also calculates the best mixed reserved and on-demand plan and shows the break-even chart."

**1:50–2:15** — "I save the scenario in a cloud database and open its shareable link. I save another scenario and compare the two side by side. I can also export a PDF report."

**2:15–2:35** — "The frontend and stateless API functions run on Vercel, while Neon PostgreSQL saves scenarios. The health endpoint shows my roll number, problem number and deployed commit. Here is the public GitHub repository. Thank you."

Record only what actually works on the live deployed app. If a feature or platform is not connected, do not claim otherwise.

## Viva questions
1. **What is CloudWise?** A service/deployment model advisor, cloud cost calculator and scaling simulator.
2. **What is IaaS?** Infrastructure as a Service provides virtual machines, storage and networking; the user controls the OS.
3. **What is PaaS?** Platform as a Service lets the developer deploy applications without managing the underlying OS.
4. **What is SaaS?** Ready-to-use software accessed over the Internet; the provider manages the application.
5. **What is elasticity?** Increasing or decreasing resources according to demand.
6. **Why use 70% utilization?** To leave planned spare capacity and reduce saturation.
7. **Calculate 250 req/s for Small VM.** Each VM has target capacity 100 × .70 = 70 req/s. Ceiling of 250/70 = 4 instances.
8. **Why can SLA breaches happen?** Scaling up takes one hour; demand can exceed the current serving capacity before more resources are ready.
9. **What is reserved pricing?** It charges all 720 hours at a 40% discount for each reserved instance.
10. **Why cloud database?** Saved workloads survive a restart and can be accessed using unique IDs.
11. **Why is a stateless server important?** Requests do not depend on local server memory or disk, so separate function instances can handle them.
12. **800 simultaneous users?** Edge serves static assets; stateless functions scale horizontally, though free concurrency and database capacity can become bottlenecks. Add rate limits, caching and monitoring.
13. **How do you prevent secrets in GitHub?** Secret environment variables and .gitignore; the browser only calls the backend.
14. **How does the mixed plan work?** Try every feasible reserved baseline for each VM size, then add on-demand instances for hourly demand above the baseline; choose minimum total.
15. **What does /health do?** Shows roll number, problem number, commit and config status; it does not guarantee DB connectivity.
16. **How to change a parameter live?** In lib/config.js change utilization from .70 to .75 or adjust storagePerGb; run npm test and test the UI locally. Only redeploy when evaluator explicitly requests/permits it.
17. **AI usage?** ChatGPT assisted with code scaffolding, calculations, UI, testing, documentation. Explain files honestly and do not claim independently writing generated parts.

## Practice a live change
At the teacher's instruction, change the parameter in lib/config.js. Some unit tests assert the original fixed ABES parameters; update only the relevant expected test values after an authorized change (restore the original configuration afterward). Run npm test and recalculate an estimate. Explain why changes affect the result. Never alter the final submitted deployment after the deadline unless the evaluator specifically instructs you.
