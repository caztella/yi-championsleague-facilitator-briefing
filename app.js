function uid(){return crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(18)),x=>x.toString(16).padStart(2,'0')).join('')}
const $=id=>document.getElementById(id), names=[,'Your role','How to play','Debrief & reflection','Safety & incident response','Operations & wrap-up','The stations','Logistics & XXX values · Optional'],recap=['Check which scoring version applies and confirm all XXX values.','Stay with your group and give them space to make decisions.','Explain the goal, observe play and record the result.','Help participants share, analyse and transfer what they learnt.','Stop, secure, assist, inform and document.','Complete the score check and after-action review.','You’ve covered the station rules, resets and common faults.','Confirm the values with the team before play.']
const offline=location.protocol==='file:',storeKey=window.INFO?'yi-cl-info':'yi-cl-v3',fresh=()=>({i:0,seen:{},answers:{},start:Date.now(),uuid:uid(),mode:'home'}),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let s,volatile=false,busy=false
try{s=JSON.parse(localStorage.getItem(storeKey))}catch{}
s ||=fresh()
let lastSave=0,saveTimer
function saveNow(){lastSave=Date.now();clearTimeout(saveTimer);try{localStorage.setItem(storeKey,JSON.stringify(s))}catch{volatile=true}}
function save(){const wait=60000-(Date.now()-lastSave);if(wait<=0)return saveNow();clearTimeout(saveTimer);saveTimer=setTimeout(saveNow,wait)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()})
window.addEventListener('beforeunload',saveNow)
if(window.INFO){for(let i=pages.length-1;i>=0;i--)if(pages[i].q)pages.splice(i,1)}
for(let m=7;m>=1;m--){const i=pages.findIndex(p=>p.m===m);if(i>=0)pages.splice(i,0,{m,h:names[m],cover:1,body:[{s:'<div style="text-align:center;padding:32px 0"><img src="'+pics[1]+'" alt="Youth Inspired Consulting" style="width:min(260px,80%)"><div style="font-size:14px;letter-spacing:3px;text-transform:uppercase;color:#007c7b;font-weight:800;margin:24px 0 8px">Module '+m+'</div><div style="font-size:clamp(32px,8vw,48px);font-weight:800;line-height:1.15;color:#193d40">'+names[m]+'</div></div>'}]})}
pages.forEach((p,i)=>p.i=i)
const group=m=>pages.filter(p=>p.m===m),questions=pages.filter(p=>p.q),safety=group(4).filter(p=>p.q),ok=p=>s.answers[p.id]===p.c,done=p=>p.q?p.id in s.answers:!!s.seen[p.i],complete=m=>group(m).every(done)&&(m!==4||safety.every(ok)),required=()=>pages.filter(p=>p.m!==7||s.lead),missing=()=>required().find(p=>!done(p)),wrong=()=>required().filter(p=>p.q&&!ok(p))
const btn=(label,fn,cls='row')=>'<button class="'+cls+'" onclick="'+fn+'">'+label+'</button>',next=(label,fn)=>btn(label+' &nbsp; →',fn,'primary'),back=fn=>btn('← Back',fn,'quiet'),tag=t=>'<div class="tag">'+t+'</div>',head=t=>'<h1>'+t+'</h1>',jump=i=>'openPage('+i+')',pic=(id,h)=>'<figure><button onclick="expandPic('+id+')" aria-label="Enlarge '+esc(h)+'"><img src="'+pics[id]+'" alt="'+esc(h)+'"'+(id===16?' style="transform:rotate(-90deg)"':'')+'></button><small>Tap to enlarge</small></figure>'
$('logo').src=pics[1]
function expandPic(id){const z=$('zoom');z.querySelector('img').src=pics[id];z.showModal();z.scrollLeft=z.scrollTop=0}
function draw(html,foot=''){
 save();$('root').innerHTML='<article>'+html+(volatile?'<p>Device storage unavailable. Keep this tab open.</p>':'')+'</article>'
 if(s.mode==='page'||s.mode==='read')highlightTargets($('root'))
 $('actions').innerHTML=foot;$('bar').style.width=100*required().filter(done).length/required().length+'%'
 $('menu').hidden=busy
 $('menu').textContent='Modules'
 $('menu').onclick=()=>directory()
 $('root').focus({preventScroll:true});window.scrollTo(0,0)
}
function go(mode){if(busy)return;cancelNext();s.mode=mode;render()}
function reset(){if(confirm('Start again and clear this device’s current progress? Saved submissions will remain.')){s=fresh();go('home')}}
function firstPending(){return !s.result&&questions.find(t=>!done(t))}
function allowed(t){
 if(!t)return false
 if(s.result)return true
 const gate=firstPending()
 return (!gate||t.i<=gate.i)&&(t.m<=4||safety.every(ok))
}
function openPage(i){
 if(busy||!allowed(pages[i]))return
 s.i=i;go('page')
}
let timer
function cancelNext(){clearTimeout(timer)}
function closeList(){$('directory').close()}
function showList(title,html){
 cancelNext()
 $('heading').textContent=title;$('list').innerHTML=html
 if(!$('directory').open)$('directory').showModal()
 $('directory').scrollTop=0
 $('list').querySelector('[aria-current]')?.scrollIntoView?.({block:'center'})
}
function directory(){
 showList('Modules',names.map((name,m)=>{
 const g=group(m),locked=!allowed(g[0])
 return '<button class="row" '+(locked?'disabled':m===pages[s.i].m&&s.mode==='page'?'aria-current="page"':'')+' onclick="closeList();cover('+m+')"><span>'+m+'</span>'+name+'<i>'+(locked?'Locked':complete(m)?'✓':g.filter(done).length+' / '+g.length)+'</i></button>'
 }).join(''))
}
function choose(i){if(allowed(pages[i])){closeList();openPage(i)}}
function pageList(){
 const p=pages[s.i],g=group(p.m),gate=firstPending()
 let html='',station=''
 if(gate&&gate.m===p.m)html+=btn('Next unanswered question · page '+(g.indexOf(gate)+1),'choose('+gate.i+')')
 for(const [j,t] of g.entries()){
 if(t.station&&t.station!==station){station=t.station;html+='<h3>'+station+'</h3>'}
 const locked=!allowed(t)
 const state=locked?'Locked':done(t)?t.q?ok(t)?'Correct':'Incorrect':'Read':t.q?'Answer':''
 html+='<button class="row" '+(locked?'disabled':t===p?'aria-current="page"':'')+' onclick="choose('+t.i+')"><span>'+(j+1)+'</span>'+(t.q||t.h)+'<i>'+state+'</i></button>'
 }
 showList(names[p.m],html)
}
function directoryReview(filter){
 const items=required().filter(t=>filter==='Remaining'?!done(t):t.q&&done(t)&&(filter==='Questions'||ok(t)===(filter==='Correct')))
 showList(filter,btn('Jump back to the end','closeList();go(s.result?\'results\':\'summary\')')+items.map(t=>'<button class="row" '+(allowed(t)?'':'disabled')+' onclick="choose('+t.i+')">'+(t.station||names[t.m])+' · '+(t.q||t.h)+'</button>').join('')||'<p>No matching pages.</p>')
}

