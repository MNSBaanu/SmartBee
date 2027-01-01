---
title: feat: Let students change their password
labels: help wanted, enhancement, api, web
---

## What happens

There is no way to change your password after you sign up.

## Where

- API: `api/src/routes/authRoutes.js`, `api/src/controllers/authController.js`, `api/src/services/authService.js` and `api/src/validators/schemas.js`
- Web: a new section on `web/src/pages/More.jsx`, or a small account page

## What a fix could look like

- Add `PUT /api/auth/password` with the current and the new password, only for logged-in users
- Check the current password first, use the same rules as sign-up for the new one, and use the login rate limit
- A wrong current password should return 400, not 401: the web app logs you out on every 401
- Add a form with visible labels and a message when it worked

Resetting a forgotten password needs email, so it is not part of this issue.

## How to check it

- API tests: the new password works, the old one doesn't, and a wrong current password changes nothing.
- Add a Playwright test for the form and a screenshot.
- `npm test` in `api` and `npx playwright test` in `web` pass.
