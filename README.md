# Klubba beslut!

A small Teams meeting app that plays a shared 3D gavel animation. Static files are served by GitHub Pages; synchronization uses Microsoft Teams Live Share. No Python server is required.

## Install in Teams

Download [the app package](https://jsundn.github.io/teams-gavel/klubba-teams.zip). In Teams, go to Apps > Manage your apps > Upload an app > Upload a custom app. Add it to the meeting, open the app in the meeting side panel, and use Teams' Share to stage control. Press **Klubba beslut!** to play the animation for connected viewers. Your Teams administrator must permit custom app upload and preview apps. Teams asks for the permissions needed by the meeting stage and Live Share.

The site and assets are publicly accessible. The app does not collect names, chat or video. It uses Microsoft Teams Live Share for meeting-scoped animation events. The app is a prototype and should be tested in your own tenant, including channel meetings and tenant permission policies.

## Build

Install Node.js and pnpm, then run `pnpm install --frozen-lockfile` and `pnpm build`. The generated site is in `docs/`. Rebuild the app package with `python3 package.py https://jsundn.github.io/teams-gavel --output docs/klubba-teams.zip` after building. GitHub Pages is configured to publish `/docs` from `main`.
