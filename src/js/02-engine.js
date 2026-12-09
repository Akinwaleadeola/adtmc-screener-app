const S={v:{}};
const $=s=>document.querySelector(s),app=$('#app');
function vf(){const v=S.v,n=k=>parseFloat(v[k]),o=[];
 if(n('t')>=100.4||n('t')<=97)o.push('temperature '+v.t);
 if(n('hr')<60||n('hr')>90)o.push('heart rate '+v.hr);
 if(n('rr')<=8||n('rr')>20)o.push('respiratory rate '+v.rr);
 if(n('o')<93)o.push('SpO2 '+v.o);
 const m=(v.bp||'').match(/(\d+)\s*\/\s*(\d+)/);if(m&&(+m[1]>=130||+m[2]>=80))o.push('blood pressure '+v.bp);
 return o}
function walk(){const p=P[S.p];let L=1,why=[],path=['intake'],pend='',ref='',href=[];
 const up=(l,w)=>{L=Math.max(L,l);why.push(w)},R=()=>({L,why,path:path.concat('result'),pend,ref,href});
 vf().forEach(x=>up(3,'Abnormal vital sign: '+x));
 const pn=parseFloat(S.v.p);if(pn>=7)up(3,'Pain '+pn+' of 10 (severe)');else if(pn>=5)up(2,'Pain '+pn+' of 10 (moderate)');
 if(L>=3)return R();
 path.push('flags');
 if(S.fl.length){up(3,'Red flag present ('+S.fl.length+' checked)'+(p.fn?'. '+p.fn:''));return R()}
 for(const n of p.dps){let hit=true;
  if(n.it){path.push(n.id);hit=n.inv?(S[n.id]||[]).length<1:(S[n.id]||[]).length>=(n.n||1)}
  if(!hit)continue;
  if(n.radio){const k=n.id+'x';path.push(k);const r=S[k];if(r==null){pend='Exam finding needed.';break}const o=n.radio[+r];if(o.L){up(o.L,o.w);break}continue}
  if(n.test){path.push('test');if(S.rs==='pos'){up(2,'Rapid strep positive');break}if(S.rs==='neg'){why.push('Rapid strep negative');continue}pend='Rapid strep result needed.';break}
  if(n.L){up(n.L,n.w+(n.mask?'. Place a mask on the Soldier':''));break}
  if(n.ref){ref=n.ref;href=n.href;why.push('Screen next: '+n.ref);break}}
 if(p.noMC&&L===1&&!ref)up(2,'This protocol has no minor-care treatment. AEM Now');
 return R()}
