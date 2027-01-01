---
title: feat: Warn when two classes overlap
labels: good first issue, enhancement, web
---

## What happens

You can add two classes at the same time on the same day without noticing. Often this is a typing mistake.

## Where

The form in `web/src/pages/Schedule.jsx`. All classes are in `entries`, with `day`, `start` and `end` as `HH:MM`.

## What a fix could look like

Show a note in the form, such as "Overlaps with Operating Systems, 09:00 – 10:00". It is only a warning: some students really have two classes at once, so saving must stay possible.

A class that starts when another one ends does not overlap. When you edit a class, don't compare it with itself.

## How to check it

- Try classes that overlap, touch, and are on different days.
- Add a Playwright test. `cd web && npx playwright test` passes. Add a screenshot.
