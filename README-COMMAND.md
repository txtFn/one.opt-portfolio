# One.opt — JARVIS Command Edition (V2.1 + V2.2)

Optional extension for the existing JARVIS HUD Edition. It adds an original 1.85-second skippable welcome/boot animation (once per browser tab session) and an interactive command terminal. No third-party libraries, network calls, voice, telemetry or actual shell execution. The boot sequence is a visual introduction, not an operating system initialization. It is suppressed when site animations are off or the system requests reduced motion. With unavailable session storage it is skipped automatically. The existing JARVIS theme, seven palettes, three wallpapers, preference key, original logo and Start SVG, analytics, and portfolio content remain unchanged.

## Install
Copy jarvis-command.css and jarvis-command.js into the portfolio root. Add the CSS link immediately after the existing jarvis-theme.css link and the script immediately after jarvis-theme.js, in index.html:

```html
<link rel="stylesheet" href="jarvis-theme.css">
<link rel="stylesheet" href="jarvis-command.css">
```
```html
<script src="jarvis-theme.js"></script>
<script src="jarvis-command.js"></script>
```
Keep all existing links and scripts. Do not load old Alien/Futuro/DRK theme scripts alongside JARVIS. Hard refresh Live Server. The terminal is accessible from the Start menu, the header and the desktop taskbar. The first-visit animation appears in a new tab session; use `boot` in the terminal to replay it (when motion is enabled). Remove only the two new references to roll back.

## Commands
`help`, `portfolio`, `about`, `work` (alias `experience`), `projects`, `skills`, `education`, `resume`, `photo`, `contact`, `settings`, `theme`, `wallpaper`, `date`, `time`, `clear`, `exit`, `boot`. Case-insensitive; use Up/Down for history. The terminal opens existing portfolio windows; arbitrary input is displayed as text and never evaluated. No command history is persisted. `theme` and `wallpaper` report current choices; `settings` opens the existing Personalization app. The terminal is not a real shell.

## Validation before release
Node syntax and isolated Chromium fixture tests passed for skip, Escape, timed close, session flag, help, file navigation, settings, palette changes, history, unknown input treated as text, clear/exit, Start search, narrow mobile form layout and reduced-motion/animation-off suppression. Fixture uses stub window manager functions and mocked storage; actual window management, real tab-session persistence, contact form, resume and analytics need testing on the existing site. Check the boot animation in a fresh tab, reload in the same tab, and replay it with `boot`. Verify every command, including existing window controls and settings on mobile. No production deployment was performed.
