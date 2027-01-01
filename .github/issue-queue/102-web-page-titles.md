---
title: feat: Give each page its own browser tab title
labels: good first issue, accessibility, web
---

## What happens

Every page has the same title in the browser tab: "SmartBee - Your Campus Companion". With several tabs open you can't tell them apart, and screen readers don't announce which page opened.

## Where

`web/src/App.jsx`. `NAV_ITEMS` already has a path and a label for each page. The title is set in `web/index.html`.

## What a fix could look like

Set `document.title` when the path changes, for example `Tasks · SmartBee`. Cover the login page and `/widget` too, and keep the current title for the landing page.

## How to check it

- Click through all pages and watch the title. The browser's Back button changes it too.
- Add a Playwright test with `toHaveTitle`. `cd web && npx playwright test` passes.
