---
title: docs: Write a short guide for the Today's classes widget
labels: good first issue, documentation, web
---

## What happens

SmartBee can be installed like an app, and opens with a page that shows today's classes. Nothing in the web app or the README explains this, so few people find it.

## Where

A new file `docs/widget.md`. The page is `web/src/pages/Widget.jsx`, and the install settings are in `web/public/manifest.webmanifest`.

## What a fix could look like

Explain in simple words:
- what the page shows, and what "Now" and "Next" mean
- how to install SmartBee on Android (Chrome), iPhone (Safari) and a computer
- that it needs the internet, and that you have to be logged in

Please try the steps on a real device before you write them down, and say in the pull request which ones you tried.

## How to check it

- Someone who has never installed a web app can follow it.
- The names of buttons are the same as in the browser.
- Link the guide from the main `README.md`.
