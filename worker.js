import key from './key.js'
import admin from './admin.html'
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'}
const json=x=>Response.json(x,{headers}),fail=(status=400)=>new Response('Request rejected',{status,headers})
async function authorized(req,env){
 const tok=req.headers.get('Authorization')||''
 if(!tok.startsWith('Basic ')||!env.ADMIN_HASH)return false
 try{
 const raw=new TextDecoder().decode(Uint8Array.from(atob(tok.slice(6)),c=>c.charCodeAt(0)))
 if(!raw.startsWith('yi:'))return false
 const [salt,hash]=env.ADMIN_HASH.trim().split('.')
 const enc=new TextEncoder(),k=await crypto.subtle.importKey('raw',enc.encode(raw.slice(3)),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},k,256)
 const actual=btoa(String.fromCharCode(...new Uint8Array(bits)))
 return actual===hash
 }catch{return false}
}
export default {async fetch(req,env){
 const u=new URL(req.url)
 if(u.pathname.startsWith('/admin')){
 if(!await authorized(req,env))return new Response('Sign in',{status:401,headers:{...headers,'WWW-Authenticate':'Basic realm="Youth Inspired", charset="UTF-8"'}})
 if(u.pathname==='/admin/data'){
 const cursor=Number(u.searchParams.get('before'))||Number.MAX_SAFE_INTEGER
 return json((await env.DB.prepare('SELECT id,name,contact,date,seconds,score,number,modules,wrong FROM attempts WHERE id < ? ORDER BY id DESC LIMIT 100').bind(cursor).all()).results)}
 return new Response(admin,{headers:{...headers,'Content-Type':'text/html;charset=utf-8'}})
 }
 if(u.pathname==='/briefing'){const r=await env.ASSETS.fetch(new Request(u.origin+'/',req));const html=(await r.text()).replace('<script>','<script>window.INFO=1</script><script>');return new Response(html,{headers:{...headers,'Content-Type':'text/html;charset=utf-8'}})}
 if(u.pathname==='/info'){const doc='https://docs.google.com/document/d/1BOI9_-RXTBgWtTbysql4kj185GNkhuyNXU9-HozH9hE';const tabs=[['How to Read This Document','t.4pdm187vvhtw'],['Facilitator Briefing','t.0'],['Annex: The Stations','t.e2vjt975tv96'],['Safety and Incident Response','t.ykz77vcq6bln']];const html='<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Champions League Facilitator Briefing</title><style>body{font-family:Arial,sans-serif;margin:0;color:#193d40}header{padding:20px}h1{color:#007c7b;margin:0 0 8px}nav{display:flex;flex-wrap:wrap;gap:8px;padding:0 20px 16px}nav button{border:2px solid #007c7b;background:#fff;color:#007c7b;border-radius:999px;padding:10px 16px;font-weight:700;cursor:pointer}nav button.on{background:#007c7b;color:#fff}iframe{width:100%;height:calc(100vh - 170px);border:0;border-top:1px solid #d7e6e5}a{color:#007c7b;font-weight:700}</style></head><body><header><h1>Champions League Facilitator Briefing</h1><p>Read the full briefing document below, or <a href="'+doc+'/edit" target=_blank rel=noopener>open it in Google Docs</a>.</p></header><nav>'+tabs.map((t,i)=>'<button class="'+(i===0?'on':'')+'" onclick="show('+i+',this)">'+t[0]+'</button>').join('')+'</nav><iframe id=doc title="Champions League briefing document" src="'+doc+'/preview?tab='+tabs[0][1]+'"></iframe><script>const tabs='+JSON.stringify(tabs)+',doc="'+doc+'";function show(i,btn){document.querySelectorAll("nav button").forEach(b=>b.classList.remove("on"));btn.classList.add("on");document.getElementById("doc").src=doc+"/preview?tab="+tabs[i][1]}</script></body></html>';return new Response(html,{headers:{...headers,'Content-Type':'text/html;charset=utf-8'}})}
 if(u.pathname!=='/attempt')return env.ASSETS.fetch(req)
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json')||(req.headers.has('origin')&&req.headers.get('origin')!==u.origin))return fail()
 let data
 try{const text=await req.text();if(text.length>8192)return fail();data=JSON.parse(text)}catch{return fail()}
 const {name,contact,uuid,seconds,lead,answers}=data||{}
 if(typeof name!=='string'||!name.trim()||name.length>120||typeof contact!=='string'||contact.length>160||typeof uuid!=='string'||!/^[a-f0-9-]{36}$/.test(uuid)||!Number.isSafeInteger(seconds)||seconds<0||!answers||typeof lead!=='boolean')return fail()
 const modules={},wrong=[]
 let count=0
 for(const p of Object.values(key)){
 if(!lead&&p.m===7)continue
 const a=answers[p.id]
 if(!Number.isInteger(a)||!p.o[a]||(p.m===4&&a!==p.c))return fail()
 count++;const t=modules[p.m]??={correct:0,total:0};t.total++
 if(a===p.c)t.correct++
 else wrong.push({module:p.m,section:p.station||p.h,q:p.q,chosen:p.o[a],correct:p.o[p.c],why:p.x})
 }
 const score=Math.round(100*(count-wrong.length)/count),date=new Date().toISOString(),person=name.trim().replace(/\s+/g,' ').toLowerCase()
 await env.DB.prepare('INSERT OR IGNORE INTO attempts(uuid,person,name,contact,date,seconds,score,cleared,number,modules,wrong) SELECT ?,?,?,?,?,?,?,?,COUNT(*)+1,?,? FROM attempts WHERE person=?').bind(uuid,person,name.trim(),contact,date,seconds,score,+(score===100),JSON.stringify(modules),JSON.stringify(wrong),person).run()
 const r=await env.DB.prepare('SELECT date,score,number FROM attempts WHERE uuid=?').bind(uuid).first()
 return json(r)
}}