function canResult(){const w=walk();return w.L>=3||(!w.pend&&w.path.filter(s=>s!=='result').every(s=>S.done.includes(s)))}
function node(id){return P[S.p].dps.find(n=>n.id===id||n.id+'x'===id)}
function title(id){if(id==='intake')return'Intake and vitals';if(id==='flags')return'Red flags';if(id==='test')return'Rapid strep and culture';if(id==='result')return'Disposition and note';const n=node(id);return id===n.id?n.t:n.rt}
const ICON={home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',screening:'M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2h9',medications:'M10.5 20.5l-7-7a4.95 4.95 0 117-7l7 7a4.95 4.95 0 11-7 7zM8.5 8.5l7 7',procedures:'M4 6h16M4 12h16M4 18h10',more:'M5 12h.01M12 12h.01M19 12h.01'};
function nav(){const h=(location.hash||'#home').slice(1),cur=h.startsWith('screen')?'screening':h.startsWith('med')?'medications':h.startsWith('efmb')?'efmb':h.startsWith('proc')?'procedures':h;
 $('#nav').innerHTML=[['home','Home'],['screening','Screening'],['medications','Medications'],['procedures','Procedures'],['efmb','EFMB prep'],['quiz','Quiz'],['glossary','Glossary']].map(([k,t])=>'<a href="#'+k+'"'+(k===cur?' aria-current="page"':'')+'>'+t+'</a>').join('');
 const tc=['home','screening','medications','procedures'].includes(cur)?cur:'more';
 $('#tabs').innerHTML=[['home','Home'],['screening','Screen'],['medications','Meds'],['procedures','Train'],['more','More']].map(([k,t])=>'<a href="#'+k+'"'+(k===tc?' aria-current="page"':'')+'><span class="pill"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+ICON[k]+'"/></svg></span>'+t+'</a>').join('');
 document.body.classList.toggle('inflow',/^screen-/.test(h));
 const c=$('#nav [aria-current]');if(c&&c.scrollIntoView)c.scrollIntoView({inline:'center',block:'nearest'})}
function head(cr,t){return '<div class="crumb">'+cr+'</div><h1>'+t+'</h1>'}
const FOOT='<footer>Based on MEDCOM Pam 40-7-21 (13 Nov 2019). Reference aid only; follow your supervising provider and local SOPs. Provider review: [name, rank, date].</footer>';
function route(){clearInterval(Q.timer);nav();const h=(location.hash||'#home').slice(1);window.scrollTo(0,0);const m=h.match(/^screen-([a-j]\d+)$/);
 if(m&&P[m[1]]){pushRecent(h,P[m[1]].code+' '+P[m[1]].name);if(S.p!==m[1]){const v=S.v;for(const k in S)delete S[k];Object.assign(S,{v,p:m[1],fl:[],chk:[],step:'intake',done:[]})}return screen()}
 const mm=h.match(/^med-(\d+)$/);if(mm)return meds(+mm[1]);
 const pm=h.match(/^proc-(.+)$/);if(pm){PTID=pm[1];return procTask(pm[1])}
 const em=h.match(/^efmb-(.+)$/);if(em){EFT=em[1];return efTask(em[1])}
 const so=(c,t,p)=>()=>{app.innerHTML=head(c,t)+'<div class="card"><p>'+p+'</p></div>'+FOOT};
 const T={home,more,screening:chooser,medications:meds,glossary,procedures:procList,efmb:efmb,quiz:quizPage};
 (T[h]||home)()}
const STPREF={"A-1": [["081-833-0254", "Perform a HEENT Exam"], ["081-833-0243", "Provide Treatment for Common Throat Infections"], ["081-833-0248", "Obtain a Throat Culture"]], "A-2": [["081-833-0254", "Perform a HEENT Exam"], ["081-833-0241", "Provide Treatment for Common Ear Infections"], ["081-833-0020", "Administer Ear Medications"]], "A-3": [["081-833-0254", "Perform a HEENT Exam"], ["081-833-0242", "Provide Treatment for Sinus Infections"], ["081-833-0243", "Provide Treatment for Common Throat Infections"], ["081-833-0245", "Provide Care for Common Respiratory Disorders"]], "A-4": [["081-833-0254", "Perform a HEENT Exam"], ["081-833-0241", "Provide Treatment for Common Ear Infections"], ["081-833-0059", "Irrigate an Obstructed Ear"], ["081-833-0020", "Administer Ear Medications"]], "A-5": [["081-833-0254", "Perform a HEENT Exam"]], "B-1": [["081-833-0222", "Treat Common Musculoskeletal Disorders"]], "B-2": [["081-833-0222", "Treat Common Musculoskeletal Disorders"], ["081-833-0091", "Initiate Treatment for Neck Wounds"], ["081-833-0177", "Apply a Cervical Collar"], ["081-833-0181", "Apply a Long Spine Board"]], "B-3": [["081-833-0269", "Perform an Examination of the Shoulder"], ["081-833-0222", "Treat Common Musculoskeletal Disorders"]], "B-4": [["081-833-0270", "Perform an Examination of the Elbow"], ["081-833-0222", "Treat Common Musculoskeletal Disorders"]], "B-5": [["081-833-0222", "Treat Common Musculoskeletal Disorders"], ["081-833-0273", "Perform an Examination of the Wrist"]], "B-6": [["081-833-0222", "Treat Common Musculoskeletal Disorders"], ["081-833-0263", "Apply a Rigid Splint"], ["081-833-0264", "Apply an Elastic Bandage"]], "B-7": [["081-833-0274", "Perform an Examination of the Hip"], ["081-833-0222", "Treat Common Musculoskeletal Disorders"], ["081-833-0266", "Immobilize the Pelvis"]], "B-8": [["081-833-0268", "Perform an Examination of the Knee"], ["081-833-0222", "Treat Common Musculoskeletal Disorders"], ["081-833-0263", "Apply a Rigid Splint"], ["081-833-0264", "Apply an Elastic Bandage"]], "B-9": [["081-833-0272", "Perform an Examination of the Ankle"], ["081-833-0222", "Treat Common Musculoskeletal Disorders"], ["081-833-0263", "Apply a Rigid Splint"], ["081-833-0264", "Apply an Elastic Bandage"]], "B-10": [["081-833-0222", "Treat Common Musculoskeletal Disorders"], ["081-833-0263", "Apply a Rigid Splint"], ["081-833-0264", "Apply an Elastic Bandage"]], "B-11": [["081-833-0222", "Treat Common Musculoskeletal Disorders"], ["081-833-0263", "Apply a Rigid Splint"], ["081-833-0264", "Apply an Elastic Bandage"]]};
const STP=window.STP_DATA||null;
const STPURL='https://claude.ai/artifact/QpCMW7kLFAayPA7MMoE4Ae';
const STPI={};if(STP)STP.forEach(t=>{STPI[t.id]=1});
let PM='study',PGR={},PTID='',PGID='';
const ppr=()=>{try{return JSON.parse(ls.get('stp_pr')||'{}')}catch(e){return{}}};
const arealabel=a=>a.replace(/^SA\d+\s*/,'');
const areanum=a=>parseInt((a.match(/^SA(\d+)/)||[0,99])[1],10);
const lkx=s=>esc(s).replace(/\b(0\d{2}-[A-Z0-9]{3}-\d{4})\b/g,m=>STPI[m]?'<a href="#proc-'+m+'">'+m+'</a>':m);
const PNOTE='<div class="note"><b>Edition check.</b> This section uses STP 8-68W13-SM-TG dated 3 May 2013, which replaced the 15 April 2009 edition. Clinical steps can be superseded, so confirm against current guidance and your supervising provider. These pages are a study aid. They do not replace hands-on training, an order for the procedure, or your provider’s authorization. Wording is shown as printed in the manual.</div>';
function relProc(code){const r=STPREF[code];if(!r||!r.length)return'';return '<p><b>Related procedures</b> (STP 8-68W13-SM-TG): '+r.map(x=>STP&&STPI[x[0]]?'<a href="#proc-'+x[0]+'">'+esc(x[1])+'</a>':esc(x[1])+' ('+x[0]+')').join('; ')+'.</p>'}
function procOpen(){const pr=ppr(),M={};
 Object.keys(STPREF).forEach(c=>STPREF[c].forEach(x=>{(M[x[0]]=M[x[0]]||{id:x[0],title:x[1],used:[]}).used.push(c)}));
 const L=Object.values(M).sort((a,b)=>a.title.localeCompare(b.title));
 app.innerHTML=head('Training','Procedures')+'<div class="lockn"><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8A5A00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 118 0v3"/></svg><div><b>Official step-by-step is not in this open page</b><p>The 68W Soldier’s Manual and Trainer’s Guide (STP 8-68W13-SM-TG) is limited to U.S. Government use, so its steps are not here. This page lists the procedures your protocols call for and keeps your own practice log.</p>'+(STPURL?'<a class="btn" href="'+STPURL+'">Open the private edition</a> <span class="mu">Who can open it is set by the page owner\u2019s sharing settings.</span>':'<span class="mu">Ask the page owner for the private edition.</span>')+'</div></div><input class="sr" id="pq" type="search" placeholder="Search a procedure or task number" aria-label="Search procedures" style="width:100%;box-sizing:border-box;margin:12px 0"><div id="pl"></div><div class="note"><b>Practice log stays on this device.</b> No names, no patients.</div>'+FOOT;
 const show=q=>{const pr=ppr();q=q.trim().toLowerCase();const l=L.filter(t=>!q||(t.title+' '+t.id).toLowerCase().includes(q));
  $('#pl').innerHTML=l.map(t=>{const p=pr[t.id],c=stc(p);return '<details class="lane card" data-pt="'+t.id+'"><summary><span><b>'+esc(t.title)+'</b><small>'+t.id+' · used in '+t.used.join(', ')+'</small></span><span class="st '+c[1]+'">'+(p?(p.go>0?'GO '+p.go+'x':'Practiced '+p.n+'x'):'New')+'</span></summary><div class="plog"><span>'+(p?'Practiced '+p.n+'x, graded GO '+p.go+'x':'Not practiced yet')+'</span><button type="button" class="btn" data-pl="go">Log GO</button><button type="button" class="btn o" data-pl="try">Log attempt</button></div></details>'}).join('')||'<p>No match.</p>'};
 show('');$('#pq').addEventListener('input',e=>show(e.target.value));
 $('#pl').addEventListener('click',e=>{const b=e.target.closest('[data-pl]');if(!b)return;const d=b.closest('[data-pt]'),id=d.dataset.pt,pr=ppr(),p=pr[id]||{n:0,go:0};p.n++;if(b.dataset.pl==='go')p.go++;pr[id]=p;ls.set('stp_pr',JSON.stringify(pr));const q=$('#pq').value;show(q);const nd=document.querySelector('[data-pt="'+id+'"]');if(nd)nd.open=true})}
function procList(){
 if(!STP)return procOpen();
 const pr=ppr(),QUICK=['081-833-3017','081-833-0197','081-833-0065','081-833-0075','081-833-0254','081-833-0222','081-833-0263','081-833-0264'];
 app.innerHTML=head('Training','Procedures')+PNOTE+'<input class="sr" id="pq" placeholder="Search by title or task number, such as catheter or 081-833-3017" aria-label="Search procedures" style="width:100%;box-sizing:border-box;margin-bottom:12px"><div id="pl"></div>'+FOOT;
 const item=t=>{const p=pr[t.id];return '<a href="#proc-'+t.id+'">'+esc(t.title)+'<br><span class="mu">'+t.id+' · '+(p?'Practiced '+p.n+'x, graded GO '+p.go+'x':'Not practiced yet')+'</span></a>'};
 const show=q=>{q=q.trim().toLowerCase();let h='';
  if(!q){const qk=QUICK.map(i=>STP.find(t=>t.id===i)).filter(Boolean);h+='<h2>Common procedures</h2><div class="lst">'+qk.map(item).join('')+'</div>'}
  const list=STP.filter(t=>!q||(t.title+' '+t.id+' '+arealabel(t.area)).toLowerCase().includes(q)),ar={};
  list.forEach(t=>{(ar[t.area]=ar[t.area]||[]).push(t)});
  const keys=Object.keys(ar).sort((a,b)=>areanum(a)-areanum(b));
  h+=keys.map(a=>'<h2>'+esc(arealabel(a))+' <span class="mu">('+ar[a].length+')</span></h2><div class="lst">'+ar[a].map(item).join('')+'</div>').join('')||'<p>No match.</p>';
  $('#pl').innerHTML=h};
 show('');$('#pq').addEventListener('input',e=>show(e.target.value))}
const pnote=s=>'<div class="note" style="margin-left:18px;'+(s.k==='caution'||s.k==='warning'?'border:1px solid #B3261E;':'')+'">'+lkx(s.t)+'</div>';
function pmeas(t){return t.meas&&t.meas.length?t.meas:t.steps.filter(s=>s.k==='s'&&s.l===1).map(s=>({n:s.n,t:s.t}))}
function procTask(id){const t=STP&&STP.find(x=>x.id.toLowerCase()===String(id).toLowerCase());
 if(!t)return procList();
 if(PGID!==t.id){PGR={};PGID=t.id}
 const gr=PM==='grade',p=ppr()[t.id],ms=pmeas(t);let pre='',h='',open=false;
 t.steps.forEach(s=>{
  if(s.k!=='s'&&!open){pre+=pnote(s);return}
  if(s.k==='s'&&s.l===1){if(open)h+='</details>';h+='<details class="stp"'+(PM==='study'?' open':'')+'><summary>'+s.n+'. '+lkx(s.t)+'</summary>';open=true;return}
  if(s.k==='s')h+='<p style="margin:6px 0 6px '+(Math.max(0,s.l-1)*18)+'px">'+(s.l===2?s.n+'.':'('+s.n+')')+' '+lkx(s.t)+'</p>';
  else h+=pnote(s)});
 if(open)h+='</details>';
 app.innerHTML=head('Procedures / '+esc(arealabel(t.area)),esc(t.title))+PNOTE+
 '<div class="card"><p class="mu">Task '+t.id+' · '+esc(arealabel(t.area))+'</p><p><b>Conditions.</b> '+lkx(t.conditions)+'</p><p><b>Standards.</b> '+lkx(t.standards)+'</p></div>'+
 '<div class="bar" style="margin:0 0 12px">'+[['study','Study'],['recall','Recall'],['grade','Self-grade']].map(m=>'<button class="btn'+(PM===m[0]?'':' o')+'" data-pf="'+m[0]+'" aria-pressed="'+(PM===m[0])+'">'+m[1]+'</button>').join('')+'</div>'+
 '<p class="mu">'+(PM==='study'?'All steps shown.':PM==='recall'?'Steps are collapsed. Say each step out loud, then open it to check yourself.':'Check each performance measure as you complete it. The manual scores GO only when every measure passes.')+'</p>'+
 (gr?'<div class="card" id="pgr" aria-live="polite"></div><div class="card"><h2>Performance measures</h2>'+ms.map((m,i)=>'<label class="opt" style="padding:6px 0"><input type="checkbox" data-pg="'+i+'"'+(PGR[i]?' checked':'')+'><span>'+esc(m.n)+'. '+esc(m.t)+'</span></label>').join('')+'</div><div class="bar"><button class="btn" data-pf="log">Log this attempt</button><button class="btn o" data-pf="reset">Clear checks</button></div><p class="mu">'+(p?'Logged so far: '+p.n+' attempts, '+p.go+' graded GO.':'No attempts logged yet.')+'</p>':'')+
 pre+'<div class="card">'+h+'</div>'+
 (t.setup?'<details class="card"><summary>Evaluator setup</summary><p>'+lkx(t.setup)+'</p></details>':'')+
 (t.refs?'<p class="mu">References: '+esc(t.refs)+'</p>':'')+
 '<p><a href="#procedures">Back to all procedures</a></p>'+FOOT;
 if(gr)pgUpdate()}
function pgUpdate(){const t=STP.find(x=>x.id===PGID),ms=pmeas(t),n=Object.keys(PGR).filter(k=>PGR[k]).length,el=$('#pgr');
 if(el)el.innerHTML=n>=ms.length?'<span class="chip" style="background:#1E7A3C;color:#fff">GO</span> Every measure checked.':'<span class="chip" style="background:#B3261E;color:#fff">NO-GO so far</span> '+n+' of '+ms.length+' measures checked.'}
app.addEventListener('click',e=>{const b=e.target.closest('[data-pf]');if(!b)return;const a=b.dataset.pf;
 if(a==='study'||a==='recall'||a==='grade'){PM=a;procTask(PTID)}
 else if(a==='reset'){PGR={};procTask(PTID)}
 else if(a==='log'){const t=STP.find(x=>x.id===PGID),ms=pmeas(t),n=Object.keys(PGR).filter(k=>PGR[k]).length,pr=ppr(),p=pr[t.id]||{n:0,go:0};p.n++;if(n>=ms.length)p.go++;pr[t.id]=p;ls.set('stp_pr',JSON.stringify(pr));PGR={};procTask(PTID)}});
app.addEventListener('change',e=>{const g=e.target.dataset.pg;if(g===undefined)return;PGR[g]=e.target.checked;pgUpdate()});

function glossary(){app.innerHTML=head('Reference','Glossary')+'<div class="card">'+Object.keys(G).sort().map(k=>'<p><b>'+k+'</b><br>'+G[k]+'</p>').join('')+'</div>'+FOOT}
function chooser(){const ser={};Object.keys(P).forEach(k=>(ser[P[k].s]=ser[P[k].s]||[]).push(k));
 app.innerHTML=head('Screening','Choose the complaint')+'<div class="note"><b>Before you start.</b> This is for generally healthy Soldiers. Pregnancy, chronic conditions, or a hospital discharge in the last month: refer to the supervising provider.</div><input class="sr" id="cq" type="search" placeholder="Search a complaint, such as headache or C-2" aria-label="Search complaints" style="width:100%;box-sizing:border-box;margin-bottom:8px"><div id="cc"></div><div id="cl"></div>'+FOOT;
 const wide=window.innerWidth>700;
 const show=q=>{q=q.trim().toLowerCase();const h=Object.keys(ser).map(n=>{const ks=ser[n].filter(k=>!q||(P[k].code+' '+P[k].name+' '+n).toLowerCase().includes(q));if(!ks.length)return'';return '<details class="ser"'+(q||wide?' open':'')+'><summary>'+P[ser[n][0]].code[0]+' · '+n+' <span class="mu">('+ks.length+')</span></summary><div class="lst">'+ks.map(k=>'<a href="#screen-'+k+'">'+P[k].code+' '+P[k].name+'</a>').join('')+'</div></details>'}).join('');$('#cl').innerHTML=h||'<p>No match.</p>'};
 show('');$('#cq').addEventListener('input',e=>{show(e.target.value);$('#cc').style.display=e.target.value.trim()?'none':''});
 $('#cc').innerHTML='<h2>Common complaints</h2><div class="ccs">'+['a1','a3','b1','b8','a2'].filter(k=>P[k]).map(k=>'<a href="#screen-'+k+'"><span class="cd">'+P[k].code+'</span>'+P[k].name+'</a>').join('')+'</div>'}
function opts(k,list){return list.map((o,i)=>'<label class="opt'+(k==='fl'?' flg':'')+'"><input type="checkbox" data-k="'+k+'" data-i="'+i+'"'+((S[k]||[]).includes(i)?' checked':'')+'><span>'+o[0]+(o[1]?'<small>'+o[1]+'</small>':'')+'</span></label>').join('')}
function radios(name,attr,list,cur){return list.map((o,i)=>'<label class="opt"><input type="radio" name="'+name+'" '+attr+' value="'+i+'"'+(String(cur)===String(i)?' checked':'')+'><span>'+o[0]+(o[1]?'<small>'+o[1]+'</small>':'')+'</span></label>').join('')}
function body(){const s=S.step,p=P[S.p],vi=(k,l,h)=>'<label class="f">'+l+'<input inputmode="'+(k==='bp'?'text':'decimal')+'" autocomplete="off" data-v="'+k+'" value="'+(S.v[k]||'')+'"><small>'+h+'</small></label>';
 if(s==='intake')return(p.pre?'<div class="note">'+p.pre+'</div>':'')+'<div class="vg">'+vi('t','Temperature (F)','Abnormal: 100.4 or higher, 97.0 or lower')+vi('hr','Heart rate','Abnormal: under 60, over 90')+vi('rr','Respiratory rate','Abnormal: 8 or less, over 20')+vi('o','SpO2 (%)','Abnormal: under 93')+vi('bp','Blood pressure','Abnormal: 130/80 or higher. Type as 120/80')+vi('p','Pain (0 to 10)','5 to 6 AEM, 7 to 10 provider')+'</div><div class="note">Any abnormal vital sign is an automatic <b>Provider Now</b>. For female Soldiers, record the '+g('LMP')+'; if over 28 days ago, contact the provider.</div>';
 if(s==='flags'&&!p.fl.length)return '<p>The pamphlet lists no red flags for this protocol. Continue to the next step.</p>';
 if(s==='flags')return '<p>Check any that are present. <b>Any one means Provider Now.</b></p>'+opts('fl',p.fl)+'<div class="note">'+(p.fn?p.fn+'. ':'')+'If any is checked: start emergency treatment as needed, contact the nearest provider, and arrange transport.</div>';
 if(s==='test')return '<div class="note">Tell the supervising privileged provider before ordering this test.</div><p><b>'+g('RADT')+' result</b></p>'+radios('rs','',[['Positive','AEM Now'],['Negative','Continue to treatment.']].map((o,i)=>o),S.rs==='pos'?0:S.rs==='neg'?1:'')+'<p class="mu">Choose a result to continue. Send a culture after a negative result when higher risk: barracks, positive close contact, immunosuppressed contact, or history of '+g('ARF')+'. Results take 24 to 48 hours.</p>';
 if(s!=='result'){const n=node(s);
  if(s!==n.id)return '<p>'+(n.ri||'Select the finding.')+'</p>'+radios('x','data-x="'+s+'"',n.radio.map(o=>[o.l,o.L?NAMES[o.L]:'Continue']),S[s])+'<p class="mu">Choose a finding to continue.</p>';
  if(n.inv)return(n.pre?'<div class="note">'+n.pre+'</div>':'')+'<p>Check each that applies. <b>'+(n.L?'If none apply: '+NAMES[n.L]+'. If any apply, go on to treatment.':'If it is not present, screen the other symptoms. If it is present, go on to treatment.')+'</b></p>'+opts(n.id,n.it)+(n.nt?'<div class="note">'+n.nt+'</div>':'');
  const q=n.n>1?'Three or more':'Any one',res=n.test?'a '+g('rapid strep')+' and culture test':n.radio?'an otoscope exam':n.L===3?'Provider Now':n.L===2?'AEM Now':'screening with another protocol';
  return(n.pre?'<div class="note">'+n.pre+'</div>':'')+'<p>Check each that applies. <b>'+q+' means '+res+'.</b></p>'+opts(n.id,n.it)+(n.nt?'<div class="note">'+n.nt+'</div>':'')+(n.mask?'<div class="note">Place a mask on the Soldier if this applies.</div>':'')}
 const w=walk(),miss=['t','hr','rr','o','bp','p'].filter(k=>!S.v[k]);
 const head2=w.ref?'<span class="chip" style="background:#5B6B7D;color:#fff">Next protocol</span><h2 style="font-size:26px;margin:6px 0">Screen another protocol</h2><p>'+w.ref+'</p><div class="bar">'+w.href.map(h=>'<a class="btn" href="#screen-'+h+'">Open '+P[h].code+'</a>').join('')+'</div>':'<span class="chip" style="background:'+BG[w.L]+';color:'+FG[w.L]+'">Level '+['','III','II','I'][w.L]+'</span><h2 style="font-size:28px;margin:6px 0">'+NAMES[w.L]+'</h2>';
 return '<div class="card" style="border:2px solid '+(w.ref?'#5B6B7D':BG[w.L])+'">'+head2+'<ul>'+(w.why.map(x=>'<li>'+x+'</li>').join('')||'<li>No red flags or decision points triggered.</li>')+'</ul></div>'
 +(miss.length&&w.L<3?'<div class="note">Vital signs are incomplete. Vitals are required documentation.</div>':'')
 +(w.L===1&&!w.ref?'<details class="card acc" open><summary>Treatment protocol ('+g('MCP')+')</summary>'+p.tx+'<p class="mu">Activity modification: '+p.act+'. See the <a href="#medications">medication page</a>.</p>'+relProc(p.code)+'</details>':'')
 +'<h2>Before the Soldier leaves</h2>'+['Consult the supervising privileged provider','Review allergies, current medications, and LMP before any medication','Review with the supervising NCO (anyone may overrule Minor care)'].map((o,i)=>'<label class="opt"><input type="checkbox" data-k="chk" data-i="'+i+'"'+(S.chk.includes(i)?' checked':'')+'><span>'+o+'</span></label>').join('')
 +'<h2 style="margin-top:16px">'+g('SOAP-D')+' note</h2><textarea id="nt" readonly aria-label="Note">'+note()+'</textarea>'}
function note(){const v=S.v,w=walk(),p=P[S.p],dl=p.dps.filter(n=>n.it&&w.path.includes(n.id)).map(n=>n.t+' '+(S[n.id]||[]).length+'/'+n.it.length).join(', '),rd=p.dps.filter(n=>n.radio&&S[n.id+'x']!=null).map(n=>n.rt+': '+n.radio[+S[n.id+'x']].l.replace(/<[^>]+>/g,'')).join('; ');
 return 'S: '+p.name+' ('+p.code+').\nO: T '+(v.t||'-')+' HR '+(v.hr||'-')+' RR '+(v.rr||'-')+' SpO2 '+(v.o||'-')+' BP '+(v.bp||'-')+' pain '+(v.p||'-')+'. Red flags: '+(S.fl.length?S.fl.length+' present':'none')+'. '+dl+'.'+(rd?' '+rd+'.':'')+(S.rs?' RADT '+(S.rs==='pos'?'positive':'negative')+'.':'')+'\nA: '+p.code+' '+p.name+'\nP: '+(w.ref?'Screen '+w.ref+'.':'Per protocol.')+'\nD: '+(w.ref?'Pending next protocol':NAMES[w.L])}
function rail(){const w=walk(),ok=canResult();setTimeout(()=>{const c=$('#rail [aria-current]');if(c&&c.scrollIntoView)c.scrollIntoView({inline:'center',block:'nearest'})},0);$('#rail').innerHTML=w.path.map((s,i)=>'<li><button data-go="'+s+'"'+(s===S.step?' aria-current="step"':'')+(s==='result'&&!ok?' disabled':'')+'>'+(i+1)+'. '+title(s)+'</button></li>').join('')}
function sum(){const w=walk(),fin=S.step==='result'||w.L>=2;const mc=$('#mchip');if(mc){mc.textContent=fin?(w.ref?'Next protocol':NAMES[w.L]):'In progress';mc.style.background=fin&&!w.ref?BG[w.L]:'#5B6B7D';mc.style.color=fin&&!w.ref?FG[w.L]:'#fff'}
 $('#sum').innerHTML='<h2>Running summary</h2><span class="chip" style="background:'+(fin?BG[w.L]:'#5B6B7D')+';color:'+(fin?FG[w.L]:'#fff')+'">'+(fin?NAMES[w.L]:'In progress')+'</span>'+(w.pend?'<p>'+w.pend+'</p>':'')+'<ul>'+(w.why.map(x=>'<li>'+x+'</li>').join('')||'<li>Nothing flagged yet.</li>')+'</ul><p class="mu">Activity modification: '+P[S.p].act+'</p><p class="mu">The disposition is final only after the last step. Consult the supervising privileged provider before the Soldier leaves.</p>'}
function dbar(){const w=walk(),el=$('#dbar');if(!el)return;const fin=S.step==='result';
 if(w.ref){el.style.background='#5B6B7D';el.style.color='#fff';el.textContent='Screen another protocol';return}
 el.style.background=BG[w.L];el.style.color=FG[w.L];el.innerHTML='<b>'+NAMES[w.L]+'</b><span>'+(fin?'Final':(w.L===3?'Red flag or decision triggered':'So far. Updates as you tick'))+'</span>'}
function ctaLabel(){const b=document.querySelector('#actbar [data-go=next]');if(!b)return;const s=S.step;let list=null;
 if(s==='flags')list=S.fl;else if(s!=='intake'&&s!=='test'&&s!=='result'){const n=node(s);if(n&&s===n.id&&n.it)list=S[n.id]||[]}
 b.textContent=list&&!list.length?'None of these. Continue':'Continue'}
function upd(){rail();sum();dbar();ctaLabel();const t=$('#nt');if(t)t.value=note()}
function screen(){const last=S.step==='result',st=walk().path,i=st.indexOf(S.step),p=P[S.p];
 app.innerHTML=head('Screening / '+p.s+' / '+p.code+' '+p.name,title(S.step))+'<div class="dbar" id="dbar" role="status"></div><div class="grid"><ol class="rail" id="rail"></ol><section class="card"><div id="body">'+body()+'</div><div class="bar" id="actbar"><span class="chip mchip" id="mchip"></span>'+(i>0?'<button class="btn o" data-go="back">Back</button>':'')+(last?'<button class="btn" data-go="copy">Copy note</button><button class="btn o" data-go="restart">Start new screening</button>':'<button class="btn" data-go="next">Continue</button>')+'</div></section><aside class="card" id="sum"></aside></div>'+FOOT;upd()}
function go(x){const st=walk().path,i=st.indexOf(S.step);
 if(x==='next'){const cur=S.step;if(!S.done.includes(cur))S.done.push(cur);const w=walk(),j=w.path.indexOf(cur),nx=w.L>=3?'result':(j<0?'result':w.path[j+1]);if(nx==='result'&&!canResult())return;S.step=nx}
 else if(x==='back')S.step=st[Math.max(0,i-1)];
 else if(x==='restart'){const p=S.p;for(const k in S)delete S[k];Object.assign(S,{v:{},p,fl:[],chk:[],step:'intake',done:[]})}
 else if(x==='copy'){try{navigator.clipboard.writeText(note())}catch(e){const a=$('#nt');if(a)a.select()}return}
 else if(st.includes(x)&&(x!=='result'||canResult()))S.step=x;
 screen();window.scrollTo(0,0)}
