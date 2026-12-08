/* Runs after the existing main.js; no changes to original window manager. */
(() => {
  const desktop = document.getElementById('desktop');
  const menu = document.getElementById('startmenu');
  const items = document.getElementById('startitems');
  const tasks = document.getElementById('tasks');
  if (!desktop || !menu || !items || !tasks || typeof openExplorer !== 'function' || typeof F !== 'function') return;
  desktop.insertAdjacentHTML('afterbegin', `<div class="drk-wall" aria-hidden="true"><svg viewBox="0 0 820 640"><path d="M116 22H624L800 198V612H292L116 436Z M145 48H609L774 213V586H307L145 424Z"/><circle cx="468" cy="320" r="218" stroke-dasharray="2 8"/><circle cx="468" cy="320" r="194"/><circle cx="468" cy="320" r="152" stroke-dasharray="1 5"/><path d="M468 87V553M235 320H701M304 156L632 484M304 484L632 156"/><path class="accent" d="M468 102A218 218 0 0 1 686 320M250 320A218 218 0 0 1 310 170"/><path d="M431 271H505V369H431Z"/><text x="148" y="76">ONE.OPT / WORKSPACE</text><text x="536" y="565">DESKTOP / 01</text></svg></div><div class="drk-strip" aria-hidden="true"><span>ONE.OPT / PORTFOLIO WORKSPACE</span><span>DESKTOP / 01</span></div><aside class="drk-panel" aria-label="Quick access"><div class="drk-head">QUICK ACCESS / 01</div><div class="drk-body"><h2>Explore my portfolio</h2><div class="drk-links"></div></div></aside>`);
  tasks.insertAdjacentHTML('beforebegin','<div class="drk-pins" aria-label="Pinned shortcuts"></div>');
  function shortcut(parent,id,label,compact) {
    const file=id==='explorer'?null:F(id);
    if(id!=='explorer'&&!file)return;
    const b=document.createElement('button');b.type='button';b.title=label;b.setAttribute('aria-label',label);
    b.innerHTML=id==='explorer'?ic.folder:fileIcon(file);
    if(!compact){const s=document.createElement('span');s.textContent=label;b.append(s);}
    b.addEventListener('click',()=>id==='explorer'?openExplorer():openFile(file));parent.append(b);
  }
  [['explorer','File Explorer'],['work','Work history'],['projects','Projects'],['skills','Skills']].forEach(([id,label])=>shortcut(desktop.querySelector('.drk-links'),id,label,false));
  [['explorer','File Explorer'],['projects','Projects'],['resume','Resume'],['contact','Contact']].forEach(([id,label])=>shortcut(document.querySelector('.drk-pins'),id,label,true));
  menu.insertAdjacentHTML('afterbegin','<div class="drk-head">ONE.OPT / APPLICATIONS</div><input class="drk-search" type="search" aria-label="Search portfolio files" placeholder="Search files…" autocomplete="off">');
  items.insertAdjacentHTML('afterend','<p class="drk-empty" role="status" hidden>No matching files.</p>');
  const search=menu.querySelector('.drk-search'),empty=menu.querySelector('.drk-empty');
  function filter(){let count=0;const q=search.value.trim().toLowerCase();items.querySelectorAll('button').forEach(b=>{b.hidden=!b.textContent.toLowerCase().includes(q);if(!b.hidden)count++;});empty.hidden=count!==0;}
  search.addEventListener('input',filter);
  search.addEventListener('keydown',e=>{const first=items.querySelector('button:not([hidden])');if(first&&e.key==='Enter'){e.preventDefault();first.click();}else if(first&&e.key==='ArrowDown'){e.preventDefault();first.focus();}});
  new MutationObserver(()=>{if(menu.hidden){search.value='';filter();}}).observe(menu,{attributes:true,attributeFilter:['hidden']});
})();