const matchText=p=>[names[p.m],p.station,p.h,p.q,JSON.stringify(p.body),JSON.stringify(p.table)].join(' ').replace(/<[^>]*>/g,'').toLowerCase()

function steps(p){
 if(!p.station)return ''
 return '<div class="steps">'+pages.filter(t=>t.station===p.station).map((t,i)=>'<button '+(p===t?'aria-current="page"':'')+(allowed(t)?'':' disabled')+' onclick="choose('+t.i+')">'+['1 Play','2 Setup','3 Brief','4 Observe','Quiz 1','Quiz 2'][i]+(done(t)?t.q&&!ok(t)?' ×':' ✓':'')+'</button>').join('')+'</div>'
}
function move(d){
 let p=pages[s.i]
 if(s.mode==='read'){const a=pages.filter(t=>!t.q);let t=a[a.indexOf(p)+d];if(!t)return go('ref');return reference(t.i)}
 if(d>0&&!s.result&&p.q&&!done(p))return
 if(s.retry?.includes(s.i)){
 let i=s.retry[s.retry.indexOf(s.i)+d]
 if(i!=null)return openPage(i)
 return d<0?directory():finish()
 }
 let t=pages[s.i+d]
 if(d<0&&!t)return directory()
 if(!t||d>0&&p.m===6&&t.m===7)return go(s.result?'results':'summary')
 if(d>0&&!s.result&&p.m===4&&t.m!==4&&safety.every(done)&&!safety.every(ok))return go('recap')
 openPage(t.i)
}
function finish(){
 if(s.result)return go('results')
 let p=missing();if(p)return openPage(p.i)
 if(window.INFO)return go('infoend')
 if(!safety.every(ok))return go('recap')
 go('identity')
}
function retrySafety(){
 const ids=safety.filter(p=>!ok(p)).map(t=>t.i)
 for(let i of ids)delete s.answers[pages[i].id]
 s.safetyOrder=ids;openPage(ids[0])
}

