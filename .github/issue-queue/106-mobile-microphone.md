---
title: fix: Explain what to do when the microphone is not allowed
labels: good first issue, bug, mobile
---

## What happens

**AI Lecture Notes** asks to use the microphone, but doesn't look at the answer. When you say no, it tries to record anyway and shows only "Failed to start recording".

## Where

`startRecording` in `app/app/(tabs)/lecture-notes.tsx`. The result of `requestPermission()` is not used.

## What a fix could look like

Check the result. When it is not granted, stop and explain: "SmartBee needs the microphone to record. You can allow it in your phone's settings." Add a button that opens the settings with `Linking.openSettings()`.

## How to check it

- Say no to the question: you see the message, and no recording starts.
- Allow it in the settings, go back, and record.
- Write in the pull request which device or emulator you used.
