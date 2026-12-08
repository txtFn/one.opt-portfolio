# One.opt V2.4.2 — Startup & default sounds

Replace only `jarvis-audio.js` from V2.4.1. Keep the current JARVIS theme, command module and audio stylesheet. No HTML changes.

- New visitors: interface effects enabled at 35% volume; spoken responses off.
- Explicitly saved sound preferences (including mute) remain respected. Use Voice & Audio > Reset audio to apply new defaults on your own browser.
- Original synthesized four-note startup chime plays on first-tab-session intro when autoplay is allowed. Otherwise use Play intro sound while the intro is visible, or the first eligible desktop interaction. Skip intro cancels a pending startup chime. No mandatory click or extra loading delay.
- No startup chime on refresh in the same tab, and no chime if the intro is disabled by motion preferences.
- No microphone request for sound effects; existing V2.4.1 speech recognition remains unchanged.
- Test on a fresh private tab; browser autoplay rules and audio device settings determine actual playback.
