/* One.opt V2.4.2 — default interface effects and first-visit startup chime. Load after jarvis-command.js. */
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
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  let audio, lastTone=0, currentSpeech=null, activeRecognition=null;
  const shown = el => !!el?.isConnected && !el.closest('.win.min') && !document.hidden;
  function stopSpeech(){ if(canSpeak && currentSpeech){ currentSpeech=null; window.speechSynthesis.cancel(); } }
  function save(){if(!prefs.effects||prefs.volume===0)startupPending=false;let ok=true;try{localStorage.setItem(key,JSON.stringify(prefs));}catch{ok=false;} sync();document.querySelectorAll('.ja-save').forEach(el=>el.textContent=ok?'Audio preferences saved.':'Applied for this page only.');}
  function sync(){document.querySelectorAll('.ja-effects').forEach(e=>e.checked=prefs.effects);document.querySelectorAll('.ja-speech').forEach(e=>e.checked=prefs.speech);document.querySelectorAll('.ja-volume').forEach(e=>e.value=prefs.volume);document.querySelectorAll('.ja-volume-label').forEach(e=>e.textContent=prefs.volume+'%');}
  function unlock(){
    if(!Audio||!prefs.effects||prefs.volume===0||document.hidden)return Promise.resolve(false);
    try{audio ||= new Audio();if(audio.state==='running')return Promise.resolve(true);return audio.resume().then(()=>audio.state==='running',()=>false);}catch{return Promise.resolve(false);}
  }
  function tone(kind='click',force=false){
    if(!prefs.effects||!Audio||!audio||audio.state!=='running'||prefs.volume===0||document.hidden||activeRecognition)return false;
    const now=performance.now();if(!force&&now-lastTone<100)return false;lastTone=now;
    const notes={click:[520],open:[440,660],close:[620,390],ready:[330,495,660],boot:[261.63,392,523.25,659.25],error:[220,180]}[kind]||[520];
    try{notes.forEach((hz,i)=>{const boot=kind==='boot',duration=boot ? .26 : .11,t=audio.currentTime+i*(boot ? .13 : .07),o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,(boot ? .045 : .055)*prefs.volume/100),t+(boot ? .035 : .012));g.gain.exponentialRampToValueAtTime(.0001,t+duration-.015);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+duration);o.onended=()=>{o.disconnect();g.disconnect();};});return true;}catch{return false;}
  }
  // The command module creates the first-visit welcome before this script loads.
  // If autoplay is denied, defer its chime until the first suitable trusted gesture.
  const intro = document.querySelector('.jc-boot[open]');
  let startupPending = !!intro && prefs.effects && prefs.volume>0;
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
    if(b?.closest('.ja-app'))return; // never play over microphone activation or audio settings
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
  function openAssistant(){
    const body=document.createElement('article');body.className='ja-app';body.innerHTML=`<header class="ja-head"><span>ONE.OPT // VOICE INTERFACE</span><span class="ja-indicator">READY</span></header><div class="ja-content"><div class="ja-visual" aria-hidden="true">${micIcon}<div class="ja-bars">${'<i></i>'.repeat(9)}</div></div><h2>Voice assistant</h2><p>Navigate this portfolio with a short spoken or typed command.</p><div class="ja-actions"><button type="button" class="fu-control ja-listen">${micIcon}<span>Start listening</span></button><button type="button" class="fu-control ja-stop" disabled>Stop listening</button><button type="button" class="fu-control ja-silence">Stop voice</button></div><p class="ja-privacy">Microphone access starts only when you select Start listening. Your browser may send speech to its recognition service. One.opt does not store recordings or transcripts. Use typed commands if you prefer not to share audio.</p><form class="ja-form"><label for="ja-query">Type a command</label><div><input id="ja-query" maxlength="160" autocomplete="off" placeholder="Open projects"><button type="submit" class="fu-control">Run</button></div></form><div class="ja-examples"><button type="button" class="fu-control" data-ja-example="help">Help</button><button type="button" class="fu-control" data-ja-example="open projects">Projects</button><button type="button" class="fu-control" data-ja-example="show technical skills">Skills</button><button type="button" class="fu-control" data-ja-example="change theme to Deep Emerald">Deep Emerald</button></div><div class="ja-transcript" aria-live="polite"><span>Command</span><p class="ja-heard">—</p><span>Response</span><p class="ja-response">Ready. Select a shortcut or type a command.</p></div><fieldset><legend>Audio preferences</legend><label><input type="checkbox" class="ja-speech"> Spoken responses</label><label><input type="checkbox" class="ja-effects"> Interface sound effects</label><label>Volume <output class="ja-volume-label"></output><input class="ja-volume" type="range" min="0" max="100" step="5" aria-label="Audio volume"></label><div class="ja-actions"><button type="button" class="fu-control ja-welcome">Play welcome</button><button type="button" class="fu-control ja-test">Test sound</button><button type="button" class="fu-control ja-reset">Reset audio</button></div><p class="ja-save" role="status"></p></fieldset></div>`;
    const listen=body.querySelector('.ja-listen'),stop=body.querySelector('.ja-stop'),indicator=body.querySelector('.ja-indicator'),response=body.querySelector('.ja-response'),heard=body.querySelector('.ja-heard');
    function finish(message){body.classList.remove('ja-listening');listen.disabled=!Recognition||!window.isSecureContext;stop.disabled=true;indicator.textContent='READY';if(message)response.textContent=message;}
    function execute(raw){cancelMic();const value=raw.trim().slice(0,160);if(!value)return;heard.textContent=value;let answer;try{answer=route(value);}catch{answer='Unable to open that portfolio item.';}response.textContent=answer;tone('open');say(answer,body);}
    if(!Recognition||!window.isSecureContext){listen.disabled=true;response.textContent='Speech recognition is unavailable here. Typed commands and supported audio controls still work.';}
    listen.addEventListener('click',async ()=>{
      if(!Recognition||!window.isSecureContext||activeRecognition)return;
      stopSpeech();unlock();
      if(!navigator.mediaDevices?.getUserMedia){finish('Microphone access is unavailable in this browser. Try Chrome over localhost or HTTPS.');return;}
      const a={rec:null,owner:body,finish,timer:null};activeRecognition=a;
      listen.disabled=true;stop.disabled=false;indicator.textContent='REQUESTING';
      response.textContent='Checking microphone access. Allow access if the browser asks.';
      a.timer=setTimeout(()=>{if(activeRecognition===a)cancelMic('Microphone request timed out. Check site permissions and try again.');},30000);
      try{
        const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
        // Permission/device preflight only. Never record, retain or upload the stream.
        stream.getTracks().forEach(track=>track.stop());
      }catch(err){
        if(activeRecognition!==a)return;
        const msg={NotAllowedError:'Microphone access denied or blocked. Check browser site permissions and Windows microphone privacy settings.',NotFoundError:'No microphone found. Connect or select a working microphone.',NotReadableError:'Microphone cannot be opened. Check your input device or other applications.',AbortError:'Microphone access was interrupted. Try again.',SecurityError:'Microphone access is blocked by the browser or site policy.'}[err?.name]||'Microphone check failed.';
        cancelMic(msg+' ['+(err?.name||'unknown')+']');return;
      }
      if(activeRecognition!==a)return;
      if(!shown(body)){cancelMic();return;}
      clearTimeout(a.timer);
      let rec;try{rec=new Recognition();a.rec=rec;}catch{cancelMic('Microphone access passed, but speech recognition could not initialize. Try Chrome.');return;}
      rec.lang='en-US';rec.continuous=false;rec.interimResults=false;rec.maxAlternatives=1;
      indicator.textContent='CONNECTING';response.textContent='Microphone access passed. Connecting to browser speech recognition…';
      rec.onstart=()=>{if(activeRecognition!==a)return;indicator.textContent='CONNECTING';response.textContent='Speech recognition started. Waiting for audio capture…';};
      rec.onaudiostart=()=>{if(activeRecognition!==a)return;body.classList.add('ja-listening');indicator.textContent='LISTENING';response.textContent='Listening. Say a short command, such as Open projects.';};
      rec.onspeechstart=()=>{if(activeRecognition!==a)return;indicator.textContent='SPEECH DETECTED';response.textContent='Speech detected. Recognizing your command…';};
      rec.onaudioend=()=>{if(activeRecognition!==a)return;body.classList.remove('ja-listening');indicator.textContent='PROCESSING';};
      rec.onresult=e=>{if(activeRecognition!==a)return;const phrase=e.results?.[e.resultIndex||0]?.[0]?.transcript;activeRecognition=null;clearTimeout(a.timer);try{rec.abort();}catch{}finish();if(phrase)execute(phrase);else finish('No command detected. Try again.');};
      rec.onerror=e=>{if(activeRecognition!==a)return;const m={'not-allowed':'Microphone check passed, but speech recognition permission was denied. Try Chrome and check site permissions.','service-not-allowed':'Microphone works, but the browser speech service is blocked or unavailable. Try Chrome.','audio-capture':'Speech recognition could not capture audio. Check your default microphone.','no-speech':'No speech detected. Check input volume and try again.','network':'Microphone access passed, but the browser speech service could not connect. Try Chrome and check your connection.','aborted':'Speech recognition was interrupted.','language-not-supported':'Speech recognition language is unsupported.'}[e.error]||'Speech recognition failed.';cancelMic(m+' ['+(e.error||'unknown')+'] Typed commands remain available.');};
      rec.onend=()=>{if(activeRecognition===a){activeRecognition=null;clearTimeout(a.timer);finish('Speech recognition ended without a command. Check microphone input or try Chrome.');}};
      a.timer=setTimeout(()=>{if(activeRecognition===a)cancelMic('Speech recognition timed out after microphone access passed. Try Chrome or typed commands.');},20000);
      try{rec.start();}catch(err){cancelMic('Microphone access passed, but speech recognition could not start. ['+(err?.name||'unknown')+'] Try again or use Chrome.');}
    });
    stop.addEventListener('click',()=>cancelMic());body.querySelector('.ja-silence').addEventListener('click',stopSpeech);
    body.querySelector('form').addEventListener('submit',e=>{e.preventDefault();unlock();execute(body.querySelector('#ja-query').value);});
    body.querySelectorAll('[data-ja-example]').forEach(b=>b.addEventListener('click',()=>{unlock();execute(b.dataset.jaExample);}));
    const effect=body.querySelector('.ja-effects'),speech=body.querySelector('.ja-speech');effect.disabled=!Audio;speech.disabled=!canSpeak;
    effect.addEventListener('change',()=>{prefs.effects=effect.checked;save();if(prefs.effects){unlock();if(audio)audio.resume().then(()=>tone('ready',true)).catch(()=>{});}});
    speech.addEventListener('change',()=>{prefs.speech=speech.checked;if(!prefs.speech)stopSpeech();save();});
    body.querySelector('.ja-volume').addEventListener('input',e=>{prefs.volume=Number(e.target.value);if(!prefs.volume)stopSpeech();save();});
    body.querySelector('.ja-welcome').addEventListener('click',()=>{if(!prefs.speech||!canSpeak){response.textContent='Enable spoken responses to play the welcome.';return;}cancelMic();const message='Welcome to One.opt. Explore my projects, skills and experience, or ask me to open personalization.';response.textContent=message;say(message,body);});
    body.querySelector('.ja-test').addEventListener('click',()=>{if(!Audio||!prefs.effects){response.textContent='Enable interface sound effects to test.';return;}unlock();audio?.resume().then(()=>tone('ready',true)).catch(()=>{});});
    body.querySelector('.ja-reset').addEventListener('click',()=>{cancelMic();stopSpeech();prefs={...defaults};save();response.textContent='Audio defaults restored.';});
    const w=openWindow({id:'ja-assistant',title:'One.opt - Voice & Audio',icon:micIcon,body,w:660,h:650});sync();w?.el?.querySelector('.ja-form input')?.focus({preventScroll:true});
  }
  function launcher(compact){const b=document.createElement('button');b.type='button';b.className='fu-control ja-launch';b.dataset.jaLaunch='';b.title='Voice & Audio';b.setAttribute('aria-label','Open Voice and Audio');b.innerHTML=micIcon+(compact?'':'<span>Voice & Audio</span>');b.addEventListener('click',()=>{if(!menu.hidden)toggleStart(false);openAssistant();});return b;}
  items.prepend(launcher(false));document.querySelector('.fu-pins')?.append(launcher(true));
  const top=desktop.querySelector('.fu-top');if(top)top.insertBefore(launcher(true),desktop.querySelector('.fu-open-settings'));
  function reconcile(){if(activeRecognition&&!shown(activeRecognition.owner))cancelMic();if(currentSpeech&&!shown(currentSpeech.owner))stopSpeech();desktop.querySelectorAll('.fu-settings').forEach(panel=>{if(panel.querySelector('.ja-settings-link'))return;const f=document.createElement('fieldset');f.className='ja-settings-link';f.innerHTML='<legend>Voice & audio</legend><button type="button" class="fu-control">Open voice and audio settings</button>';f.querySelector('button').addEventListener('click',openAssistant);panel.insertBefore(f,panel.querySelector('footer'));});}
  new MutationObserver(reconcile).observe(desktop,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelMic();stopSpeech();}});window.addEventListener('pagehide',()=>{startupPending=false;cancelMic();stopSpeech();});
})();
