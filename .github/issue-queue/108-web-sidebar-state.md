---
title: feat: Remember if the sidebar is collapsed
labels: good first issue, enhancement, web
---

## What happens

You can make the sidebar small on a computer, but it is wide again after every reload.

## Where

`collapsed` in `Shell`, in `web/src/App.jsx`.

## What a fix could look like

Save the choice in `localStorage`, for example as `smartbee_sidebar`, and read it when the app starts. The app must still work when the browser blocks `localStorage`.

## How to check it

- Collapse the sidebar and reload: it stays small, without jumping from wide to small.
- On a phone, the menu works as before.
- Add a Playwright test for the desktop size. `cd web && npx playwright test` passes.
