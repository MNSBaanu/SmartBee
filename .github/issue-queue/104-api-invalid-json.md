---
title: fix: Say clearly when a request has invalid JSON
labels: good first issue, bug, api
---

## What happens

When a request has broken JSON, the API answers with status 400 but the text "Internal server error". Someone who works with the API looks for a mistake on the server, although it is in their request.

## Where

`errorHandler` in `api/src/middleware/errorHandler.js`. `express.json()` in `api/src/index.js` raises the error, with `err.type` set to `entity.parse.failed`.

## What a fix could look like

Answer with 400 and "Invalid JSON in the request body". A body over 100 KB (`entity.too.large`) should get 413 and "The request is too large".

Don't send the original error text or the body back.

## How to check it

- Add a test to `api/tests` for each case.
- `cd api && npm test` passes.
