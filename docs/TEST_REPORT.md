# Test report

Local development verification:
- Dependency installation with npm ci passed.
- Automated calculation and HTTP integration tests: 9/9 passed (8 calculation tests and 1 comprehensive local HTTP API test).
- Local HTTP API exercises: /health, /api/config, POST /api/estimate, POST /api/scenarios, GET /api/scenarios, GET /api/scenarios?id=UUID, /scenario/UUID, invalid inputs and unsupported methods.
- Headless Chromium browser check: initial estimate, desktop layout, saving two workloads, opening shareable local route, comparing, switching PaaS simulation, generating a PDF report and mobile layout; no uncaught JavaScript errors.
- Frontend JavaScript syntax check passed.
- The architecture diagram and assignment are separate deliverables.

Not yet verified:
- Vercel production build and deployed commit SHA.
- Neon cloud database connection, persistence across production deployments.
- Deployed video and submission.
