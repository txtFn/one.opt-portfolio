# One.opt — JARVIS-inspired HUD Edition

Original CSS/SVG website skin inspired by the provided JARVIS 2 reference. No proprietary WindowBlinds assets, Marvel branding, paid libraries or new network requests. Existing eye logo, Satisfy wordmark and custom Start SVG remain in index.html and style.css. The real portfolio content, window manager, motion stylesheet, analytics and Netlify contact form are not replaced.

## Install
Copy jarvis-theme.css and jarvis-theme.js into the project root. In index.html replace the active optional theme's stylesheet/script references (alien-theme, futuro-theme or drk-theme) with jarvis-theme.css and jarvis-theme.js respectively. Only load one optional theme. Keep style.css, portfolio-motion.css and main.js as before. Hard-refresh Live Server. Retain old files for rollback; restore the two previous references to revert.

## Personalization
Seven original dark palette definitions are unchanged. Obsidian Teal is the default. Arc reactor HUD, Orbital scanner and Solid use the same preference values as before. All decorative illumination follows the selected palette. Slow scanner ring animation respects the animation preference and system reduced-motion. The settings app retains reset and saved preferences; it reads the previous Alien key then Futuro key if no new preferences exist. New key: oneopt.jarvis.personalization.v1. No light mode. Clock and date are real browser local time, not synthetic telemetry.

## Testing
Node syntax and CSS parsing passed. Isolated Chromium fixture tests passed for desktop/mobile layout, all seven palettes, three wallpaper selections, motion toggle, reset, Start search and mock storage serialization. The fixture uses simplified original-site markup and stub window functions. Test actual windows, file viewers, contact form, resume, preference persistence across reload and production Cloudflare analytics locally before publishing. No remote repository changes were made.
