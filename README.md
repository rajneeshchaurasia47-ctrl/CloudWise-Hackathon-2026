# CloudWise — Smart Cloud Cost & Service Advisor

## 1. Project overview
**Rajnish Kumar** | **University roll number:** 2500321540145 | **CSE-DS, Section C**  
**Problem 2:** CloudWise (Fundamental Cloud Computing, 25VA302)

**Summary:** Compare cloud service costs, recommend deployment models, and simulate elastic scaling for startup workloads.

This project uses the fictional ABES Cloud rate card, not actual AWS, Azure or GCP prices.

## 2. System parameters
All rate-card and simulator parameters live in `lib/config.js`.

| Parameter | Value |
|---|---|
| Target utilization | 70% |
| Minimum instances | 1 |
| Scale-up delay | 1 hour |
| Month | 30 days × 24 hours = 720 hours |
| IaaS Small / Medium / Large | ₹4 / ₹8 / ₹16 per instance-hour; 100 / 200 / 400 req/s |
| Reserved IaaS | 40% discount, charged all 720 hours |
| PaaS | ₹6/hour, 150 req/s, adds one instance per hour |
| SaaS | ₹150/user/month |
| On-premise | ₹240,000 per server, 36-month amortization; ₹3,000/month upkeep; 400 req/s |
| Storage | ₹2/GB-month |
| Outbound transfer | ₹5/GB |

Required instances = max(1, ceil(traffic / (rated capacity × 0.70))).

Costs use the ideal demand curve for on-demand and PaaS; the separate reactive simulator reports actual serving capacity, one-hour delay, and breach hours. The first hour begins with one serving instance, reductions are immediate, and breach means capacity falls below the utilization target. Reserved and on-premise provision peak capacity. Storage and transfer are applied at the common fictional rates to all plans because the brief does not specify exceptions. Changing this assumption is possible in the configuration / cost engine. Break-even uses upfront hardware purchase plus monthly upkeep over the first 36 months and compares against the cheapest listed cloud plan. These are educational estimates, not quotes.

## 3. Technical architecture
![Proposed cloud architecture](docs/CloudWise_Architecture.png)

- **Frontend:** HTML/CSS/JavaScript, served on Vercel Hobby. Managed hosting (PaaS): no server provisioning.
- **Backend:** stateless Node.js Vercel Functions (serverless PaaS/FaaS). Handles validation, calculations and database calls.
- **Database:** Neon PostgreSQL (managed PaaS) with a UUID primary key and JSONB workload data. Server functions connect using secret `DATABASE_URL`; no database key is sent to the browser.
- **Storage:** no object storage is required. PostgreSQL persists scenarios across redeploys. Local JSON files are solely a local-development fallback and are never used on Vercel.
- **Source:** public GitHub repository (SaaS), deployment from Git commits. `/health` reports the deployed Vercel commit.
- **Data privacy:** this is a public demo. Saved names and workloads are publicly accessible through the scenario list and link; use fictional data only. There is no authentication or secret user data.

## 4. Proof of zero cost
The deployed app uses Vercel Hobby and Neon Free (AWS Singapore), with source hosted in a public GitHub repository. No real ABES Cloud resources are provisioned; the costs shown in the estimator are fictional. Vercel showed a successful production deployment and the Neon project is on the free plan. The student must confirm that no card or paid plan was entered and attach screenshots of the account plans as zero-cost evidence.

## 5. Scaling to 800 users
Static assets are distributed through Vercel's edge network. The estimate endpoint is stateless and uses only 24 hourly values and bounded loops, so the platform can run additional function instances for simultaneous requests. A sudden 800-user spike first risks function concurrency/free-tier limits or Neon connection/compute capacity, particularly when saving and comparing many scenarios. Reusing Neon HTTP connections and enabling pooled connection strings reduces pressure. Add request rate limits, caching for repeated read queries, pagination, monitoring, and quota alerts in production. If free limits are reached, the demo may pause; this project must not upgrade to a paid plan.

## 6. Setup and API
Node.js 20+ required.

```bash
npm install
npm test
npm start
```

Visit http://localhost:3000. Local development intentionally uses a JSON file store in ignored `.local/` when no DATABASE_URL is configured; local links are shareable on that same running environment only. To test an actual cloud database locally, create a Neon Free database and supply DATABASE_URL in the process environment (PowerShell: `$env:DATABASE_URL="..."`). Never commit the secret.

Deploy on Vercel: import the GitHub repo, use Other framework, install command `npm ci`, output directory `public` (configuration in vercel.json), set `DATABASE_URL` to Neon connection string, and deploy. Vercel's Git integration supplies VERCEL_GIT_COMMIT_SHA.

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Roll number, problem number, deployed Git commit and database configuration state |
| GET | /api/config | ABES rate card, scaling parameters, templates |
| POST | /api/estimate | Full recommendation, cost breakdown, simulation and bonus estimates |
| POST | /api/scenarios | Save validated workload; returns UUID and scenario URL |
| GET | /api/scenarios | List latest 100 saved scenarios |
| GET | /api/scenarios?id=UUID | Load stored scenario and recalculate |
| GET | /scenario/UUID | Shareable scenario view |

Example request to POST /api/estimate:

```json
{
  "name": "College ERP",
  "users": 100,
  "traffic": [20,15,10,10,10,20,70,140,250,360,310,280,240,320,300,260,180,120,70,55,40,35,25,20],
  "storageGb": 60,
  "dataOutGb": 40,
  "osControl": false,
  "campusData": false,
  "sharedInstitutions": false,
  "standardSoftware": false
}
```

Response contains `workload`, `recommendation`, `costs` (compute/storage/transfer/total), `simulation`, `paasSimulation`, `mixed`, `breakEven`, `cheapestCloud`, and `assumptions`. Bad input returns HTTP 400, unavailable database returns 503, unknown scenario returns 404, and unsupported HTTP method returns 405. Numeric values must be finite and non-negative, and the traffic array must have exactly 24 values.

### Code map
- `lib/config.js`: rate card, templates, student roll number.
- `lib/engine.js`: workload validation, service/deployment rules, costs, simulator and bonus plans.
- `lib/store.js`: database persistence using parameterized SQL; local testing fallback.
- `api/`: independent stateless REST functions.
- `public/`: responsive UI, canvas charts, comparison, PDF print/export.
- `tests/engine.test.js`: reproducible calculation tests.
- `server.js`: development server.

## 7. Important links
- Live demo: https://cloud-wise-hackathon-2026.vercel.app
- Backend health: https://cloud-wise-hackathon-2026.vercel.app/health (HTTP 200 verified; includes roll number, problem and deployment commit)
- GitHub: https://github.com/rajneeshchaurasia47-ctrl/CloudWise-Hackathon-2026
- [Demo video (2:38, Google Drive)](https://drive.google.com/file/d/1desVsO21dpBoqAekyD5yeo3DdJzl_KU8/view?usp=sharing)
- [Architecture diagram (PNG)](docs/CloudWise_Architecture.png)

## 8. Declaration
AI assistance: ChatGPT helped draft the source code, tests, architecture and documentation. The student must personally review the work, test it on the deployed platform, make any required personal variant changes, and understand every file before submitting the individual-work declaration. No fabricated commit history, cloud deployment, or proof of zero cost is claimed here.
