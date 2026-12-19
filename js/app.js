'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),plain=s=>s.replace(/<[^>]+>/g,'');
let FM={},FO={},DB,CH=[],F={q:'',tag:'',status:'',rev:'',sub:''},MF={sub:'',chapter:'',cat:''};
const FORM={id:'1FAIpQLSeVDcyLIFcbPpGIPWul4UboWVjw9JUUYj_kuaR8Xg-p47-UwA',nick:'entry.371322957',city:'entry.1721112929',year:'entry.462575957'};
const SHARE='Share my nickname, city and target year with the developer (optional). Your progress, notes and mistakes are never sent.';
const STAGES={T:'Theory',P:'Practice',Q:'PYQs',R1:'First revision',R2:'Second revision'},CATS=['Concept','Formula','Calculation','Misread','Time','Guess'];
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const count=items=>items.filter(i=>state.done[i.id]).length;
const pct=(a,b)=>b?(a===b?100:Math.floor(a/b*10000)/100):0;
const bar=(a,b,k)=>`<div class="bar ${k}" role="progressbar" aria-valuenow="${pct(a,b)}"><i style="width:${a/b*100}%"></i></div>`;
const revOf=id=>state.rev[id]||{};
const isDue=id=>[1,2,3].some(n=>revOf(id)['d'+n]&&!revOf(id)['ok'+n]&&revOf(id)['d'+n]<=today());
const revLabel=id=>{const r=revOf(id),n=[1,2,3].filter(n=>r['ok'+n]).length;return isDue(id)?'<b class="due">Revision due</b>':n?`Revised ${n}/3`:''};
const inp=(path,val,label,type='text',extra='')=>type==='area'?`<label>${label}<textarea data-p="${path}">${esc(val)}</textarea></label>`
  :type==='checkbox'?`<label class="ck"><input type="checkbox" data-p="${path}" ${val?'checked':''}>${label}</label>`
  :`<label>${label}<input type="${type}" data-p="${path}" value="${esc(val)}" ${extra}></label>`;
