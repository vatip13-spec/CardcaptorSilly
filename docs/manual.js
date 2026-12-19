(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const panels=$$('.panel'), tabs=$$('.tabs a'), chapters=$$('.chapter'), sides=$$('.side-group');
  const toc=$('aside'), toggle=$('#toc-toggle');
  const panelFor=el=>el.closest('.panel').dataset.panel;
  let activePanel;
  function show(panel){
    activePanel=panel;
    panels.forEach(x=>x.hidden=x.dataset.panel!==panel);
    sides.forEach(x=>x.hidden=x.dataset.side!==panel);
    tabs.forEach(x=>{const on=x.dataset.tab===panel;x.classList.toggle('active',on);if(on)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
  }
  function current(id){ $$('[data-chapter]').forEach(a=>{let on=a.dataset.chapter===id;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}) }
  function closeToc(){toc.classList.remove('open');toggle.setAttribute('aria-expanded','false')}
  function navigate(){const id=decodeURIComponent(location.hash.slice(1));const section=chapters.find(e=>e.id===id)||chapters[0];show(panelFor(section));current(section.id);closeToc();if(id) requestAnimationFrame(()=>section.scrollIntoView({block:'start',behavior:'instant'}))}
  window.addEventListener('hashchange',navigate);navigate();
  toggle.addEventListener('click',()=>{const open=toc.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open))});
  window.addEventListener('scroll',()=>{const visible=chapters.filter(c=>panelFor(c)===activePanel);const y=window.innerWidth<=760?190:150;const last=visible.filter(c=>c.getBoundingClientRect().top<=y).at(-1)||visible[0];if(last)current(last.id)},{passive:true});
  const light=$('#lightbox'),large=$('#large-img');
  $$('.zoom').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();const im=a.querySelector('img');large.src=a.href;large.alt=im.alt;$('#image-caption').textContent=im.alt;$('#original').href=a.href;light.showModal()}));
  $$('dialog .close').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
  $$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
  $$('.copy').forEach(b=>b.addEventListener('click',async()=>{const text=b.closest('.codeblock').querySelector('code').textContent;try{await navigator.clipboard.writeText(text);b.textContent='복사 완료'}catch{const t=document.createElement('textarea');t.value=text;b.closest('.codeblock').append(t);t.select();try{if(!document.execCommand('copy'))throw new Error();b.textContent='복사 완료'}catch{b.textContent='직접 선택해 복사'}t.remove()}setTimeout(()=>b.textContent='복사',1800)}));
  const os=$$('.os-tabs button');function setOS(key){os.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.os===key)));$$('.os-panel').forEach(p=>p.hidden=p.dataset.osPanel!==key)}
  os.forEach(b=>b.addEventListener('click',()=>setOS(b.dataset.os)));setOS('termux');
  const search=$('#search'),query=$('#query'),results=$('#results');
  const index=chapters.map(c=>({id:c.id,title:c.dataset.title,panel:tabs.find(t=>t.dataset.tab===panelFor(c)).textContent,text:c.textContent}));
  const render=()=>{const q=query.value.trim().toLowerCase();results.replaceChildren();if(!q){results.textContent='기능이나 메뉴 이름을 입력해 주세요.';return}const words=q.split(/\s+/);const found=index.filter(c=>words.every(w=>(c.title+' '+c.text).toLowerCase().includes(w))).sort((a,b)=>Number(b.title.toLowerCase().includes(q))-Number(a.title.toLowerCase().includes(q)));if(!found.length){results.textContent='검색 결과가 없습니다.';return}for(const c of found){const a=document.createElement('a');a.href='#'+c.id;a.textContent=c.title;const small=document.createElement('small');small.textContent=c.panel;a.append(small);a.addEventListener('click',()=>{search.close();if(location.hash===a.hash)navigate()});results.append(a)}};
  $('#search-open').addEventListener('click',()=>{search.showModal();query.focus();render()});query.addEventListener('input',render);
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();if(!search.open)search.showModal();query.focus();render()}});
})();
