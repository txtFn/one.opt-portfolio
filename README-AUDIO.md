# One.opt JARVIS V2.3 + V2.4 — Voice & Audio

Requires the active `jarvis-theme.css/js` and `jarvis-command.css/js` layers. Add `jarvis-audio.css` immediately after the command stylesheet and `jarvis-audio.js` immediately after the command script in `index.html`. Do not replace other files. No additional dependency or app-side network calls.

Open Voice & Audio from Start, the desktop header, taskbar (desktop), or Personalization. Both sound effects and spoken responses default off, with volume 35%. Settings are separate from existing theme preferences, persisted in localStorage under `oneopt.jarvis.audio.v1`. Reset audio restores only these three settings. Click Play welcome for an optional spoken welcome. Test sound plays a short generated chime when sound effects are enabled. Interface clicks and window-control actions have brief synthesized tones after a browser-approved gesture; no automatic sound before user interaction. No copyrighted audio assets.

Start listening requires a secure context (HTTPS or supported localhost) and browser support for SpeechRecognition or webkitSpeechRecognition. It requests microphone permission only when selected, listens for one final result, stops on explicit Stop listening, timeout (15 seconds), hiding/minimizing/closing its window or leaving the page. Browser speech recognition may use a remote service; the portfolio does not send recordings/transcripts itself, store transcripts, or need an API key. Spoken responses use browser speech synthesis when supported. Stop voice cancels active speech. Typed input works independently of recognition; this is a fixed-command navigator, not a general AI or system shell. Visualization indicates listening state, not measured microphone volume.

Examples: open projects; show technical skills; open resume; open personalization; open terminal; change theme to Deep Emerald (all seven palette names supported); open about me; open work history; date; time; help.

## Validation
- Test local and HTTPS versions. Confirm default silence and no microphone permission request until Start listening.
- Try typed commands and all seven palette names, then actual speech recognition. Deny permission to verify fallback; retry when desired using browser controls.
- Stop listening manually and by minimizing/closing the window; verify the browser mic indicator turns off. Test timeout and tab switching.
- Enable speech, Play welcome, Stop voice, enable effects, Test sound, volume adjustment, mute and reset. Refresh and verify saved audio preferences while existing theme settings remain unchanged.
- Verify mobile Start menu access, keyboard controls, reduced-motion preferences, existing terminal, File Explorer, contact and resume, and production analytics.

Tests performed: Node syntax check and isolated Chromium fixture with actual JARVIS theme/command scripts, stub window manager, mocked speech recognition and storage; typed routing, theme selection, settings integration, permission-denied response, manual stop, close/reopen, audio preference writes and reset. Real microphone, actual spoken sound, audible sound effects, real storage persistence, and complete portfolio regression remain to be validated locally. No production changes.