function retry(){
 s.retry=wrong().map(p=>p.i);s.previous=s.result;s.result=null;s.uuid=uid();s.start=Date.now()
 s.retry.forEach(i=>delete s.answers[pages[i].id]);openPage(s.retry[0])
}
function pick(j){
 const p=pages[s.i];if(!p.q||done(p)||s.result)return
 const y=window.scrollY
 s.answers[p.id]=j;render();window.scrollTo(0,y)
 if(ok(p))timer=setTimeout(()=>{if(s.mode==='page'&&s.i===p.i&&!document.querySelector('dialog[open]'))move(1)},1300)
 else document.querySelector('.feedback').scrollIntoView?.({block:'center'})
}
function demo(url){
 const id=url.match(/(?:v=|shorts[/]|youtu[.]be[/]|embed[/])([a-zA-Z0-9_-]{11})/)?.[1],drive=url.match(/drive[.]google[.]com[/]file[/]d[/]([a-zA-Z0-9_-]+)/)?.[1]
 const src=id?'https://www.youtube-nocookie.com/embed/'+id:drive?'https://drive.google.com/file/d/'+drive+'/preview':''
 return (src?'<iframe loading="lazy" referrerpolicy="strict-origin-when-cross-origin" src="'+src+'" title="Gameplay demonstration" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>':'')+'<a target="_blank" rel="noopener" href="'+esc(url)+'">Watch on '+(id?'YouTube':'Drive')+' ↗</a>'
}
function highlightTargets(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 const targets=[]
 while(walker.nextNode()){
  const t=walker.currentNode
  if(t.data.includes('XXX')&&!t.parentElement.closest('mark,script,style,textarea'))targets.push(t)
 }
 for(const t of targets){
  const fragment=document.createDocumentFragment()
  t.data.split('XXX').forEach((part,i)=>{
   if(i){
    const badge=document.createElement('mark')
    badge.tabIndex=0
    badge.title='Confirmed by Lead Facilitator'
    badge.textContent='XXX'
    badge.onclick=()=>alert(badge.title)
    fragment.append(badge)
   }
   fragment.append(part)
  })
  t.replaceWith(fragment)
 }
}
function content(p){
 let out='',list='',type=p.h.startsWith('How to Play')?'ol':'ul'
 for(let b of p.body||[]){
 if(b.b&&!list){list=type;out+='<'+list+'>'}
 if(!b.b&&list){out+='</'+list+'>';list=''}
 if(b.title){out+='<h2>'+b.title+'</h2>';continue}
 if(b.script){out+=content({h:'Participant Instruction',body:b.script});continue}
 if(b.table){out+=content({h:'Table',table:b.table});continue}
 if(b.video){out+=demo(b.video);continue}
 if(b.copy){out+='<div class="card"><pre style="white-space:pre-wrap;font-family:inherit;margin:0 0 12px">'+esc(b.copy)+'</pre><button class="primary" onclick="navigator.clipboard.writeText(this.previousElementSibling.textContent).then(()=>this.textContent=\'Copied ✓\')">Copy template</button></div>';continue}
 out+=b.img?b.img.map(i=>pic(i,['','Youth Inspired Consulting','Programme flow','Five Practices','Kolb learning cycle','Share, analyse, transfer'][i]||p.h)).join(''):b.b?'<li>'+b.s+'</li>':b.s&&b.s.includes('Facilitator Reflection')?'<div style="background:#e6f4f2;border-left:6px solid #007c7b;border-radius:12px;padding:18px;margin:18px 0;font-size:20px;line-height:1.5"><div style="font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#007c7b;font-weight:800">Pause and reflect</div></div>':'<p>'+b.s+'</p>'
 }
 if(list)out+='</'+list+'>'
 if(p.h.includes('Participant Instruction'))out='<div class="card">'+tag('Read aloud')+out+'</div>'
 if(p.table)out+='<div class="scroll" tabindex="0"><table>'+p.table.map((r,k)=>'<tr>'+r.map(t=>k?'<td>'+t+'</td>':'<th>'+t+'</th>').join('')+'</tr>').join('')+'</table></div>'
 if(p.img)out+=p.img.map(i=>pic(i,p.h)).join('')

 return out
}
function quiz(p){
 const a=s.answers[p.id],answered=done(p)
 return tag('Knowledge check')+head(p.q)+p.o.map((t,j)=>'<button class="row '+(answered?(j===p.c?'good':j===a?'bad':''):'')+'" '+(answered||s.result?'disabled':'onclick="pick('+j+')"')+'><span>'+(answered&&j===p.c?'✓':a===j?'×':'ABCD'[j])+'</span>'+t+'</button>').join('')+(answered?'<div class="feedback '+(ok(p)?'good':'bad')+'" role="status"><b>'+(ok(p)?'✓ Correct':'× Review this answer')+'</b><br>'+p.x+'</div>':'')
}
function reference(i){if(s.result){s.i=i;go('read')}}
function search(q){
 s.term=q;save()
 const hits=pages.filter(p=>!p.q&&matchText(p).includes(q.trim().toLowerCase()))
 $('hits').innerHTML=names.map((n,m)=>{
 let a=hits.filter(p=>p.m===m);if(!a.length)return ''
 return '<details '+(q?'open':'')+'><summary>'+n+' · '+a.length+'</summary>'+a.map(p=>btn((p.station&&p.station!==p.h?p.station+' · ':'')+p.h+' <i>›</i>','reference('+p.i+')')).join('')+'</details>'
 }).join('')||'<p>No matches. Try another keyword.</p>'
}
function render(){
 if(s.mode==='page'&&!allowed(pages[s.i]))s.i=Math.min(firstPending()?.i??pages.length-1,safety.every(ok)?pages.length-1:safety.at(-1).i)

 const p=pages[s.i],m=p.m,g=group(m),a=g.indexOf(p)+1,mode=s.mode
 if(mode==='home')return draw('<div class="hero"><svg viewBox="0 0 300 300" fill="none" stroke="#7eccc2" stroke-width="3"><g transform="rotate(-24 150 150)"><rect x="35" y="8" width="230" height="284" rx="15"/><circle cx="150" cy="150" r="58"/><path d="M35 150H265M87 8v45h126V8M87 292v-45h126v45"/><circle cx="150" cy="150" r="6"/></g></svg>'+tag('Youth Inspired Consulting')+head('Champions<br><strong>League</strong>')+'<p>Facilitator Walkthrough</p></div><h2>Before your first assignment</h2>Learn how to guide a group, run the stations and respond to incidents. '+(window.INFO?'Briefing version, no quizzes.':'Allow 30–45 minutes. You’ll need 100% to be cleared.')+'<p class="note">Progress saves on this device. '+(window.INFO?'':'Enter your name at the end. ')+(offline?'Offline preview · Results stay on this device.':'')+'</p>',next('Start walkthrough','finish()'))
 if(mode==='summary'){
 const left=required().filter(t=>!done(t)),count=required().length
 return draw(tag('Training progress')+head((count-left.length)+' of '+count+' pages complete')+
 (left.length?btn('Choose from '+left.length+' remaining pages',"directoryReview('Remaining')"):!safety.every(ok)?'<p>All six safety answers must be correct before submission.</p>':'<p>You can now record your result.</p>')+
 btn('Review correct answers',"directoryReview('Correct')")+btn('Review incorrect answers',"directoryReview('Incorrect')")+
 (!s.lead?btn('Optional lead facilitator module','cover(7)'):''),
 back(jump(s.i))+next(left.length?'Continue':!safety.every(ok)?'Review safety':'Finish','finish()'))
 }
 if(mode==='page'||mode==='read'){
 const read=mode==='read'
 if(!read&&!s.result){s.seen[s.i]=true;if(m===7)s.lead=true}
 const label=read?'Field reference':names[m]+' · Page '+a+' of '+g.length
 const end=!pages[s.i+1]||m===6&&pages[s.i+1].m===7
 const waiting=!read&&!s.result&&p.q&&!done(p)
 const pager=read?'':'<button class="pager" aria-label="Choose page in '+esc(names[m])+'" onclick="pageList()">Page '+a+' / '+g.length+' ▴</button>'
 const forward=waiting?'<button class="primary" disabled>Next →</button>':next(!read&&end?(s.result?'Results':'Progress'):'Next','move(1)')
 return draw(tag(label)+(p.station?'<h2>'+p.station+'</h2>':'')+(!read?steps(p):'')+(p.q?quiz(p):head(p.h)+content(p))+
 (waiting?'<p class="note">Answer this question to unlock the next page.</p>':'')+
 (read?btn('Search reference',"go('ref')"):s.result?btn('View results',"go('results')"):''),
 back('move(-1)')+pager+forward)
 }
 if(mode==='infoend')return draw(tag('Briefing version')+head('End of the walkthrough')+'<p>That is every content screen, with no quizzes. Nothing was submitted.</p>'+btn('Restart from the beginning','reset()'),back(jump(s.i))+next('Modules',"document.getElementById('menu').click()"))
 if(mode==='recap')return draw(tag('Safety check')+head(safety.filter(ok).length+' of 6 correct')+'All six answers must be correct. Review the safety steps and try again.',back(jump(s.i))+next('Retry missed safety questions','retrySafety()'))
 if(mode==='identity')return draw(tag('Last step')+head('Record your result')+'<form id="who" onsubmit="submitResult(event)"><label>Full name<input name="person" autocomplete="name" required maxlength="120" pattern=".*\\S.*" value="'+esc(s.name)+'"></label><label>Phone or email (optional)<input name="contact" maxlength="160" value="'+esc(s.contact)+'"></label><p>'+(offline?'Offline preview. This result stays on this device.':'Youth Inspired will receive your name, contact details, answers, score and time taken.')+'</p><p id="err" role="alert"></p></form>',back(jump(s.i))+next('View result',"$('who').requestSubmit()"))
 if(mode==='results'){
 let r=s.result
 return draw('<div style="text-align:center;padding:8px 0 4px"><img src="'+pics[1]+'" alt="Youth Inspired Consulting" style="width:min(280px,80%);height:auto"><div style="font-size:clamp(64px,18vw,110px);font-weight:800;line-height:1.05;color:#007c7b;margin:18px 0 4px">'+r.score+'<span style="font-size:.45em;color:#52696a"> / 100</span></div><div style="font-size:clamp(28px,7vw,40px);font-weight:800;line-height:1.2;color:#193d40">'+(r.score===100?'✓ Cleared to facilitate':'Review and try again')+'</div><p style="font-size:18px;color:#52696a;margin:12px 0 20px">'+esc(s.name)+' · '+new Date(r.date).toLocaleDateString('en-SG')+'</p></div>'+(r.score<100?btn('Redo missed questions','retry()'):'')+btn('Review all answers',"directoryReview('Questions')")+btn('Restart full training','reset()')+names.map((n,k)=>{
 const a=wrong().filter(t=>t.m===k)
 return a.length?'<h2>'+n+'</h2>'+a.map(t=>'<div class="card">'+tag(t.station||t.h)+'<p><b>'+t.q+'</b></p>Your answer · '+t.o[s.answers[t.id]]+'<br>Correct · '+t.o[t.c]+'<p>'+t.x+'</p>'+btn('Review section','reference('+pages.slice(0,t.i).findLast(x=>!x.q).i+')')+'</div>').join(''):''
 }).join(''),btn('Open the briefing document reference guide','window.open(\'/info\',\'_blank\')')+next('Open field reference',"go('ref')"))
 }
 if(mode==='ref'){draw(tag('Programme day')+head('Field reference')+'<input aria-label="Search" placeholder="Search stations, rules or topics" oninput="search(this.value)" value="'+esc(s.term)+'"><div id="hits"></div>',back("go('results')"));search(s.term||'')}
}
function cover(m){openPage(group(m)[0].i)}
async function submitResult(e){
 e.preventDefault();if(busy||missing()||!safety.every(ok))return
 const f=new FormData(e.target);s.name=f.get('person').trim();s.contact=f.get('contact').trim();if(!s.name)return
 busy=true;$('err').textContent='Saving…';save()
 try{
 const data={name:s.name,contact:s.contact,answers:s.answers,lead:!!s.lead,seconds:Math.round((Date.now()-s.start)/1000),uuid:s.uuid}
 let r={score:Math.round(100*(1-wrong().length/required().filter(t=>t.q).length)),date:new Date().toISOString()}
 if(!offline){const res=await fetch('/attempt',{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'application/json'}});if(!res.ok)throw Error();r=await res.json()}
 s.result=r;delete s.retry;delete s.previous;busy=false;go('results')
 }catch{busy=false;$('err').textContent='Could not save. Check your connection and submit again. Your answers are still here.'}
}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.repeat&&!document.querySelector('dialog[open]')&&!e.target.closest?.('input,button,a,summary,mark')){e.preventDefault();document.querySelector('#actions .primary')?.click()}})
render()
