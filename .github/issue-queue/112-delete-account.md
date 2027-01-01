---
title: feat: Let students delete their account
labels: help wanted, enhancement, api, web
---

## What happens

Students can't delete their account and their data. An app that stores personal data should offer this.

## Where

- API: the auth route, controller and service in `api/src`. The tables in `api/db/schema.sql` already use `ON DELETE CASCADE`, so deleting the user also deletes their modules, tasks and other data
- Web: a section on `web/src/pages/More.jsx`, or a small account page

## What a fix could look like

- Add `DELETE /api/auth/me`, which asks for the password again
- A wrong password should return 400, not 401: the web app logs you out on every 401
- In the web app, explain that it can't be undone, and ask for the password before deleting
- Afterwards, log out and show the landing page

## How to check it

- API tests: all data of this user is gone, the data of another user stays, and the old token no longer works.
- Add a Playwright test and a screenshot.
- `npm test` in `api` and `npx playwright test` in `web` pass.
