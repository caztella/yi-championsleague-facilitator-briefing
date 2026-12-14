import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8'),write=fs.writeFileSync
const files=['role','play','reflect','safety','operations','annex',...fs.readdirSync('data').filter(f=>/^station\d+.json$/.test(f)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).map(f=>f.slice(0,-5)),'lead']
const pages=[],key={}
for(const f of files){
 const a=JSON.parse(read('data/'+f+'.json'))
 for(const [i,p] of a.entries()){
 if(!p.h)p.h=p.body[0].img?'Youth Inspired Consulting':'Station guide'
 if(!p.body?.length&&!p.q&&!p.table&&!p.img&&a[i+1]?.h===p.h)continue
 if(f.startsWith('station'))p.station=p.station||a[0].h
 if(f==='lead')p.m=7
 if(p.q){if(key[p.id]||!p.o[p.c])throw Error(p.id);key[p.id]=p}
 pages.push(p)
 }}
fs.mkdirSync('public/images',{recursive:true})
const pics=[null,13,1,10,3,4,9,7,6,12,14,8,2,22,19,16,5,15,11,21,20].map(n=>{
 if(!n)return ''
 const f='images/image'+n, jpg=fs.existsSync(f+'.jpg'), ext=jpg?'.jpg':'.png'
 fs.copyFileSync(f+ext,'public/images/image'+n+ext)
 return '/images/image'+n+ext
})
fs.mkdirSync('public',{recursive:true})
write('key.js','export default '+JSON.stringify(key))
write('public/index.html',read('view.html').replace('STYLE',()=>read('style.css')).replace('SCRIPT',()=>'const pages='+JSON.stringify(pages).replaceAll('<','\\u003c')+',pics='+JSON.stringify(pics)+';\n'+read('app.js')))
console.log(pages.length,Object.keys(key).length)
