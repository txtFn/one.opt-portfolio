/* One.opt V2.7.1 — unified Quick Settings and clock flyout. Load after jarvis-audio.js. */
(() => {
  'use strict';
  const root = document.documentElement;
  const desktop = document.getElementById('desktop');
  const items = document.getElementById('startitems');
  const tasks = document.getElementById('tasks');
  if (!desktop || !items || !tasks || !desktop.querySelector('.fu-open-settings') ||
      typeof openWindow !== 'function' || typeof toggleStart !== 'function' ||
      typeof openExplorer !== 'function' || typeof F !== 'function' || typeof openFile !== 'function') return;

  const key = 'oneopt.jarvis.advanced.v1';
  const defaults = { glow: 50, widgets: true, cursor: true, effects: 'full' };
  function normalize(v) {
    v = v && typeof v === 'object' ? v : {};
    return {
      glow: Number.isFinite(v.glow) ? Math.round(Math.max(0, Math.min(100, v.glow))) : defaults.glow,
      widgets: typeof v.widgets === 'boolean' ? v.widgets : defaults.widgets,
      cursor: typeof v.cursor === 'boolean' ? v.cursor : defaults.cursor,
      effects: ['auto', 'full', 'low'].includes(v.effects) ? v.effects : defaults.effects
    };
  }
  let prefs = {...defaults};
  try { prefs = normalize(JSON.parse(localStorage.getItem(key))); } catch {}
  const compact = matchMedia('(max-width:760px), (pointer:coarse)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const low = () => prefs.effects === 'low' || (prefs.effects === 'auto' && compact.matches);
  const motion = () => !low() && !reduced.matches && root.dataset.fuMotion !== 'off';
  const paletteNames = {obsidian:'Obsidian Teal', titanium:'Midnight Titanium', amber:'Cyber Amber', nord:'Arctic Nord', emerald:'Deep Emerald', violet:'Midnight Violet', classic:'One.opt Classic'};
  let lastDetail = '', lastCursor = '';
  function updateCursor() {
    const value = root.style.getPropertyValue('--fu-detail').trim();
    const color = /^#[\da-f]{6}$/i.test(value) ? value : '#468B97';
    if (lastDetail === color && lastCursor === String(prefs.cursor)) return;
    lastDetail = color; lastCursor = String(prefs.cursor);
    const make = (path,x,y) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28"><path d="${path}" fill="#080F14" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/><path d="M5 4L12 10" stroke="#E7E6DD" stroke-width="1.2" stroke-linecap="round"/></svg>`)}") ${x} ${y}`;
    root.style.setProperty('--jx-cursor-arrow', make('M3 2L3 23L9 16L14 25L18 23L13 14L23 13Z',3,2)+', auto');
    root.style.setProperty('--jx-cursor-hand', make('M8 3Q5 3 5 6V18L3 15Q1 13 1 17L7 25H20L23 15Q23 11 20 11L18 10L14 9L11 10V6Q11 3 8 3Z',8,3)+', pointer');
  }
  function apply() {
    root.dataset.jxEffects = low() ? 'low' : 'full';
    root.dataset.jxWidgets = prefs.widgets ? 'on' : 'off';
    root.dataset.jxCursor = prefs.cursor ? 'on' : 'off';
    root.style.setProperty('--jx-glow-pct', (prefs.glow * .4).toFixed(1)+'%');
    root.style.setProperty('--jx-glow-radius', (prefs.glow * .12).toFixed(1)+'px');
    root.style.setProperty('--jx-glow-large', (prefs.glow * .44).toFixed(1)+'px');
    updateCursor(); syncControls(); updateReadouts();
  }
  function save() {
    apply(); let saved = true;
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch { saved = false; }
    document.querySelectorAll('.jx-status').forEach(e => e.textContent = saved ? 'HUD preferences saved on this browser.' : 'Applied for this page; browser storage unavailable.');
  }
  function syncControls() {
    document.querySelectorAll('.jx-settings').forEach(s => {
      s.querySelector('[data-jx="motion"]').checked = root.dataset.fuMotion !== 'off';
      s.querySelector('[data-jx="glow"]').value = prefs.glow;
      s.querySelector('.jx-value').textContent = prefs.glow+'%';
      s.querySelector('[data-jx="widgets"]').checked = prefs.widgets;
      s.querySelector('[data-jx="cursor"]').checked = prefs.cursor;
      s.querySelector('[data-jx="effects"]').value = prefs.effects;
      s.querySelector('.jx-effective').textContent = `Current rendering: ${low()?'Low effects':'Full effects'}${reduced.matches || root.dataset.fuMotion==='off' ? ' · motion disabled' : ''}.`;
    });
  }

  /* Tab session start: numeric local timestamp only; no tracking or network. */
  let sessionStart = Date.now();
  try {
    const previous = Number(sessionStorage.getItem('oneopt.jarvis.hud.sessionStart'));
    if (previous > 0 && previous <= sessionStart) sessionStart = previous;
    else sessionStorage.setItem('oneopt.jarvis.hud.sessionStart', String(sessionStart));
  } catch {}
  const pad = n => String(n).padStart(2,'0');
  function elapsed() { const s=Math.max(0, Math.floor((Date.now()-sessionStart)/1000)); return `${pad(Math.floor(s/3600))}:${pad(Math.floor(s/60)%60)}:${pad(s%60)}`; }
  const displayTheme = () => desktop.querySelector('.hud-active-theme')?.textContent.trim() || paletteNames.obsidian;
  function calendar(container, today) {
    const stamp = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
    if (container.dataset.stamp === stamp) return;
    container.dataset.stamp = stamp;
    const y=today.getFullYear(), m=today.getMonth(), start=new Date(y,m,1).getDay(), days=new Date(y,m+1,0).getDate();
    const caption=document.createElement('caption'); caption.textContent=today.toLocaleDateString([], {month:'long',year:'numeric'});
    const table=document.createElement('table'); table.className='jx-calendar'; table.append(caption);
    const header=table.createTHead().insertRow();
    ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(d=>{const th=document.createElement('th');th.scope='col';th.textContent=d;header.append(th);});
    const body=table.createTBody();
    for(let week=0;week<Math.ceil((start+days)/7);week++) {
      const row=body.insertRow();
      for(let day=0;day<7;day++) {
        const cell=row.insertCell(), n=week*7+day-start+1;
        if(n<1 || n>days) continue;
        cell.textContent=n;
        if(n===today.getDate()) {cell.className='jx-today';cell.setAttribute('aria-current','date');cell.setAttribute('aria-label', `${today.toLocaleDateString()} (today)`);}
      }
    }
    container.replaceChildren(table);
  }
  function updateReadouts() {
    const now=new Date();
    const trayClock=document.getElementById('clock');
    if(trayClock && !trayClock.querySelector('.d')){trayClock.textContent=now.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});const date=document.createElement('span');date.className='d';date.append(document.createElement('br'),document.createTextNode(now.toLocaleDateString([], {month:'numeric',day:'numeric',year:'numeric'})));trayClock.append(date);}
    document.querySelectorAll('.jx-session').forEach(el=>el.textContent=elapsed());
    document.querySelectorAll('.jx-time').forEach(el=>el.textContent=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'}));
    document.querySelectorAll('.jx-date').forEach(el=>el.textContent=now.toLocaleDateString([], {weekday:'long',month:'short',day:'numeric',year:'numeric'}));
    document.querySelectorAll('.jx-theme').forEach(el=>el.textContent=displayTheme());
    document.querySelectorAll('.jx-rendering').forEach(el=>el.textContent=low()?'Low effects':'Full effects');
    document.querySelectorAll('.jx-calendar-host').forEach(el=>calendar(el,now));
  }
  const hudInfo=desktop.querySelector('.hud-info');
  if (hudInfo) hudInfo.insertAdjacentHTML('beforeend','<span class="jx-widget-label">TAB SESSION</span><strong class="jx-session">00:00:00</strong><button class="fu-control jx-dashboard-launch" type="button">Open HUD dashboard</button>');
  const oldClock=document.getElementById('clock');
  const clock=document.createElement('button');clock.type='button';clock.id='clock';clock.className=oldClock.className;clock.innerHTML=oldClock.innerHTML;clock.setAttribute('aria-label','Date and time — open HUD dashboard');clock.setAttribute('aria-controls','jx-clock-panel');clock.setAttribute('aria-expanded','false');oldClock.replaceWith(clock);
  const dashboard=document.createElement('section');dashboard.id='jx-clock-panel';dashboard.className='jtray-pop jx-clock-pop';dashboard.hidden=true;dashboard.setAttribute('aria-label','HUD dashboard');
  dashboard.innerHTML='<header class="jtray-head"><strong>HUD Dashboard</strong><button type="button" class="jtray-dismiss" aria-label="Close HUD dashboard">×</button></header><div class="jtray-body jx-dashboard"><div class="jx-clock-card"><span>LOCAL TIME</span><strong class="jx-time"></strong><span class="jx-date"></span></div><div class="jx-metrics"><div><span>Tab session</span><strong class="jx-session"></strong></div><div><span>Active palette</span><strong class="jx-theme"></strong></div><div><span>Rendering</span><strong class="jx-rendering"></strong></div></div><div class="jx-calendar-host"></div><div class="jx-links"><button type="button" class="fu-control" data-jx-link="portfolio">Portfolio</button><button type="button" class="fu-control" data-jx-link="settings">Personalize</button></div></div>';
  document.body.append(dashboard);
  function closeDashboard(restore=false){dashboard.hidden=true;clock.setAttribute('aria-expanded','false');if(restore)clock.focus({preventScroll:true});}
  function openDashboard(){if(!dashboard.hidden){closeDashboard(true);return;}if(!document.getElementById('startmenu').hidden)toggleStart(false);document.dispatchEvent(new CustomEvent('oneopt:tray-open',{detail:dashboard}));dashboard.hidden=false;clock.setAttribute('aria-expanded','true');updateReadouts();dashboard.querySelector('.jtray-dismiss').focus({preventScroll:true});}
  clock.addEventListener('click',openDashboard);dashboard.querySelector('.jtray-dismiss').addEventListener('click',()=>closeDashboard(true));
  dashboard.querySelectorAll('[data-jx-link]').forEach(b=>b.addEventListener('click',()=>{closeDashboard();if(b.dataset.jxLink==='portfolio')openExplorer();else desktop.querySelector('.fu-open-settings').click();}));
  desktop.querySelector('.jx-dashboard-launch')?.addEventListener('click',openDashboard);
  document.addEventListener('oneopt:tray-open',e=>{if(e.detail!==dashboard)closeDashboard();});
  document.addEventListener('pointerdown',e=>{if(!dashboard.hidden&&!dashboard.contains(e.target)&&!e.target.closest('#clock,.jx-dashboard-launch,.jx-open-dashboard'))closeDashboard();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dashboard.hidden){e.preventDefault();e.stopImmediatePropagation();closeDashboard(true);}},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)closeDashboard();});
  // No HUD Dashboard entry in Start; the taskbar clock is the launcher.
  function installQuickVisuals() {
    const quick=document.getElementById('ja-quick-panel');
    const body=quick?.querySelector('.jtray-body');
    if(!body || body.querySelector('.jx-settings'))return;
    // Keep volume and audio toggles immediately accessible; tuck optional tests away.
    const audioTitle=document.createElement('h3');audioTitle.className='jx-quick-heading';audioTitle.textContent='Audio';body.prepend(audioTitle);
    const audioActions=body.querySelector('.ja-actions'), audioStatus=body.querySelector('.ja-save');
    if(audioActions && audioStatus){const more=document.createElement('details');more.className='jx-audio-more';more.innerHTML='<summary>More audio controls</summary>';audioActions.before(more);more.append(audioActions,audioStatus);}
    const section=document.createElement('fieldset');section.className='jx-settings';
    section.innerHTML='<legend>Visual settings</legend><div class="jx-quick-tiles"><label><input type="checkbox" data-jx="motion"> <span>Animations</span></label><label><input type="checkbox" data-jx="widgets"> <span>Desktop widgets</span></label><label><input type="checkbox" data-jx="cursor"> <span>Custom HUD cursor</span></label></div><h3 class="jx-quick-heading">Advanced HUD</h3><label class="jx-slider-label" for="jx-quick-glow">Glow intensity <output class="jx-value" for="jx-quick-glow">50%</output></label><input id="jx-quick-glow" type="range" min="0" max="100" step="5" data-jx="glow"><label for="jx-effects-select">Rendering quality</label><select id="jx-effects-select" data-jx="effects"><option value="auto">Automatic</option><option value="full">Full effects</option><option value="low">Low effects</option></select><p class="jx-effective"></p><p class="jtray-note">Widgets appear on wide screens; cursor is for mouse devices. Reduced-motion preferences are respected.</p><button type="button" class="fu-control jx-reset">Reset visual settings</button><p class="jx-status" role="status"></p>';
    body.append(section);
    let motionSaved=true;
    document.addEventListener('oneopt:theme-saved',e=>{motionSaved=e.detail?.persisted===true;syncControls();});
    function setMotion(enabled){motionSaved=false;document.dispatchEvent(new CustomEvent('oneopt:motion-change',{detail:{enabled}}));syncControls();return motionSaved;}
    section.querySelector('[data-jx="glow"]').addEventListener('input',e=>{prefs.glow=Number(e.target.value);save();});
    section.addEventListener('change',e=>{const field=e.target.dataset.jx;if(field==='motion'){const persisted=setMotion(e.target.checked);section.querySelector('.jx-status').textContent=persisted?'Motion preference saved on this browser.':'Motion applied for this page; storage unavailable.';return;}if(field==='widgets'||field==='cursor')prefs[field]=e.target.checked;else if(field==='effects')prefs.effects=e.target.value;else return;save();});
    section.querySelector('.jx-reset').addEventListener('click',()=>{prefs={...defaults};const persisted=setMotion(true);save();if(!persisted)section.querySelector('.jx-status').textContent+=' Motion preference could not be saved.';});
    syncControls();
  }
  installQuickVisuals();

  /* Preserve main.js window manager and event handlers; animate close-button
     actions only, not Escape or the microphone window (immediate release). */
  const prepared=new WeakSet();
  function prepareWindow(el) {
    if (prepared.has(el)) return; prepared.add(el);
    if(motion()){el.classList.add('jx-arriving');setTimeout(()=>el.classList.remove('jx-arriving'),480);}
    const b=el.querySelector('.wb.x');const original=b?.onclick;
    if(typeof original!=='function')return;
    let closing=false;
    b.onclick=function(event){
      if(closing)return;
      if(!motion()||el.querySelector('.ja-app')||typeof el.animate!=='function')return original.call(b,event);
      closing=true;el.classList.add('jx-closing');
      const finish=()=>{if(el.isConnected)original.call(b,event);};
      try{const a=el.animate([{opacity:1},{opacity:0}],{duration:150,easing:'ease-in',fill:'forwards'});a.finished.then(finish,finish);}catch{finish();}
    };
  }
  function syncWindows() {
    // Read current window state; never change the application's geometry or stack.
    const active=typeof wins!=='undefined' ? wins.find(w=>w.active&&!w.el.classList.contains('min'))?.el : null;
    desktop.querySelectorAll(':scope > .win').forEach(el=>{prepareWindow(el);el.classList.toggle('jx-active',el===active);});
  }
  new MutationObserver(syncWindows).observe(desktop,{childList:true});
  new MutationObserver(syncWindows).observe(tasks,{childList:true});
  // Observe palette and motion changes from the original settings module.
  new MutationObserver(()=>{updateCursor();syncControls();updateReadouts();}).observe(root,{attributes:true,attributeFilter:['style','data-fu-motion','data-fu-wall']});
  compact.addEventListener('change',apply);reduced.addEventListener('change',apply);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateReadouts();});
  setInterval(()=>{if(!document.hidden)updateReadouts();},1000);
  apply();syncWindows();
})();
