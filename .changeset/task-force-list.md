---
"@brain-bbqs/ember-client": minor
"@brain-bbqs/test-utils": minor
---

`listIncomingDandisets` checks a dataset's owners against `data-ingest-task-force.json`, a public file in this repository, instead of asking the admin-check service. `TASK_FORCE_URL` replaces `ADMIN_CHECK_BASE_URL`, and the `taskForceUrl` option replaces `adminCheckBaseUrl`. `stubTaskForceCheck` replaces `stubAdminCheck`, taking the archive's API base as its fourth argument, and `seedSignedIn` stubs the new calls and no longer takes `adminCheckBaseUrl`.
