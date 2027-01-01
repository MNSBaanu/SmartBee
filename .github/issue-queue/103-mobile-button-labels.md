---
title: fix: Name the icon buttons in the mobile app for screen readers
labels: good first issue, accessibility, mobile
---

## What happens

Many buttons in the mobile app show only an icon: add, edit, delete, tick a task, send. They have no name, so TalkBack and VoiceOver users don't know what they do.

## Where

The `TouchableOpacity` buttons in `app/app/(tabs)`, and the bottom bar in `app/components/floating-nav-bar.tsx`.

## What a fix could look like

- Add `accessibilityRole="button"` and an `accessibilityLabel` such as `Delete task: Write report`
- For the round tick button of a task, use the role `checkbox` and `accessibilityState={{ checked }}`
- For the bottom bar, use `accessibilityState={{ selected }}` on the open tab

## How to check it

- Turn on TalkBack or VoiceOver and go through each tab: every button says what it does.
- Write in the pull request which device or emulator you used.
