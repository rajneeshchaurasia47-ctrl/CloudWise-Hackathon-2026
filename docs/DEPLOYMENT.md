# Final deployment and submission checklist

## 1. Create a public GitHub repository
Use your own GitHub account (rajneeshchaurasia47-ctrl). Create a new empty public repository named CloudWise-Hackathon-2026 at https://github.com/new. Do not initialize a README, because the project includes one. Unzip the project, open its folder in VS Code, and run:

```bash
git init
git add .
git commit -m "Implement CloudWise estimator and architecture"
git branch -M main
git remote add origin https://github.com/rajneeshchaurasia47-ctrl/CloudWise-Hackathon-2026.git
git push -u origin main
```

Sign in when required. This records a genuine commit. Do not backdate commits or invent a history. Confirm your class group's 48-hour window and personal variant, if assigned. Do not switch problems after the first commit. Make genuine subsequent commits for any changes or verification you perform.

## 2. Neon Free database
1. Open https://neon.tech/ and sign in with college email. Choose Free, never add a card or upgrade.
2. Create a project and database, then open Connect and copy its PostgreSQL connection string (prefer pooled connection).
3. Never put the connection string in a chat message, screenshot, public repository or README. Store it only in the deployment environment secret named DATABASE_URL.
4. Optional: use the SQL editor to initialize the table with:
```sql
CREATE TABLE IF NOT EXISTS cloudwise_scenarios (
  id UUID PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  workload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```
The backend attempts table creation automatically on first scenario operation.

## 3. Vercel Hobby deployment
1. Open https://vercel.com/new and sign in; select Hobby (personal, free). Do not enter a card.
2. Import your CloudWise-Hackathon-2026 GitHub repository. If repository permissions need to be granted, authorize only the project if possible.
3. Framework: Other. Root: repository root, output: public, install: npm ci. vercel.json is provided.
4. Add environment variable DATABASE_URL with the Neon connection string, for production and preview if needed.
5. Deploy. Open the actual production URL, then check /health. Its commit must match the repository's commit (full SHA), and database should show configured.
6. Save a test workload and open its /scenario/UUID URL in a fresh tab. Save a second workload, compare and print a report. Verify the data still loads on fresh access. This proves real cloud persistence. Health alone does not prove database connectivity.
7. Copy production URL, health URL and GitHub URL to README. Update README only before deadline; redeploy final commit, verify it, then stop all deployments until evaluation ends.

## 4. Demo video (2–3 minutes)
Use Windows Snipping Tool screen recorder or Xbox Game Bar. Record actual deployed application, with your own voice. Show the dashboard, form, results, saving and comparing, /health and GitHub. Follow docs/DEMO_AND_VIVA.md. Upload unlisted to YouTube or Drive with viewer access. Verify the link opens for someone else.

## 5. Submit before deadline
- University roll number: 2500321540145
- Full name: Rajnish Kumar
- Section: CSE DS (or Section C, if that is what the active form asks)
- Problem: 2 CloudWise
- Deployed frontend URL: paste verified Vercel URL
- Backend /health URL: append /health to the deployed domain and verify
- Public GitHub: verified repository URL
- Demo video: verified 2–3 minute sharing link
- Architecture diagram: docs/CloudWise_Architecture.png
- Cloud services: Vercel Hobby static hosting (PaaS); Vercel Functions (serverless PaaS); Neon Free PostgreSQL (managed PaaS); GitHub Free (SaaS)
- Evaluator login: Not required; public demonstration, fictional scenarios only
- AI tools: ChatGPT for code scaffolding, calculation logic, UI, test cases, documentation and architecture. Student reviewed and understood the code and tested the actual deployment (include latter only once true).
- Declaration: check only when you can truthfully confirm your individual work and explain the project.

Submission form: https://forms.gle/rhCLoofzbKkp2qq18

Instructor message deadline: 27 December 2026. Exact 48-hour window/variant should be verified in class group. Maintain working deployed URL for 7 days after the deadline. Do not redeploy after the deadline.
