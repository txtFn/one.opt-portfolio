/* One.opt JARVIS command module. Load after jarvis-theme.js. */
(() => {
  'use strict';
  const root = document.documentElement;
  const desktop = document.getElementById('desktop');
  const items = document.getElementById('startitems');
  const menu = document.getElementById('startmenu');
  if (!desktop || !items || !menu || !desktop.querySelector('.fu-open-settings') || typeof openWindow !== 'function' || typeof F !== 'function' || typeof openFile !== 'function' || typeof openExplorer !== 'function' || typeof toggleStart !== 'function') return;
  if (document.querySelector('[data-jc-launch]')) return;
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="m6 8 4 4-4 4m7 0h5"/></svg>';
  const motionAllowed = () => root.dataset.fuMotion !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bootKey = 'oneopt.jarvis.boot.seen.v1';
  let boot = null;
  function showBoot() {
    if (boot || !motionAllowed() || typeof HTMLDialogElement === 'undefined' || typeof HTMLDialogElement.prototype.showModal !== 'function') return false;
    const dialog = document.createElement('dialog');
    dialog.className = 'jc-boot';
    dialog.setAttribute('aria-label', 'One.opt workspace welcome');
    dialog.innerHTML = '<div class="jc-boot-panel"><div class="jc-boot-brand"></div><div class="jc-reactor" aria-hidden="true"><svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="78" class="jc-outer"/><circle cx="90" cy="90" r="65" class="jc-spin"/><circle cx="90" cy="90" r="47" class="jc-counter"/><circle cx="90" cy="90" r="28" class="jc-inner"/><path d="M75 90h30M90 75v30"/></svg></div><div class="jc-boot-label">ONE.OPT // WORKSPACE</div><h2>Welcome to One.opt</h2><p class="jc-boot-status" role="status">Preparing your desktop…</p><div class="jc-progress" aria-hidden="true"><span></span></div><button type="button" class="fu-control jc-skip">Skip intro</button></div>';
    const brand = desktop.querySelector('.brand .logo');
    if (brand) dialog.querySelector('.jc-boot-brand').append(brand.cloneNode(true));
    document.body.append(dialog);
    const previous = document.activeElement;
    const timers = [];
    boot = dialog;
    // V2.7.4 media boot
    let player = null, frame = 0, watchdog = 0, closed = false;
    function stopBootAudio() {
        if (closed) return;
        closed = true;
        cancelAnimationFrame(frame);
        clearTimeout(watchdog);
        if (player) {
            player.pause();
            player.removeAttribute('src');
            player.load();
        }
    }
    const finish = () => { stopBootAudio(); if (dialog.open) dialog.close(); };
    const cleanup = () => { stopBootAudio(); timers.forEach(clearTimeout); dialog.remove(); boot = null; if (previous && previous.isConnected && previous !== document.body) previous.focus({preventScroll:true}); };
    dialog.addEventListener('close', cleanup, {once:true});
    dialog.addEventListener('cancel', e => { e.preventDefault(); finish(); });
    dialog.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(); } });
    dialog.querySelector('.jc-skip').addEventListener('click', finish);
    try { dialog.showModal(); } catch { cleanup(); return false; }
    dialog.querySelector('.jc-skip').focus({preventScroll:true});
    const bootSeconds = 10;
    const status = dialog.querySelector('.jc-boot-status');
    const bar = dialog.querySelector('.jc-progress span');
    bar.style.animation = 'none';
    bar.style.transform = 'scaleX(0)';
    let started = performance.now(), mediaStarted = false, attempting = false;
    let prefs = {effects:true, volume:35};
    try {
        const saved = JSON.parse(localStorage.getItem('oneopt.jarvis.audio.v1'));
        if (saved && typeof saved === 'object') {
            prefs.effects = saved.effects !== false;
            if (Number.isFinite(saved.volume)) prefs.volume = Math.max(0, Math.min(100,saved.volume));
        }
    } catch {}
    function update() {
        if (closed || !dialog.open) return;
        const elapsed = mediaStarted ? player.currentTime : (performance.now()-started)/1000;
        const fraction = Math.min(1, Math.max(0, elapsed/bootSeconds));
        bar.style.transform = `scaleX(${fraction})`;
        if (fraction >= 1) { finish(); return; }
        if (fraction >= .85) status.textContent = 'Desktop ready. Explore the portfolio.';
        frame = requestAnimationFrame(update);
    }
    function armWatchdog(ms) {
        clearTimeout(watchdog);
        watchdog = setTimeout(finish, ms);
    }
    function silentFallback(message) {
        if (closed || !dialog.open) return;
        mediaStarted = false;
        if (player) player.pause();
        status.textContent = message;
        started = performance.now();
        armWatchdog(10000);
    }
    if (prefs.effects && prefs.volume > 0) {
        player = new window.Audio('jarvis-startup.mp3#t=0,10');
        player.preload = 'auto';
        player.volume = prefs.volume/100;
        // V2.8.3 Automatic startup audio
        let audioUnavailable = false;

        function audioFailed() {
            if (closed || audioUnavailable) return;
            audioUnavailable = true;
            silentFallback(
                'Startup audio unavailable. Continuing silently.'
            );
        }

        function attemptPlay() {
            if (closed || attempting || mediaStarted ||
                audioUnavailable || !dialog.open) return;

            attempting = true;

            player.play().then(() => {
                attempting = false;

                if (closed || !dialog.open) {
                    player.pause();
                    return;
                }

                mediaStarted = true;
                status.textContent = 'Initializing workspace...';
                armWatchdog(15000);

            }).catch(error => {
                attempting = false;

                if (closed || !dialog.open) return;

                if (player.error ||
                    error.name === 'NotSupportedError') {
                    audioFailed();
                } else {
                    status.textContent =
                        'Tap anywhere to enable startup audio.';
                }
            });
        }

        player.addEventListener('timeupdate', () => {
            if (mediaStarted &&
                player.currentTime >= bootSeconds) {
                finish();
            }
        });

        player.addEventListener('ended', () => {
            if (mediaStarted) finish();
        });

        player.addEventListener('error', audioFailed);

        dialog.addEventListener('click', event => {
            if (!event.isTrusted ||
                event.target.closest('.jc-skip')) return;

            attemptPlay();
        });
        attemptPlay();
    }
    armWatchdog(10000);
    frame = requestAnimationFrame(update);
    return true;
  }
  function autoBoot() {
    if (!motionAllowed()) return;
    try { if (sessionStorage.getItem(bootKey)) return; sessionStorage.setItem(bootKey, '1'); } catch { return; }
    showBoot();
  }
  const commands = {
    about: ['about','About me'], work: ['work','Work history'], experience: ['work','Work history'],
    projects: ['projects','Projects'], skills: ['skills','Skills'], education: ['edu','Education and certifications'],
    resume: ['resume','Resume'], contact: ['contact','Contact'], photo: ['photo','Profile photo']
  };
  const help = [
    'PORTFOLIO COMMANDS', 'about · work · experience · projects · skills', 'education · resume · contact · photo · portfolio', '',
    'WORKSPACE COMMANDS', 'settings · theme · wallpaper · date · time', 'clear · help · exit · boot', '',
    'Tip: use ↑ and ↓ for command history. This is a portfolio navigator, not a system shell.'
  ].join('\n');
  function openTerminal() {
    const body = document.createElement('section');
    body.className = 'jc-terminal';
    body.innerHTML = '<header class="jc-terminal-head"><span>ONE.OPT // COMMAND MODULE</span><span>PORTFOLIO NAVIGATION</span></header><div class="jc-output" role="log" aria-live="polite" aria-label="Command output" tabindex="0"></div><div class="jc-quick" aria-label="Quick commands"></div><form class="jc-form"><label for="jc-input">one.opt &gt;</label><input id="jc-input" aria-label="Portfolio command" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="160" placeholder="Type help…"><button type="submit" class="fu-control">Run</button></form><p class="jc-hint">Commands open portfolio files only. No operating system or network access.</p>';
    const output = body.querySelector('.jc-output');
    const input = body.querySelector('input');
    const history = [];
    let position = 0, draft = '';
    let win;
    function print(message, type='') {
      const line = document.createElement('div'); line.className = 'jc-line' + (type ? ' jc-'+type : '');
      line.textContent = message; output.append(line);
      while(output.children.length > 100) output.firstElementChild.remove();
      output.scrollTop = output.scrollHeight;
    }
    print('One.opt Command Interface / Ready', 'success');
    print('Type help or choose a shortcut to explore.');
    function run(raw) {
      const value = raw.trim(); if (!value) return;
      const command = value.toLowerCase();
      history.push(value); if(history.length > 50) history.shift(); position=history.length; draft=''; input.value='';
      if (command === 'clear' || command === 'cls') { output.replaceChildren(); return; }
      print('one.opt > '+value, 'prompt');
      if (Object.hasOwn(commands, command)) {
        const [id,label] = commands[command]; const file = F(id);
        if (file) { print('Opening '+label+'…', 'success'); openFile(file); } else print('This portfolio file is not available.', 'warn');
        return;
      }
      switch(command) {
        case 'help': print(help); break;
        case 'portfolio': case 'explorer': print('Opening File Explorer…','success'); openExplorer(); break;
        case 'settings': case 'personalize': print('Opening Personalization…','success'); desktop.querySelector('.fu-open-settings').click(); break;
        case 'theme': print('Active palette: '+(desktop.querySelector('.hud-active-theme')?.textContent || 'Current theme')); break;
        case 'wallpaper': print('Wallpaper: '+({geometry:'Arc reactor HUD',orbit:'Orbital scanner',solid:'Solid'}[root.dataset.fuWall] || 'Current wallpaper')); break;
        case 'date': print(new Date().toLocaleDateString([], {dateStyle:'full'})); break;
        case 'time': print(new Date().toLocaleTimeString()); break;
        case 'boot': if(!showBoot()) print('Intro unavailable while motion is disabled or a welcome is already open.', 'warn'); break;
        case 'exit': case 'close': win?.el?.querySelector('.wb.x')?.click(); break;
        default: print('Unknown command. Type help to see available commands.', 'warn');
      }
    }
    body.querySelector('form').addEventListener('submit', e => { e.preventDefault(); run(input.value); });
    input.addEventListener('keydown', e => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault(); if (!history.length) return;
      if (position === history.length && e.key === 'ArrowUp') draft=input.value;
      position = Math.max(0,Math.min(history.length,position+(e.key==='ArrowUp'?-1:1)));
      input.value = position === history.length ? draft : history[position];
    });
    for (const name of ['help','projects','skills','contact','settings','clear']) {
      const b = document.createElement('button'); b.type='button'; b.className='fu-control'; b.textContent=name;
      b.addEventListener('click', () => run(name)); body.querySelector('.jc-quick').append(b);
    }
    win = openWindow({id:'jc-terminal',title:'One.opt - Command Terminal',icon,body,w:680,h:460});
    win?.el?.querySelector('.jc-form input')?.focus({preventScroll:true});
  }
  function launchButton(compact=false) {
    const b=document.createElement('button'); b.type='button'; b.className='fu-control jc-launch'; b.dataset.jcLaunch='';
    b.setAttribute('aria-label','Open command terminal'); b.title='Command Terminal'; b.innerHTML=icon+(compact?'':'<span>Command Terminal</span>');
    b.addEventListener('click', () => { if(!menu.hidden)toggleStart(false); openTerminal(); }); return b;
  }
  items.prepend(launchButton());
  const pins=document.querySelector('.fu-pins'); if(pins)pins.append(launchButton(true));
  const top=desktop.querySelector('.fu-top'); if(top)top.insertBefore(launchButton(true),desktop.querySelector('.fu-open-settings'));
  autoBoot();
})();
