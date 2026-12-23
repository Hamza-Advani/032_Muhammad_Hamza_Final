# Documentation

- `032_Muhammad_Hamza_Final.docx` / `.pdf` — project documentation (Word source and exported PDF).
- `api-tests/Student_Task_Tracker_API.postman_collection.json` — Postman collection (13 requests with test assertions). Import it into Postman and set the collection variable `baseUrl` to `https://032-muhammad-hamza-api.vercel.app` or `http://localhost:5000`.
- `api-tests/newman-live-report.html`, `newman-live-results.json` — results of running the collection against the live API with Newman (Postman CLI).
- `api-tests/newman-local-report.html`, `newman-local-results.json` — the same collection run against the local backend connected to Firestore.
- `api-tests/persistence-test.txt` — record of the restart test showing data persists in Firestore.
- `api-tests/browser-e2e-live-results.json` — results of the automated browser test on the live site.
- `screenshots/live-app/` — screenshots of the live app captured during that browser test (tasks titled "E2E …" were created by the test and deleted afterwards).
