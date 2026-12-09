/* One.opt V2.7 — compact microphone + Quick Settings. Preserves V2.4.2 audio. */
(() => {
  'use strict';
  const desktop = document.getElementById('desktop'), items = document.getElementById('startitems'), menu = document.getElementById('startmenu');
  if (!desktop || !items || !menu || !desktop.querySelector('[data-jc-launch]') || typeof openWindow !== 'function' || typeof F !== 'function') return;
  if (document.querySelector('[data-ja-launch]')) return;
  const micIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6"/></svg>';
  const defaults = {effects:true, speech:false, volume:35};
  const key = 'oneopt.jarvis.audio.v1';
  let prefs = {...defaults};
  try { const p=JSON.parse(localStorage.getItem(key)); if(p && typeof p==='object') prefs={effects:p.effects!==false,speech:p.speech===true,volume:Number.isFinite(p.volume)?Math.max(0,Math.min(100,p.volume)):35}; } catch {}
  const Audio = window.AudioContext || window.webkitAudioContext;
  const NativeRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const LocalRecognition = window.OneOptLocalRecognition;
  const isOpera = /OPR\/|Opera/i.test(navigator.userAgent);
  const Recognition = (isOpera && LocalRecognition)
      ? LocalRecognition
      : (NativeRecognition || LocalRecognition);
  const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  let audio, lastTone=0, currentSpeech=null, activeRecognition=null;
  const shown = el => !!el?.isConnected && !el.closest('[hidden], .win.min') && !document.hidden;
  function stopSpeech(){ if(canSpeak && currentSpeech){ currentSpeech=null; window.speechSynthesis.cancel(); } }
  function save(){if(!prefs.effects||prefs.volume===0)startupPending=false;let ok=true;try{localStorage.setItem(key,JSON.stringify(prefs));}catch{ok=false;} sync();document.querySelectorAll('.ja-save').forEach(el=>el.textContent=ok?'Audio preferences saved.':'Applied for this page only.');}
  function sync(){document.querySelectorAll('.ja-effects').forEach(e=>e.checked=prefs.effects);document.querySelectorAll('.ja-speech').forEach(e=>e.checked=prefs.speech);document.querySelectorAll('.ja-volume').forEach(e=>e.value=prefs.volume);document.querySelectorAll('.ja-volume-label').forEach(e=>e.textContent=prefs.volume+'%'); const toggle=document.getElementById('ja-quick-toggle'); if(toggle){const muted=!prefs.effects||prefs.volume===0;toggle.classList.toggle('ja-muted',muted);toggle.title='Quick Settings — '+(muted?'interface sounds muted':prefs.volume+'% volume');toggle.querySelector('.ja-volume-symbol')?.classList.toggle('ja-muted',muted);toggle.setAttribute('aria-label',toggle.title);}}
  function unlock(){
    if(!Audio||!prefs.effects||prefs.volume===0||document.hidden)return Promise.resolve(false);
    try{audio ||= new Audio();if(audio.state==='running')return Promise.resolve(true);return audio.resume().then(()=>audio.state==='running',()=>false);}catch{return Promise.resolve(false);}
  }
  function tone(kind='click',force=false){
    if(!prefs.effects||!Audio||!audio||audio.state!=='running'||prefs.volume===0||document.hidden||activeRecognition)return false;
    const now=performance.now();if(!force&&now-lastTone<100)return false;lastTone=now;
    // V2.7.3 Arc Reactor Audio
    if (kind === 'boot') {
        try {
            const start = audio.currentTime;
            const vol = prefs.volume / 100;

            function synth(offset, duration, from,
                           to, type, amplitude) {
                const t = start + offset;
                const o = audio.createOscillator();
                const g = audio.createGain();

                o.type = type;
                o.frequency.setValueAtTime(from, t);
                o.frequency.exponentialRampToValueAtTime(
                    to, t + duration
                );

                g.gain.setValueAtTime(0.0001, t);
                g.gain.exponentialRampToValueAtTime(
                    Math.max(0.0002, amplitude * vol),
                    t + Math.min(0.035, duration * 0.2)
                );
                g.gain.exponentialRampToValueAtTime(
                    0.0001, t + duration
                );

                o.connect(g);
                g.connect(audio.destination);

                o.start(t);
                o.stop(t + duration + 0.005);

                o.onended = () => {
                    o.disconnect();
                    g.disconnect();
                };
            }

            // Reactor ignition
            synth(0.00, 0.85, 42, 135, 'triangle', 0.14);
            synth(0.06, 0.72, 84, 270, 'sine', 0.08);

            // Mechanical locking and assembly
            [0.25, 0.48, 0.73].forEach(t => {
                synth(t, 0.08, 320, 70, 'triangle', 0.12);
                synth(t, 0.06, 1800, 450, 'triangle', 0.05);
                synth(t, 0.045, 2700, 900, 'square', 0.012);
            });

            // Electronic servo and HUD scan
            synth(0.45, 0.55, 160, 780, 'triangle', 0.045);
            synth(0.75, 0.50, 420, 1800, 'sine', 0.065);
            synth(0.95, 0.28, 1200, 480, 'sine', 0.035);

            // System online confirmation
            synth(1.20, 0.22, 440, 440, 'sine', 0.09);
            synth(1.34, 0.22, 660, 660, 'sine', 0.07);
            synth(1.48, 0.27, 880, 880, 'sine', 0.08);
            synth(1.48, 0.27, 1320, 1320, 'sine', 0.025);

            return true;
        } catch {
            return false;
        }
    }
    const notes={click:[520],open:[440,660],close:[620,390],ready:[330,495,660],boot:[261.63,392,523.25,659.25],error:[220,180]}[kind]||[520];
    try{notes.forEach((hz,i)=>{const boot=kind==='boot',duration=boot ? .26 : .11,t=audio.currentTime+i*(boot ? .13 : .07),o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,(boot ? .045 : .055)*prefs.volume/100),t+(boot ? .035 : .012));g.gain.exponentialRampToValueAtTime(.0001,t+duration-.015);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration);o.onended=()=>{o.disconnect();g.disconnect();};});return true;}catch{return false;}
  }
  // The command module creates the first-visit welcome before this script loads.
  // If autoplay is denied, defer its chime until the first suitable trusted gesture.
  const intro = document.querySelector('.jc-boot[open]');
  let startupPending = false; // V2.7.4: command module owns startup media.
  function startup(){
    if(!startupPending)return false;
    if(tone('boot',true)){startupPending=false;intro?.querySelector('.ja-intro-sound')?.remove();return true;}
    return false;
  }
  if(startupPending && Audio){
    try{audio ||= new Audio();startup();}catch{}
    if(startupPending){
      const button=document.createElement('button');button.type='button';button.className='fu-control ja-intro-sound';button.textContent='Play intro sound';
      intro.querySelector('.jc-skip')?.before(button);
    }
  }
  document.addEventListener('click',e=>{
    if(!e.isTrusted)return;
    const b=e.target.closest('button,a.btn');
    if(b?.closest('.jc-boot') && b.matches('.jc-skip')){startupPending=false;return;}
    if(b?.closest('.ja-pop, [data-ja-launch], #ja-quick-toggle'))return; // never play over microphone activation or audio settings
    if(!prefs.effects||prefs.volume===0){startupPending=false;return;}
    const kind=b?.matches('.wb.x,.wb.mn')?'close':b?.matches('.dicon,.task,.fu-pins button')?'open':'click';
    const shouldTone=!!b&&!b.disabled&&!b.closest('.jc-boot');
    // Resume within the user gesture, then play after the context is actually ready.
    unlock().then(ready=>{if(!ready||activeRecognition||document.hidden)return;if(startup())return;if(shouldTone)tone(kind);});
  },true);
  intro?.addEventListener('cancel',()=>{startupPending=false;});
  intro?.addEventListener('keydown',e=>{if(e.key==='Escape')startupPending=false;},true);

  function say(message,owner){if(!prefs.speech||!canSpeak||prefs.volume===0||activeRecognition||!shown(owner))return;try{stopSpeech();const u=new SpeechSynthesisUtterance(message);u.lang='en-US';u.rate=.96;u.volume=prefs.volume/100;currentSpeech={utterance:u,owner};u.onend=u.onerror=()=>{if(currentSpeech?.utterance===u)currentSpeech=null;};window.speechSynthesis.speak(u);}catch{currentSpeech=null;}}
  const routes={about:['about','About me'],work:['work','Work history'],experience:['work','Work history'],projects:['projects','Projects'],skills:['skills','Technical skills'],education:['edu','Education and certifications'],certifications:['edu','Education and certifications'],resume:['resume','Resume'],contact:['contact','Contact'],photo:['photo','Profile photo']};
  const themes={'obsidian teal':'obsidian','midnight titanium':'titanium','cyber amber':'amber','arctic nord':'nord','deep emerald':'emerald','midnight violet':'violet','one opt classic':'classic','oneopt classic':'classic'};
  const normalize=s=>s.toLowerCase().replace(/[.?!,]/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:hey jarvis |jarvis |one opt )/,'').replace(/^(?:please )/,'').replace(/ please$/,'');
  function route(raw){
    let q=normalize(raw);if(!q)return 'Enter a command or use the microphone.';
    const match=q.match(/^(?:change|set|switch)(?: the)? theme(?: to)? (.+)$/)||q.match(/^theme (.+)$/);
    if(match){const id=Object.hasOwn(themes,match[1])?themes[match[1]]:null;if(!id)return 'Unknown palette. Try change theme to Deep Emerald.';desktop.querySelector('.fu-open-settings')?.click();const b=desktop.querySelector(`.fu-settings [data-pref="palette"][data-value="${id}"]`);if(!b)return 'Personalization is not available.';b.click();return 'Theme changed to '+b.textContent.trim()+'.';}
    q=q.replace(/^(?:open|show|launch|view)(?: me)?(?: my| the)? /,'');
    const alias={'about me':'about','work history':'work','technical skills':'skills','file explorer':'portfolio','explorer':'portfolio','personalization':'settings','personalize':'settings','my portfolio':'portfolio','command terminal':'terminal','command prompt':'terminal','profile photo':'photo','what time is it':'time','what is the date':'date','what can you do':'help','what is your name':'help'};
    q=Object.hasOwn(alias,q)?alias[q]:q;
    if(Object.hasOwn(routes,q)){const [id,label]=routes[q],f=F(id);if(!f)return 'That portfolio file is unavailable.';openFile(f);return 'Opening '+label+'.';}
    if(q==='portfolio'){openExplorer();return 'Opening File Explorer.';}
    if(q==='settings'){desktop.querySelector('.fu-open-settings')?.click();return 'Opening Personalization.';}
    if(q==='terminal'){desktop.querySelector('.fu-top [data-jc-launch]')?.click();return 'Opening Command Terminal.';}
    if(q==='time')return 'Local time is '+new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+'.';
    if(q==='date')return new Date().toLocaleDateString([], {dateStyle:'full'});
    if(q==='theme')return 'Active theme: '+(desktop.querySelector('.hud-active-theme')?.textContent||'Current palette')+'.';
    if(q==='help')return 'Try open projects, show technical skills, open resume, open personalization, open terminal, or change theme to Deep Emerald.';
    return 'Command not recognized. Try help. Only portfolio navigation commands are supported.';
  }
  function cancelMic(message='Listening stopped.'){
    const a=activeRecognition;if(!a)return;activeRecognition=null;clearTimeout(a.timer);try{a.rec?.abort();}catch{}a.finish(message);
  }
  // Compact overlays are independent of the portfolio window manager.
  const speaker='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><g class="ja-waves"><path d="M15 9q3 3 0 6m3-9q6 6 0 12"/></g><path class="ja-mute-mark" d="m16 9 5 6m0-6-5 6"/></svg>';
  const clock=document.getElementById('clock');
  const quickToggle=document.createElement('button');quickToggle.type='button';quickToggle.id='ja-quick-toggle';quickToggle.className='fu-control ja-tray-button';quickToggle.setAttribute('aria-controls','ja-quick-panel');quickToggle.setAttribute('aria-expanded','false');quickToggle.innerHTML='<span class="ja-volume-symbol">'+speaker+'</span>';
  clock.before(quickToggle);
  const quick=document.createElement('section');quick.id='ja-quick-panel';quick.className='ja-pop jtray-pop';quick.hidden=true;quick.setAttribute('aria-label','Quick Settings');
  quick.innerHTML=`<header class="jtray-head"><strong>Quick Settings</strong><button type="button" class="jtray-dismiss" aria-label="Close Quick Settings">×</button></header><div class="jtray-body"><div class="ja-tiles"><label><input class="ja-effects" type="checkbox"><span>Interface sounds</span></label><label><input class="ja-speech" type="checkbox"><span>Spoken responses</span></label></div><label class="ja-volume-row">${speaker}<span>Volume</span><output class="ja-volume-label"></output><input class="ja-volume" type="range" min="0" max="100" step="5" aria-label="Website audio volume"></label><p class="jtray-note">Controls One.opt audio only, not your device volume.</p><div class="ja-actions"><button type="button" class="fu-control ja-test">Test sound</button><button type="button" class="fu-control ja-welcome">Play welcome</button><button type="button" class="fu-control ja-silence">Stop voice</button><button type="button" class="fu-control ja-reset">Reset audio</button></div><p class="ja-save" role="status"></p></div>`;
  document.body.append(quick);
  const mic=document.createElement('section');mic.id='ja-mic-panel';mic.className='ja-pop jtray-pop ja-mic-pop';mic.hidden=true;mic.setAttribute('aria-label','Voice listening');
  mic.innerHTML=`<header class="jtray-head"><strong>Voice command</strong><span class="ja-indicator" role="status">READY</span><button type="button" class="jtray-dismiss" aria-label="Close voice listening">×</button></header><div class="jtray-body"><div class="ja-visual" aria-hidden="true">${micIcon}<div class="ja-bars">${'<i></i>'.repeat(7)}</div></div><p class="ja-response" role="status">Say “Open projects”.</p><p class="ja-heard" hidden></p><p class="jtray-note">Your browser may send speech to its recognition service. One.opt does not store recordings or transcripts.</p><div class="ja-actions"><button type="button" class="fu-control ja-retry">Listen again</button><button type="button" class="fu-control ja-stop" disabled>Stop listening</button></div><button type="button" class="fu-control ja-terminal">Open Command Terminal</button></div>`;
  document.body.append(mic);
  const indicator=mic.querySelector('.ja-indicator'),response=mic.querySelector('.ja-response'),heard=mic.querySelector('.ja-heard'),retry=mic.querySelector('.ja-retry'),stop=mic.querySelector('.ja-stop');
  function micState(state,message){indicator.textContent=state;response.textContent=message;mic.classList.toggle('ja-listening',state==='LISTENING'||state==='SPEECH DETECTED');retry.disabled=!!activeRecognition||!Recognition||!window.isSecureContext;stop.disabled=!activeRecognition;}
  function finish(message){micState('READY',message||'Ready.');}
  function setLaunchExpanded(value){document.querySelectorAll('[data-ja-launch]').forEach(b=>b.setAttribute('aria-expanded',String(value)));}
  let micTrigger=null, quickTrigger=null;
  function closeMic(restore=false){cancelMic();stopSpeech();mic.hidden=true;setLaunchExpanded(false);if(restore&&micTrigger?.isConnected)micTrigger.focus({preventScroll:true});}
  function closeQuick(restore=false){if(currentSpeech?.owner===quick)stopSpeech();quick.hidden=true;quickToggle.setAttribute('aria-expanded','false');if(restore)(quickTrigger||quickToggle).focus({preventScroll:true});}
  function announceOpen(panel){document.dispatchEvent(new CustomEvent('oneopt:tray-open',{detail:panel}));}
  function showQuick(trigger=quickToggle){if(!menu.hidden)toggleStart(false);announceOpen(quick);quickTrigger=trigger;quick.hidden=false;quickToggle.setAttribute('aria-expanded','true');sync();quick.querySelector('.ja-volume').focus({preventScroll:true});}
  quickToggle.addEventListener('click',()=>quick.hidden?showQuick():closeQuick(true));
  quick.querySelector('.jtray-dismiss').addEventListener('click',()=>closeQuick(true));
  mic.querySelector('.jtray-dismiss').addEventListener('click',()=>closeMic(true));
  document.addEventListener('oneopt:tray-open',e=>{if(e.detail!==quick)closeQuick();if(e.detail!==mic&&!mic.hidden)closeMic();});
  document.addEventListener('pointerdown',e=>{if(!quick.hidden&&!quick.contains(e.target)&&!e.target.closest('#ja-quick-toggle,.ja-settings-link'))closeQuick();if(!mic.hidden&&!mic.contains(e.target)&&!e.target.closest('[data-ja-launch]'))closeMic();});
  document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!mic.hidden||!quick.hidden){e.preventDefault();e.stopImmediatePropagation();if(!mic.hidden)closeMic(true);else closeQuick(true);}},true);
  async function listenNow(){
    if(activeRecognition)return;
    heard.hidden=true;heard.textContent='';
    if(!Recognition||!window.isSecureContext){micState('UNAVAILABLE','Speech recognition is unavailable in this browser. Try Chrome over HTTPS or use Command Terminal.');return;}
    if(!navigator.mediaDevices?.getUserMedia){micState('UNAVAILABLE','Microphone access is unavailable. Use Chrome over localhost or HTTPS.');return;}
    stopSpeech();
    const a={rec:null,owner:mic,finish,timer:null};activeRecognition=a;
    const current=()=>activeRecognition===a;
    const arm=(ms,msg)=>{clearTimeout(a.timer);a.timer=setTimeout(()=>{if(current())cancelMic(msg);},ms);};
    micState('REQUESTING','Checking microphone permission…');
    arm(30000,'Microphone permission timed out. Try again.');
    try{const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});stream.getTracks().forEach(t=>t.stop());}
    catch(err){if(current())cancelMic(({NotAllowedError:'Microphone permission denied. Check browser site settings.',NotFoundError:'No microphone found.',NotReadableError:'Microphone unavailable. Check your input device.'}[err?.name]||'Microphone check failed.')+' Use Command Terminal instead.');return;}
    if(!current())return;if(!shown(mic)){cancelMic();return;}
    let rec;try{rec=new Recognition();a.rec=rec;}catch{cancelMic('Speech service could not initialize. Try listening again or use Command Terminal.');return;}
    rec.lang='en-US';rec.continuous=false;rec.interimResults=false;rec.maxAlternatives=1;
    micState('CONNECTING','Microphone access passed. Connecting to speech recognition…');
    arm(Recognition === LocalRecognition ? 150000 : 12000,'Speech service did not connect. Try listening again or use Command Terminal.');
    rec.onstart=()=>{if(current())micState('CONNECTING','Speech engine initializing. Waiting for microphone audio…');};
    rec.onaudiostart=()=>{if(!current())return;micState('LISTENING','Listening… say a short command.');arm(15000,'No command detected. Try again.');};
    rec.onspeechstart=()=>{if(current())micState('SPEECH DETECTED','Recognizing your command…');};
    rec.onaudioend=()=>{if(current()){micState('PROCESSING','Processing your command…');arm(6000,'No recognition result. Try again.');}};
    rec.onresult=e=>{if(!current())return;const phrase=e.results?.[e.resultIndex||0]?.[0]?.transcript;activeRecognition=null;clearTimeout(a.timer);try{rec.abort();}catch{}if(!phrase){finish('No command detected. Try again.');return;}const value=phrase.trim().slice(0,160);heard.textContent=value;heard.hidden=false;let answer;try{answer=route(value);}catch{answer='Unable to open that portfolio item.';}micState('COMPLETE',answer);tone('open');say(answer,mic);};
    rec.onerror=e=>{if(!current())return;const msg={'not-allowed':'Speech recognition permission denied.','service-not-allowed':'Browser speech service unavailable.','audio-capture':'Speech recognition could not capture audio.','no-speech':'No speech detected.','local-engine':'Local voice engine failed to load. Check the voice model files.','network':'Browser speech service could not connect.','aborted':'Listening interrupted.','language-not-supported':'Speech recognition language unsupported.'}[e.error]||'Speech recognition failed.';cancelMic(msg+' Try listening again or use Command Terminal.');};
    rec.onend=()=>{if(current()){activeRecognition=null;clearTimeout(a.timer);finish('Speech recognition ended without a command. Try again.');}};
    try{rec.start();}catch{cancelMic('Speech recognition could not start. Try listening again or use Command Terminal.');}
  }
  function openMic(trigger){if(!menu.hidden)toggleStart(false);if(!mic.hidden){closeMic(true);return;}announceOpen(mic);micTrigger=trigger;mic.hidden=false;setLaunchExpanded(true);listenNow();mic.querySelector('.jtray-dismiss').focus({preventScroll:true});}
  retry.addEventListener('click',listenNow);stop.addEventListener('click',()=>cancelMic());
  mic.querySelector('.ja-terminal').addEventListener('click',()=>{closeMic();desktop.querySelector('.fu-top [data-jc-launch]')?.click();});
  const effect=quick.querySelector('.ja-effects'),speech=quick.querySelector('.ja-speech');effect.disabled=!Audio;speech.disabled=!canSpeak;
  effect.addEventListener('change',()=>{prefs.effects=effect.checked;save();if(prefs.effects)unlock().then(ok=>{if(ok)tone('ready',true);});});
  speech.addEventListener('change',()=>{prefs.speech=speech.checked;if(!prefs.speech)stopSpeech();save();});
  quick.querySelector('.ja-volume').addEventListener('input',e=>{prefs.volume=Number(e.target.value);if(!prefs.volume)stopSpeech();save();});
  quick.querySelector('.ja-test').addEventListener('click',()=>{if(!prefs.effects||!prefs.volume){quick.querySelector('.ja-save').textContent='Enable interface sounds and raise volume to test.';return;}unlock().then(ok=>{if(ok)tone('ready',true);else quick.querySelector('.ja-save').textContent='Audio is unavailable in this browser.';});});
  quick.querySelector('.ja-silence').addEventListener('click',stopSpeech);
  quick.querySelector('.ja-welcome').addEventListener('click',()=>{const status=quick.querySelector('.ja-save');if(!prefs.speech||!canSpeak||!prefs.volume){status.textContent='Enable spoken responses and raise volume to play the welcome.';return;}const message='Welcome to One.opt. Explore my projects, skills and experience.';status.textContent=message;say(message,quick);});
  quick.querySelector('.ja-reset').addEventListener('click',()=>{stopSpeech();prefs={...defaults};save();});
  function launcher(compact){const b=document.createElement('button');b.type='button';b.className='fu-control ja-launch';b.dataset.jaLaunch='';b.title='Voice command';b.setAttribute('aria-label','Start voice command');b.setAttribute('aria-controls',mic.id);b.setAttribute('aria-expanded','false');b.innerHTML=micIcon+(compact?'':'<span>Voice command</span>');b.addEventListener('click',e=>{if(e.isTrusted)openMic(b);});return b;}
  items.prepend(launcher(false));document.querySelector('.fu-pins')?.append(launcher(true));
  const top=desktop.querySelector('.fu-top');if(top)top.insertBefore(launcher(true),desktop.querySelector('.fu-open-settings'));
  function reconcile(){desktop.querySelectorAll('.fu-settings').forEach(panel=>{if(panel.querySelector('.ja-settings-link'))return;const f=document.createElement('fieldset');f.className='ja-settings-link';f.innerHTML='<legend>Quick Settings</legend><button type="button" class="fu-control">Open Quick Settings</button><p class="jtray-note">Audio, motion and advanced HUD controls.</p>';f.querySelector('button').addEventListener('click',e=>showQuick(e.currentTarget));panel.insertBefore(f,panel.querySelector('footer'));});}
  new MutationObserver(reconcile).observe(desktop,{subtree:true,childList:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){closeMic();closeQuick();stopSpeech();}});window.addEventListener('pagehide',()=>{startupPending=false;closeMic();stopSpeech();});
  sync();reconcile();
})();
