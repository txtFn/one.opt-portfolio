# One.opt — Interactive Motion Upgrade

Compatible with the inspected master branch of txtFn/one.opt-portfolio after Cloudflare Analytics integration. The new stylesheet uses existing selectors and does not change main.js, portfolio content, style.css, the contact form or the analytics beacon.

1. In your local One.opt repository, ensure `git status` is clean and `git switch master`, then `git pull --ff-only origin master` and `git switch -c portfolio-motion`.
2. Extract this archive into the project root, alongside index.html and style.css.
3. In index.html, immediately after `<link rel="stylesheet" href="style.css">`, add `<link rel="stylesheet" href="portfolio-motion.css">` exactly once. Save. No other HTML changes are needed.
4. Launch Live Server, hard refresh, and test desktop and mobile. Verify desktop entrances, opening folders/files, Start menu, minimizing/restoring, maximizing, dragging, closing, contact form, and reduced-motion mode. Closing/maximizing still use the existing immediate window-manager actions; no closing animation or animated geometry is added. Local Cloudflare CORS warnings may still occur, as before.
5. When satisfied, review `git diff --check` and `git status --short`. Commit index.html, portfolio-motion.css and README-MOTION.md, push the branch, and merge after review. Netlify redeploys automatically if connected to master.
6. Verify production Cloudflare beacon and RUM requests, and test the contact form if needed. No changes to existing Cloudflare monitors are needed.

Validation: CSS parsing and isolated Chromium fixtures passed at desktop and 412px mobile widths, including reduced-motion, entrance animation names, final visibility and basic window visibility transitions. The full repository and real site have not been run in this test. Actual drag behavior, contact submission and live analytics still require local/production checks.