const sel=(attr,val,opts,label)=>`<label>${label}<select ${attr}>${opts.map(([v,t])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
const card=c=>{const n=count(c.items);return `<a class="row ${c.id[0]}" href="#c/${c.id}"><span>${c.id} ${esc(c.name)}</span><small>${n}/${c.items.length} (${pct(n,c.items.length)}%) ${revLabel(c.id)}</small>${bar(n,c.items.length,c.id[0])}</a>`};
const fmt=s=>esc(s).replace(/([\^_])(\{[^}]*\}|[A-Za-z0-9])/g,(m,c,x)=>`<${c==='^'?'sup':'sub'}>${x.replace(/^\{|\}$/g,'')}</${c==='^'?'sup':'sub'}>`);
const formulas=id=>{const f=FM[id];return f?`<details class="fm" data-fm="${id}" ${FO[id]?'open':''}><summary>View formulas (${f.length})</summary><p><small>Core formulas added by the developer, not part of the official checklist. Check them against your textbook.</small></p><ul>${f.map(x=>{const i=x.indexOf(': ');return `<li>${i<0?fmt(x):`<small>${fmt(x.slice(0,i))}</small><br>${fmt(x.slice(i+2))}`}</li>`}).join('')}</ul></details>`:'<p><small>Formulas for this chapter are coming soon.</small></p>'};
const recent=list=>list.filter(c=>state.touched[c.id]).sort((a,b)=>state.touched[b.id]-state.touched[a.id]).slice(0,5);
const itemRow=(i,full)=>`<li><label class="ck"><input type="checkbox" data-done="${i.id}" ${state.done[i.id]?'checked':''}><span><em>${i.tag}</em> ${i.text}</span></label>${full?`<details ${state.notes[i.id]?'open':''}><summary>Note</summary><textarea data-p="notes.${i.id}" aria-label="Note">${esc(state.notes[i.id])}</textarea></details>`:`<a href="#c/${i.id.slice(0,3)}">${i.id.slice(0,3)}</a>`}</li>`;

const views={
home(){
  const all=CH.flatMap(c=>c.items),n=count(all),week=Date.now()-6048e5,ticks=Object.values(state.done).filter(t=>t>week).length;
  const due=CH.filter(c=>isDue(c.id)),miss=state.mistakes.filter(m=>m.date&&Date.parse(m.date)>week).length;
  return `<h1>${state.profile.name?esc(state.profile.name)+'’s':'Your'} JEE ${esc(state.profile.year)} progress</h1>
  <p class="big">${pct(n,all.length)}%</p><p>${n} of ${all.length.toLocaleString()} subtopics. ${CH.filter(c=>count(c.items)===c.items.length).length} of 89 chapters complete.</p>${bar(n,all.length,'')}
  <div class="map">${CH.map(c=>`<a class="${c.id[0]}" href="#c/${c.id}" title="${c.id} ${esc(c.name)}" style="--f:${count(c.items)/c.items.length*100}%"></a>`).join('')}</div>
  ${DB.subjects.map(s=>{const it=s.chapters.flatMap(c=>c.items),d=count(it);return `<a class="row ${s.id}" href="#s/${s.id}"><span>${s.name}</span><small>${d}/${it.length} (${pct(d,it.length)}%)</small>${bar(d,it.length,s.id)}</a>`}).join('')}
  <h2>Last 7 days</h2><p>${ticks} subtopics ticked, ${miss} mistakes logged.</p>
  <h2>Revision due</h2>${due.map(card).join('')||'<p>Nothing due. Set dates under Revision.</p>'}
  <h2>Recently studied</h2>${recent(CH).map(card).join('')||'<p>Tick a subtopic and its chapter appears here.</p>'}`;
},
s(id){
  if(id)F.sub=id;
  const s=DB.subjects.find(s=>s.id===F.sub),list=s?s.chapters:CH,it=list.flatMap(c=>c.items),d=count(it);
  return `<h1>${s?s.name:'All subjects'}</h1><p>${d}/${it.length} subtopics (${pct(d,it.length)}%)</p>${bar(d,it.length,F.sub)}
  <div class="grid"><label>Search<input type="search" id="q" value="${esc(F.q)}" placeholder="Chapter or subtopic"></label>
  ${sel('data-f="sub"',F.sub,[['','All'],...DB.subjects.map(s=>[s.id,s.name])],'Subject')}
  ${sel('data-f="tag"',F.tag,['','M+A','MAIN','ADV','SUPP','†'].map(t=>[t,t||'All']),'Coverage')}
  ${sel('data-f="status"',F.status,[['','All'],['todo','Incomplete'],['done','Completed']],'Status')}
  ${sel('data-f="rev"',F.rev,[['','All'],['due','Due'],['none','Not revised'],['1','1st done'],['2','2nd done'],['3','3rd done']],'Revision')}</div>
  <div id="res">${results()}</div>`;
},
c(id){
  const c=CH.find(c=>c.id===id);if(!c)return views.home();
  const n=count(c.items),st=state.stages[id]||{};
  return `<a href="#s/${id[0]}">Back to subject</a><h1>${id} ${esc(c.name)}</h1><p>${n}/${c.items.length} (${pct(n,c.items.length)}%) ${revLabel(id)}</p>${bar(n,c.items.length,id[0])}
  <div class="stages">${Object.entries(STAGES).map(([k,v])=>inp(`stages.${id}.${k}`,st[k],`<b>${k}</b> ${v}`,'checkbox')).join('')}</div>
  ${formulas(id)}
  ${[...new Set(c.items.map(i=>i.type))].map(t=>`<h2>${t}</h2><ul>${c.items.filter(i=>i.type===t).map(i=>itemRow(i,true)).join('')}</ul>`).join('')}`;
},
revision(id){
  const c=CH.find(c=>c.id===id)||recent(CH)[0]||CH[0],r=revOf(c.id);
  return `<h1>Revision</h1>${sel('data-go="revision"',c.id,CH.map(c=>[c.id,c.id+' '+c.name]),'Chapter')}
  ${['First','Second','Third'].map((t,k)=>`<fieldset><legend>${t} revision</legend>${inp(`rev.${c.id}.d${k+1}`,r['d'+(k+1)],'Date','date')}${inp(`rev.${c.id}.ok${k+1}`,r['ok'+(k+1)],'Done','checkbox')}</fieldset>`).join('')}
  ${inp(`rev.${c.id}.n`,r.n,'Notes','area')}<h2>Scheduled and revised</h2>${CH.filter(c=>state.rev[c.id]).map(c=>`<a class="row" href="#revision/${c.id}"><span>${c.id} ${esc(c.name)}</span><small>${revLabel(c.id)||'Scheduled'}</small></a>`).join('')||'<p>Pick a chapter and set a date.</p>'}`;
},
weekly(k){
  const i=Math.min(Math.max(+k||1,1),state.weeks.length)-1,w=state.weeks[i],p=`weeks.${i}.`,f=(key,l,t,x)=>inp(p+key,w[key],l,t,x);
  return `<h1>Weekly review</h1>${sel('data-go="weekly"',String(i+1),state.weeks.map((_,j)=>[String(j+1),'Week '+(j+1)]),'Week')}
  <div class="grid">${f('from','From','date')}${f('to','To','date')}${f('hours','Hours studied','number','min="0" step="any"')}${f('questions','Questions solved','number','min="0"')}${f('accuracy','Accuracy %','number','min="0" max="100" step="any"')}</div>
  ${f('covered','Chapters and subtopics covered','area')}${f('well','What went well','area')}${f('weak','Weak areas and recurring mistakes','area')}${f('plan','Plan for next week','area')}
  ${f('formulas','Formulas revised','checkbox')}${f('log','Mistake log reviewed','checkbox')}${f('pyq','PYQs done','checkbox')}${f('mock','Mock analysed','checkbox')}
  <button data-act="week">Add a week</button>`;
},
mistakes(){
  const subs=[['','Choose'],...DB.subjects.map(s=>[s.id,s.name])],chs=s=>[['','Choose'],...CH.filter(c=>!s||c.id[0]===s).map(c=>[c.id,c.id+' '+c.name])];
  const all=a=>[['','All'],...a.slice(1)];
  const list=state.mistakes.map((m,i)=>[m,i]).filter(([m])=>(!MF.sub||m.subject===MF.sub)&&(!MF.chapter||m.chapter===MF.chapter)&&(!MF.cat||m.cat===MF.cat)).reverse();
  return `<h1>Mistake log</h1><button data-act="add">Add mistake</button><div class="grid">${sel('data-m="sub"',MF.sub,all(subs),'Subject')}${sel('data-m="chapter"',MF.chapter,all(chs(MF.sub)),'Chapter')}${sel('data-m="cat"',MF.cat,[['','All'],...CATS.map(c=>[c,c])],'Category')}</div><p>${list.length} of ${state.mistakes.length} entries</p>
  ${list.map(([m,i])=>{const p=`mistakes.${i}.`,f=(k,l,t)=>inp(p+k,m[k],l,t);return `<fieldset><legend>#${i+1}</legend><div class="grid">${f('date','Date','date')}${sel(`data-p="${p}subject"`,m.subject,subs,'Subject')}${sel(`data-p="${p}chapter"`,m.chapter,chs(m.subject),'Chapter')}${sel(`data-p="${p}cat"`,m.cat,[['','Choose'],...CATS.map(c=>[c,c])],'Category')}</div>${f('source','Source or question')}${f('wrong','What went wrong','area')}${f('fix','Correct idea, next time','area')}${f('solved','Re-solved','checkbox')}<button data-act="del" data-i="${i}">Delete</button></fieldset>`}).join('')||'<p>No entries here. Add your next wrong question.</p>'}`;
},
settings(){
  const p=state.profile;
  return `<h1>Settings</h1>${inp('profile.name',p.name,'Nickname (optional)')}${inp('profile.city',p.city,'City (optional)')}${inp('profile.year',p.year,'Target exam year','number')}${inp('profile.share',p.share,SHARE,'checkbox')}${p.share?'<button data-act="share">Send updated details</button>':''}<p><small>Unticking stops future sending. To remove details already sent, ask the developer.</small></p>
  <p>Everything stays in this browser. Clearing site data erases it, so export a backup regularly.</p>
  <button data-act="export">Export backup</button> <button data-act="csv">Export mistakes as CSV</button><label>Import backup<input type="file" id="imp" accept=".json,application/json"></label>
  <h2>Coverage tags</h2><p>M+A: Main and Advanced. MAIN or ADV: that exam only. SUPP: optional. † means syllabus-dependent; check the official text. JEE Main is the 2027 syllabus; Advanced is the 2026 syllabus.</p>`;
}};

function results(){
  const q=F.q.trim().toLowerCase(),list=CH.filter(c=>{const r=revOf(c.id);return(!F.sub||c.id[0]===F.sub)&&(!F.rev||(F.rev==='due'?isDue(c.id):F.rev==='none'?![1,2,3].some(n=>r['ok'+n]):r['ok'+F.rev]))});
  if(!q&&!F.tag&&!F.status){
    const rec=F.rev?[]:recent(list);
    return (rec.length?`<h2>Recently updated</h2>${rec.map(card).join('')}<h2>All chapters</h2>`:'')+(list.map(card).join('')||'<p>No chapters match.</p>');
  }
  const hit=i=>(!F.tag||(F.tag==='†'?i.tag.endsWith('†'):i.tag.replace('†','')===F.tag))&&(!F.status||!!state.done[i.id]===(F.status==='done'));
  const named=q?list.filter(c=>(c.id+' '+c.name).toLowerCase().includes(q)):[];
  const items=list.flatMap(c=>c.items).filter(i=>hit(i)&&(!q||plain(i.text).toLowerCase().includes(q)));
  return `${named.map(card).join('')}<p>${items.length} matching subtopics${items.length>150?', showing 150. Narrow the search to see the rest':''}.</p><ul>${items.slice(0,150).map(i=>itemRow(i)).join('')}</ul>`;
}
function render(){
  const [v,a]=location.hash.slice(1).split('/');
  if(!state.onboarded){$('#main').innerHTML=`<h1>Welcome to your JEE PCM tracker</h1><p>No account needed. Your details stay on this device unless you choose to share your nickname, city and target year below.</p>${inp('profile.name',state.profile.name,'Nickname (optional)')}${inp('profile.city',state.profile.city,'City (optional)')}${inp('profile.year',state.profile.year,'Target exam year','number')}${inp('profile.share',state.profile.share,SHARE,'checkbox')}<button data-act="start">Start tracking</button>`;return}
  $('#main').innerHTML=(loadError?`<p class="due">${loadError}</p>`:'')+(views[v]||views.home)(a);
  document.querySelectorAll('nav a').forEach(l=>l.classList.toggle('on',l.hash==='#'+(v||'home')));
}
let toastT;
function commit(msg){
  const ok=save(),t=$('#saved');t.textContent=ok?(msg||'Saved'):'Not saved';t.className=ok?'show':'show bad';
  clearTimeout(toastT);toastT=setTimeout(()=>t.className='',ok?1200:5000);
}
function setPath(path,val){
  const k=path.split('.'),last=k.pop();let o=state;
  for(const x of k)o=o[x]??=({});
  o[last]=val;
}
function download(name,text,type){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
const csv=()=>'\ufeff'+[['date','subject','chapter','source','wrong','fix','cat','solved'],...state.mistakes.map(m=>[m.date,m.subject,m.chapter,m.source,m.wrong,m.fix,m.cat,m.solved?'Yes':'No'])]
  .map(r=>r.map(v=>{v=String(v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return `"${v.replace(/"/g,'""')}"`}).join(',')).join('\r\n');
