---
title: feat: Filter the attendance history by module
labels: good first issue, enhancement, web
---

## What happens

The **Recent Records** list shows all attendance records of all modules. After a few weeks it is long, and it is hard to find the records of one module.

## Where

The record list in `web/src/pages/More.jsx`. All records are already loaded, so no API change is needed.

## What a fix could look like

Add a dropdown above the list with "All modules" and each module that has records. It changes only the list. The rates above stay the same.

When the last record of the chosen module is deleted, go back to "All modules".

## How to check it

- Record attendance for two modules and filter by each.
- Try it at phone width (390 px).
- Add a Playwright test. `cd web && npx playwright test` passes. Add a screenshot.
