# One.opt JARVIS V2.5 + V2.6 — Advanced HUD Edition

Designed for the V2.4.2 release (GitHub master 1794497bcd3f4154896be97f8c204eb5609af851). Two additive files. Do not replace the existing theme, command, audio or main modules.

## Install
1. Synchronize master with GitHub and ensure your working tree is clean. Create a new branch `jarvis-advanced-hud`.
2. Extract the files into the portfolio root.
3. Insert `<link rel="stylesheet" href="jarvis-advanced.css">` immediately after the jarvis-audio.css link. Insert `<script src="jarvis-advanced.js"></script>` immediately after the jarvis-audio.js script tag.
4. Reload with Live Server. Open Personalize, scroll to Advanced HUD, and test. Start > HUD Dashboard is accessible even on small displays.

## Defaults and behavior
- Glow 50%; 0 removes decorative glow without removing borders. Palette colors unchanged.
- Desktop widgets enabled on wide/tall screens; dashboard window on all sizes.
- Cursor off by default, optional theme-matched cursor on fine-pointer devices. Text selection retains its normal cursor.
- Automatic rendering reduces decorative glow/continuous animations on small or touch screens. Full/Low may be chosen manually; system reduced motion and the existing animation setting are always respected.
- Clock, calendar, active palette, rendering quality and tab session duration are real local browser information. Session duration includes time spent with the tab in the background and persists through refresh when sessionStorage is available; it is not engagement tracking.
- HUD controls use a separate localStorage key, `oneopt.jarvis.advanced.v1`; reset HUD settings affects only this module.
- New windows receive a one-shot decorative scan. Normal Close button fades out in 150 ms, preserving original removal and taskbar logic. Escape and the microphone window close immediately; low effects and reduced motion also close immediately. No drag geometry changes.
- No external services, analytics changes, microphone activation, audio changes or device telemetry. Speech recognition issue in V2.4.2 is not fixed by this visual upgrade.

## Verification
JS syntax and CSS parse passed. Chromium in-memory fixture loaded release-matching theme JS/CSS, command JS and audio JS with a simplified base layout and window/file API. Checked slider, cursor, widget visibility, rendering modes, palette sync, dashboard time/calendar/links, close, motion setting, Start search, narrow viewport, system reduced motion, and preference reinitialization with simulated storage. Navigation to a test origin was blocked by the environment. Real browser storage, complete portfolio UI, file viewers, contact, audio playback, drag and production analytics must be verified locally/on production.

## Rollback
Remove the two new references from index.html, or revert the release commit. The original V2.4.2 modules are unchanged. No dependency installation needed.
