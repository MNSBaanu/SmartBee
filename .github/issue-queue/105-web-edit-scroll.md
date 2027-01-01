---
title: fix: Show the form when you edit an item far down the list
labels: good first issue, bug, web
---

## What happens

The edit form opens at the top of the page. When you have scrolled down a long list and click the pencil, you don't see the form, and it looks as if nothing happened.

## Where

`handleEdit` in:
- `web/src/pages/Tasks.jsx`
- `web/src/pages/Modules.jsx`
- `web/src/pages/Schedule.jsx`

## What a fix could look like

When the form opens, scroll it into view and move the focus to its first field. Do the same when it opens with the **Add** button. A small shared hook avoids writing it three times.

## How to check it

- Add about 15 tasks, scroll to the last one and click the pencil: you see the form and can type at once.
- Try it with the keyboard only, and at phone width (390 px).
- Add a Playwright test for one page. `cd web && npx playwright test` passes.
