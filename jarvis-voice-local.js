/* One.opt V2.8.1: local Vosk speech adapter; microphone starts only on request. */
(() => {
  'use strict';
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context || !window.WebAssembly || !navigator.mediaDevices?.getUserMedia) return;
  const base = new URL('.', document.currentScript.src);
  let libraryPromise, modelPromise;
  function loadLibrary() {
    if (window.Vosk?.Model) return Promise.resolve(window.Vosk);
    if (!libraryPromise) {
      libraryPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = new URL('voice/vosk.js', base).href;
        let timer;
        const fail = () => { clearTimeout(timer); script.remove(); reject(new Error('Vosk library unavailable')); };
        script.onload = () => { clearTimeout(timer); if (window.Vosk?.Model) resolve(window.Vosk); else fail(); };
        script.onerror = fail;
        timer = setTimeout(fail, 20000);
        document.head.append(script);
      }).catch(error => { libraryPromise = undefined; throw error; });
    }
    return libraryPromise;
  }
  function loadModel() {
    if (!modelPromise) {
      modelPromise = loadLibrary().then(Vosk => new Promise((resolve, reject) => {
        const model = new Vosk.Model(new URL('voice/english.tar.gz', base).href, -1);
        let settled = false;
        const fail = () => {
          if (settled) return;
          settled = true; clearTimeout(timer);
          try { model.terminate(); } catch {}
          reject(new Error('English model failed to load'));
        };
        const timer = setTimeout(fail, 100000);
        model.on('load', event => {
          if (!event.result) { fail(); return; }
          if (settled) { try { model.terminate(); } catch {} return; }
          settled = true; clearTimeout(timer); resolve(model);
        });
        model.on('error', fail);
      })).catch(error => { modelPromise = undefined; throw error; });
    }
    return modelPromise;
  }
  class LocalRecognition {
    constructor() { this.running = false; }
    start() {
      if (this.running) throw new Error('Already listening');
      this.running = true;
      this.begin();
    }
    async begin() {
      try {
        this.onstart?.();
        const model = await loadModel();
        if (!this.running) return;
        const stream = await navigator.mediaDevices.getUserMedia({video:false, audio:{channelCount:1, echoCancellation:true, noiseSuppression:true}});
        if (!this.running) { stream.getTracks().forEach(track => track.stop()); return; }
        this.stream = stream;
        const context = this.context = new Context();
        await context.resume();
        if (!this.running) return;
        if (context.state !== 'running') throw new Error('Audio context unavailable');
        const targets = [
    'portfolio', 'my portfolio', 'file explorer', 'explorer',
    'resume', 'about', 'about me', 'work', 'work history',
    'experience', 'projects', 'skills', 'technical skills',
    'education', 'certifications',
    'education and certifications', 'contact', 'photo',
    'profile photo', 'settings', 'personalization',
    'personalize', 'terminal', 'command terminal',
    'command prompt'
];

const phrases = new Set([
    ...targets, 'help', 'theme', 'time', 'date',
    'what time is it', 'what is the date',
    'what can you do', 'what is your name', '[unk]'
]);

for (const target of targets) {
    for (const verb of ['open', 'show', 'launch', 'view']) {
        phrases.add(`${verb} ${target}`);
    }
}

for (const palette of [
    'obsidian teal', 'midnight titanium', 'cyber amber',
    'arctic nord', 'deep emerald', 'midnight violet',
    'one opt classic'
]) {
    for (const verb of ['change', 'set', 'switch']) {
        phrases.add(`${verb} theme to ${palette}`);
        phrases.add(`${verb} the theme to ${palette}`);
    }

    phrases.add(`theme ${palette}`);
}

const recognizer = this.recognizer = new model.KaldiRecognizer(
    context.sampleRate,
    JSON.stringify([...phrases])
);
        let speech = false;
        recognizer.on('partialresult', event => {
          if (this.running && !speech && event.result?.partial?.trim()) { speech = true; this.onspeechstart?.(); }
        });
        recognizer.on('result', event => {
          const transcript = event.result?.text?.trim();
          if (!this.running || !transcript) return;
          this.abort();
          this.onresult?.({resultIndex:0, results:[[{transcript}]]});
        });
        recognizer.on('error', () => this.fail('local-engine'));
        const source = this.source = context.createMediaStreamSource(stream);
        const node = this.node = context.createScriptProcessor(4096, 1, 1);
        const sink = this.sink = context.createGain(); sink.gain.value = 0;
        node.onaudioprocess = event => {
          if (!this.running) return;
          try { recognizer.acceptWaveform(event.inputBuffer); }
          catch { this.fail('local-engine'); }
        };
        source.connect(node); node.connect(sink); sink.connect(context.destination);
        this.onaudiostart?.();
      } catch (error) {
        if (this.running) this.fail(({NotAllowedError:'not-allowed',NotFoundError:'audio-capture',NotReadableError:'audio-capture'})[error?.name] || 'local-engine');
      }
    }
    fail(error) { if (!this.running) return; this.abort(); this.onerror?.({error}); }
    abort() {
      this.running = false;
      if (this.node) this.node.onaudioprocess = null;
      for (const node of [this.source, this.node, this.sink]) { try { node?.disconnect(); } catch {} }
      this.stream?.getTracks().forEach(track => track.stop());
      try { this.recognizer?.remove(); } catch {}
      try { this.context?.close().catch(() => {}); } catch {}
      this.source = this.node = this.sink = this.stream = this.recognizer = this.context = null;
    }
  }
  window.OneOptLocalRecognition = LocalRecognition;
})();