/* Sends only nickname and city, only when ticked, and never the same details twice. */
/* Change BATCH to let everyone send their details once more, for example after clearing the form. */
const BATCH='reset-2026-12-19';
function resetShare(){const p=state.profile;if(p.batch!==BATCH){p.sent='';p.batch=BATCH;save()}}
let sending=false;
async function share(){
  const p=state.profile,key=[p.name,p.city,p.year].join('|');
  if(!p.share||!(p.name||p.city))return 'skip';
  if(p.sent===key)return 'same';
  if(sending)return 'busy';
  sending=true;
  try{await fetch(`https://docs.google.com/forms/d/e/${FORM.id}/formResponse`,{method:'POST',mode:'no-cors',body:new URLSearchParams({[FORM.nick]:p.name,[FORM.city]:p.city,[FORM.year]:p.year})});p.sent=key;return true}
  catch(e){return false}finally{sending=false}
}
function note(msg,bad){const t=$('#saved');t.textContent=msg;t.className=bad?'show bad':'show';clearTimeout(toastT);toastT=setTimeout(()=>t.className='',3500)}
async function sendShare(){
  const r=await share();
  if(r===true)commit('Details sent');
  else if(r===false)note('Could not send. Try again online.',true);
  else if(r==='same')note('Already sent. Change your nickname, city or year to send again.');
}
function redraw(){const y=scrollY;render();scrollTo(0,y)}

addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='q'){F.q=t.value;$('#res').innerHTML=results()}
  else if(t.dataset.p&&t.type!=='checkbox'&&t.tagName!=='SELECT'){setPath(t.dataset.p,t.value);if(state.onboarded)commit()}
});
addEventListener('change',async e=>{
  const t=e.target,d=t.dataset;
  if(d.done){if(t.checked)state.done[d.done]=Date.now();else delete state.done[d.done];state.touched[d.done.slice(0,3)]=Date.now();commit();redraw()}
  else if(d.p&&(t.type==='checkbox'||t.tagName==='SELECT')){
    setPath(d.p,t.type==='checkbox'?t.checked:t.value);
    if(d.p.startsWith('stages.'))state.touched[d.p.split('.')[1]]=Date.now();
    if(d.p==='profile.share'&&t.checked&&state.onboarded)sendShare();
    if(d.p.endsWith('.subject'))setPath(d.p.replace('subject','chapter'),'');
    commit();redraw();
  }
  else if(d.p&&t.type==='date'&&d.p.startsWith('rev.'))redraw();
  else if(d.f){F[d.f]=t.value;redraw()}
  else if(d.m){MF[d.m]=t.value;if(d.m==='sub')MF.chapter='';redraw()}
  else if(d.go)location.hash=d.go+'/'+t.value;
  else if(t.id==='imp'&&t.files[0]){
    try{
      const next=clean(JSON.parse(await t.files[0].text()));
      if(confirm('Replace all progress on this device with this backup?')){state=next;canSave=true;loadError='';resetShare();commit('Backup imported');redraw()}
    }catch(err){alert('Import failed. Your progress is unchanged. Choose a JSON backup exported by this app.')}
    t.value='';
  }
});
addEventListener('click',e=>{
  const a=e.target.dataset.act;if(!a)return;
  if(a==='start'){state.onboarded=true;commit();render();sendShare()}
  if(a==='share')sendShare();
  if(a==='add'){MF={sub:'',chapter:'',cat:''};state.mistakes.push({date:today(),subject:'',chapter:'',source:'',wrong:'',fix:'',cat:'',solved:false});commit();redraw()}
  if(a==='del'&&confirm('Delete this mistake?')){state.mistakes.splice(+e.target.dataset.i,1);commit();redraw()}
  if(a==='week'){state.weeks.push(blankWeek());commit();location.hash='weekly/'+state.weeks.length}
  if(a==='export')download(`jee-backup-${today()}.json`,JSON.stringify(state),'application/json');
  if(a==='csv')download(`jee-mistakes-${today()}.csv`,csv(),'text/csv');
});
addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.fm)FO[d.dataset.fm]=d.open},true);
addEventListener('hashchange',()=>{render();scrollTo(0,0)});
addEventListener('storage',e=>{if(e.key===KEY){load();redraw()}});
fetch('data/syllabus.json').then(r=>r.json()).then(j=>{
  DB=j;CH=j.subjects.flatMap(s=>s.chapters);load();resetShare();render();
  fetch('data/formulas.json').then(r=>r.json()).then(j=>{FM=j;if(location.hash.startsWith('#c/'))redraw()}).catch(()=>{});
  navigator.storage?.persist?.();
  if('serviceWorker' in navigator)navigator.serviceWorker.register('service-worker.js');
}).catch(()=>$('#main').textContent='The syllabus could not load. Serve this folder over http and reload.');
