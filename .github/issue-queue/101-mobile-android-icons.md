---
title: fix: Show all icons on Android in the mobile app
labels: good first issue, bug, mobile
---

## What happens

The mobile app uses Apple's icon names and translates them to Material Icons on Android and the web. Only 4 icons have a translation, so most icons can't be shown there, such as the plus, the trash can and the clock. On iPhones they work.

## Where

`MAPPING` in `app/components/ui/icon-symbol.tsx`. The names in use are in `app/app/(tabs)`: search for `IconSymbol` and, in `explore.tsx`, for `icon:`.

## What a fix could look like

Add a Material icon for each name that is used. Then replace `as IconMapping` with `satisfies Partial<IconMapping>` if you can, so TypeScript reports a name without a translation.

You can look up names in the [icons directory](https://icons.expo.fyi).

## How to check it

- Open every tab on Android or with `npx expo start --web`: no icon is missing.
- `cd app && npm run lint` passes. Add screenshots.
