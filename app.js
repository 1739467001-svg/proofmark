'use strict';
const $=q=>document.querySelector(q);
const icons={
 arrow:'M4 12h16m-7-7 7 7-7 7', check:'m4 12 5 5L20 6',lock:'M6 10h12a1 1 0 0 1 1 1v9H5v-9a1 1 0 0 1 1-1z M8 10V7a4 4 0 0 1 8 0v3M12 14v2',
 down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4', file:'M5 3h10l4 4v14H5z M14 3v6h5M8 13h8M8 17h6',
 review:'M5 4h14v16H5zM9 9h6M9 14l2 2 4-4', flag:'M6 21V4l6-1 6 2v9l-6-2-6 1',
 select:'M4 7h16M4 12h10M4 17h6', plus:'M12 4v16M4 12h16', question:'M8 8a4 4 0 1 1 6 3.5q-2 1-2 3M12 18v.5',hold:'M9 5v14m6-14v14',
 back:'M20 12H4m7 7-7-7 7-7'
};
const icon=(n,size=17)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[n]}"/></svg>`;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const sample = `Northline | Please send a pilot agreement on Friday.
Cedar Works | We spend six hours a week matching invoices.
Fable Labs | The dashboard looks great. I love the design.
Northline | Our security review is still pending.
Goodwell | We copy orders by hand every morning. Can it import CSV files?
Cedar Works | We approved $600 to start a paid pilot.`;
let raw=sample,batch=null,answers=[],edits=[],idx=0,stage=0,runtime=0;
const main=$('#main');
const count=()=>answers.filter(Boolean).length;
function go(step){
 stage=step;
 $('#steps').innerHTML=['Notes','Review','Brief'].map((s,i)=>`<span ${i===step?'aria-current="step"':''} class="${i<=step?'active':''}"><b>${i<step?icon('check',12):i+1}</b>${s}</span>`).join('<hr>');
 [intake,review,brief][step]();
 window.scrollTo(0,0);
 const h=$('h1'); h.tabIndex=-1;h.focus({preventScroll:true});
}
function intake(){
 main.innerHTML=`<section class="intro">
 <div><div class="eyebrow"><span class="swatch"></span> Founder workspace &nbsp; / &nbsp; Pilot review</div>
 <h1>Who’s ready for a <em>pilot?</em></h1>
 <p>Turn customer interviews into a shortlist you can defend. Check the evidence before you commit.</p></div>
 <div class="stamp" aria-hidden="true"><svg viewBox="0 0 180 118"><defs><pattern id="dot" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".7" fill="#a59d82"/></pattern></defs><circle cx="91" cy="59" r="57" fill="url(#dot)"/><g fill="#fffcf3" stroke="#302e25" stroke-width="1.7"><path d="M29 31l67-19 16 62-67 19z"/><path d="M57 26h74v68H57z" fill="#f5be4c"/><path d="M81 15l69 19-18 68-69-19z"/><path d="m91 31 43 12m-46-1 39 11m-42 0 26 7m-29 4 17 5"/><circle cx="128" cy="80" r="18" fill="#f7c04f"/><path d="m119 80 6 6 12-14" stroke-width="3"/></g></svg></div></section>
 <div class="intake"><section class="paper pad">
 <div class="row"><label for="notes" class="sectiontitle">${icon('file',20)} Interview notes</label><div class="row tight"><button class="link" id="load">Load sample</button><button class="link muted" id="clear">Clear</button></div></div>
 <p class="minor">One quote per line. Separate the account and quote with <code>|</code></p>
 <textarea id="notes" aria-describedby="count" spellcheck="false" placeholder="Account | Customer quote" rows="8"></textarea>
 <div class="row meta"><span id="count"></span><span id="kind"></span></div>
 <div role="alert" id="error"></div>
 <div class="row run"><span class="minor">${icon('lock',15)} Stays in this tab</span><button class="primary" id="analyze">Analyze notes ${icon('arrow')}</button></div>
 </section>
 <aside class="paper pad side"><div class="eyebrow">A second look</div>
 <h2>Enthusiasm can hide a deal breaker.</h2>
 <div class="mock"><span class="tag intent">Commitment</span><q>Send a pilot agreement.</q></div>
 <div class="mock"><span class="tag block">Possible blocker</span><q>Security is still pending.</q></div>
 <div class="note">${icon('flag',18)}<span><strong>Both can be true.</strong> Proofmark surfaces the conflict. You decide what happens next.</span></div></aside></div>`;
 const box=$('#notes');
 const refresh=()=>{raw=box.value;$('#error').textContent='';const lines=raw.split(/\n/).filter(l=>l.trim());
 $('#count').textContent=lines.length+' lines · '+raw.length.toLocaleString('en-US')+' / 24,000 characters';
 $('#kind').textContent=raw===sample?'Synthetic sample':'English quotes';};
 box.value=raw;refresh(); box.oninput=refresh;
 $('#load').onclick=()=>{if(!box.value.trim()||raw===sample||confirm('Replace current notes with the synthetic example?')){box.value=sample;refresh();}};
 $('#clear').onclick=()=>{box.value='';refresh();box.focus();};
 $('#analyze').onclick=()=>{try{const t=performance.now();batch=Proof.analyze(raw);runtime=performance.now()-t;idx=0;answers=[];edits=batch.items.map(()=>({action:'',reason:'',cite:-1}));go(1);}catch(e){$('#error').textContent=e.message;}};
}
function reset(){
 if((!count()&&!edits.some(e=>e.reason||e.action||e.cite>=0))||confirm('Clear all review choices and return to the original notes?')){
    batch=null;answers=[];edits=[];go(0);
 }
}
const initials=s=>s.split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const badge=t=>`<span class="tag ${t}">${Proof.names[t]}</span>`;
const actionIcons={invite:'plus',verify:'question',hold:'hold'};
function review(){
 const a=batch.items[idx],draft=edits[idx],len=batch.items.length;
 main.innerHTML=`<div class="heading row"><div><button id="back" class="link muted">${icon('back',15)} Edit notes</button><h1>Review the evidence</h1></div>
 <div class="totals"><span>${batch.spans} quotes &nbsp; / &nbsp; ${len} accounts</span><span>${count()} of ${len} reviewed</span><progress max="${len}" value="${count()}"></progress></div></div>
 <div class="workspace">
 <aside class="paper queue"><div class="eyebrow">Accounts <b>${len}</b></div>${batch.items.map((c,i)=>`<button data-index="${i}" class="account ${idx===i?'selected':''}" aria-pressed="${idx===i}"><span class="avatar v${i%4}">${esc(initials(c.account))}</span><span class="word"><strong>${esc(c.account)}</strong><small>${answers[i]?Proof.actions[answers[i].action]:c.signal}</small></span>${answers[i]?icon('check'):'<i></i>'}</button>`).join('')}
 <div class="queuefoot"><button class="secondary" id="export" ${count()!==len?'disabled':''}>${icon(count()===len?'file':'lock',16)} Open brief</button>
 <small>${count()===len?'All decisions recorded':'Review every account to unlock'}</small></div></aside>
 <section class="paper quotes"><div class="row"><div class="eyebrow">Source evidence</div><span class="num">${String(idx+1).padStart(2,'0')} / ${String(len).padStart(2,'0')}</span></div>
 <h2>${esc(a.account)}</h2><p class="minor">Select the quote that matters most to your decision.</p>
 <div class="evidence">${a.evidence.map((q,i)=>`<button class="quote ${draft.cite===i?'picked':''}" data-cite="${i}" aria-pressed="${draft.cite===i}"><span class="row">${badge(q.tag)}<span class="radio"></span></span><q>${esc(q.quote)}</q><small>L${String(q.line).padStart(2,'0')} &nbsp; · &nbsp; ${esc(q.why)}</small></button>`).join('')}</div>
 <details><summary>Original notes & model details</summary>${a.sources.map(q=>`<p>L${q.line} &nbsp; ${esc(q.note)}</p>`).join('')}${a.evidence.map(q=>`<small>L${q.line} · raw prediction ${esc(q.model)} · log margin ${q.margin}</small>`).join('')}<p>Margin is the gap between the two highest model scores. Rules can change the final label. Repeated quotes within an account appear once above.</p></details></section>
 <section class="paper call"><div class="eyebrow">Your decision</div><div class="suggest"><div class="sectiontitle">${icon('flag')} ${a.signal}</div><p>${a.why}</p></div>
 <div class="choices">${Object.entries(Proof.actions).map(([key,v])=>`<button data-action="${key}" class="choice ${draft.action===key?'picked':''}" aria-pressed="${draft.action===key}">${icon(actionIcons[key])}${v} ${a.suggestion===key?'<span>Suggested</span>':''}</button>`).join('')}</div>
 <label for="reason" id="why">Why this decision?</label><textarea id="reason" rows="2" maxlength="400" placeholder="Record a specific reason…" spellcheck="false"></textarea>
 <button id="save" class="primary" disabled>${count()+(answers[idx]?0:1)===len?'Save & open brief':'Save & continue'} ${icon('arrow')}</button>
 <small id="gate" aria-live="polite"></small></section></div>`;
 const selected=$('.account.selected'),queue=$('.queue');
 if(selected && queue.scrollWidth>queue.clientWidth)queue.scrollLeft+=selected.getBoundingClientRect().left-queue.getBoundingClientRect().left-10;
 $('#back').onclick=reset;
 $('#export').onclick=()=>{if(count()===len)go(2);};
 document.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{idx=+b.dataset.index;go(1);});
 const input=$('#reason');input.value=draft.reason;
 function sync(changed=false){
   if(changed&&answers[idx]){answers[idx]=null;const pos=input.selectionStart;review();if(changed==='text'){$('#reason').focus();$('#reason').setSelectionRange(pos,pos);}return;}
   const override=draft.action&&draft.action!==a.suggestion;
   $('#why').textContent=override?'Why override the suggestion?':'Why this decision?';
   const msg=draft.cite<0?'Select a source quote':!draft.action?'Choose a next step':draft.reason.trim().length<8?'Add a reason (8+ characters)':'';
   $('#save').disabled=!!msg;$('#gate').textContent=msg||'Ready to save · Nothing will be sent';
 }
 function bind(key,fn){
   const group=[...document.querySelectorAll('[data-'+key+']')];
   for(const b of group)b.onclick=()=>{draft[key]=fn(b.dataset[key]);for(const o of group){o.setAttribute('aria-pressed',String(b===o));o.classList.toggle('picked',b===o);}sync(true);};
 }
 bind('cite',Number);bind('action',String);
 input.oninput=()=>{draft.reason=input.value;sync('text');};sync();
 $('#save').onclick=()=>{
   if($('#save').disabled)return;
   answers[idx]={...draft}; const next=batch.items.findIndex((a,i)=>!answers[i]);
   if(next<0)go(2);else{idx=next;go(1);}
 };
}
function brief(){
 const result=Proof.exportReview(batch,answers);
 const changes=result.filter(x=>x.override).length;
 main.innerHTML=`<div class="heading row"><div><button class="link muted" id="back">${icon('back',15)} Return to review</button><h1>Your pilot brief</h1></div>
 <div class="row downloads"><button id="json" class="secondary">${icon('down')} Audit JSON</button><button id="md" class="primary">${icon('down')} Download brief</button></div></div>
 <section class="paper report"><div class="summary">${Object.values(Proof.actions).map((v,i)=>`<div><span class="num">${['PILOT','CLARIFY','HOLD'][i]}</span><strong>${result.filter(r=>r.decision===v).length}</strong></div>`).join('')}<div><span class="num">OVERRIDES</span><strong>${changes}</strong></div></div>
 ${result.map((r,i)=>`<article><div class="word"><button class="link" data-edit="${i}">${esc(r.account)} ↗</button><small>${r.override?'Overrode · '+r.suggestion:'Agreed with suggestion'}</small></div><div><q>${esc(r.cited.quote)}</q><small>Source line ${r.cited.line} · ${Proof.names[r.cited.tag]}</small></div><div><strong>${r.decision}</strong><p>${esc(r.reason)}</p></div></article>`).join('')}</section>
 <div class="row reportfoot"><span class="minor">${batch.spans} quotes classified in ${runtime.toFixed(1)} ms locally · ${batch.duplicates} duplicates removed · No outreach sent</span><button id="reset" class="link">New review ${icon('arrow')}</button></div>`;
 $('#back').onclick=()=>go(1);
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{idx=+b.dataset.edit;go(1);});
 $('#reset').onclick=()=>{if(confirm('Start a new review? Download the current one first if you need it.')){raw='';batch=null;edits=[];answers=[];go(0);}};
 const save=(ext,content)=>{const a=document.createElement('a');a.download='proofmark-brief.'+ext;
   a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));a.click();$('#'+ext).innerHTML=icon('check')+(ext==='md'?'Brief downloaded':'JSON downloaded');setTimeout(()=>URL.revokeObjectURL(a.href),2500);};
 const md=s=>String(s).replace(/[\\`*_{}[\]()#+.!|<>~&-]/g,'\\$&').replace(/[\r\n]+/g,' ');
 $('#md').onclick=()=>save('md','# Pilot review · Proofmark\n\n'+changes+(changes===1?' override':' overrides')+' · No messages sent\n\n'+result.map(r=>
   '## '+md(r.account)+' — '+r.decision+'\n\n> '+md(r.cited.quote)+' (L'+r.cited.line+')\n\nReason — '+md(r.reason)+'\n\nInitial suggestion — '+r.suggestion+' ('+r.signal+')\n').join('\n'));
 $('#json').onclick=()=>save('json',JSON.stringify({version:'1.0',duplicateCount:batch.duplicates,results:result},null,2));
}
$('#help').onclick=$('#method').onclick=()=>$('#guide').showModal();
$('#close').onclick=()=>$('#guide').close();
$('.logo').onclick=e=>{e.preventDefault();if(stage)reset();};
go(0);
