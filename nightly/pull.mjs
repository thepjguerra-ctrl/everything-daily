// Runs on GitHub every night. Makes days/YYYY-MM-DD.json (50 files) for today and the next few days, so a bad night
// never leaves a gap, and keeps every past day. Nothing comes back: seen.txt holds every file ever used.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import * as S from './sources.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=process.env.OUT||path.join(HERE,'..'),DAYS=path.join(ROOT,'days'),SEEN=path.join(ROOT,'nightly','seen.txt'),AHEAD=+(process.env.AHEAD??3),TOTAL=50;
const read=f=>JSON.parse(fs.readFileSync(path.join(HERE,f),'utf8')),log=(...a)=>console.log(...a);
fs.mkdirSync(DAYS,{recursive:true});fs.mkdirSync(path.dirname(SEEN),{recursive:true});
const seen=new Map(fs.existsSync(SEEN)?fs.readFileSync(SEEN,'utf8').split('\n').filter(Boolean).map(l=>{const i=l.lastIndexOf('\t');return[l.slice(0,i),l.slice(i+1)]}):[]);
for(const f of fs.readdirSync(DAYS))if(/^\d{4}-\d\d-\d\d\.json$/.test(f))for(const o of JSON.parse(fs.readFileSync(path.join(DAYS,f),'utf8')).items)if(!seen.has(o.id))seen.set(o.id,f.slice(0,10));
let sharp=null;try{sharp=(await import('sharp')).default}catch(e){log('no sharp, pictures are only checked for loading')}

// A file only gets in if its picture really loads, is big enough and is not one flat color. Also gives the card its backing color.
async function picture(o){if(o.k==='web')return true;try{const c=new AbortController(),t=setTimeout(()=>c.abort(),20000),r=await fetch(o.r,{signal:c.signal,headers:{'User-Agent':'everything-daily (https://itseverythingperiod.com/daily/; hello@itseverythingperiod.com)'}}),b=Buffer.from(await r.arrayBuffer());clearTimeout(t);if(!r.ok||!/^image\//.test(r.headers.get('content-type')||'')||b.length<1500)return false;
 if(sharp){const i=sharp(b),m=await i.metadata(),st=await i.stats();if(m.width<90||m.height<40)return false;const wave=m.width/m.height>3.2;if(wave&&o.b!=='Field recording')return false;if(!wave&&Math.max(...st.channels.slice(0,3).map(x=>x.stdev))<9)return false;const d=st.dominant;o.c='#'+[d.r,d.g,d.b].map(v=>v.toString(16).padStart(2,'0')).join('')}
 return true}catch(e){return false}}
const key=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'').slice(0,16);

async function day(date,shots){const got=[],keys=new Map(),ids=new Set(),has=o=>seen.has(o.id)||ids.has(o.id);
 const take=async(list,n,label,series=1)=>{let c=0;for(const o of list){if(c>=n||got.length>=TOTAL)break;if(!o||has(o)||!o.t||!o.y||(keys.get(key(o.t))||0)>=series||(keys.get('b'+o.b)||0)>=2)continue;if(!await picture(o))continue;got.push(o);ids.add(o.id);if(o.k==='img')keys.set('b'+o.b,(keys.get('b'+o.b)||0)+1);keys.set(key(o.t),(keys.get(key(o.t))||0)+1);c++}log('  '+label+': '+c+(c<n?' of '+n:''));return c};
 const safe=async(f,label)=>{try{return S.mix(await f())}catch(e){log('  '+label+' did not answer: '+e.message);return[]}};
 // 7 old websites: new ones photographed tonight first, then the ones checked by hand that have rested longest
 const fresh=shots?await shots(seen,4):[];await take(fresh,4,'new websites');
 {const k=S.mix(read('known.json')).sort((a,b)=>(seen.get(a.id)||'').localeCompare(seen.get(b.id)||'')),used=new Set(),host=o=>o.u.split('/http://')[1].split('/')[0].replace(/^www\./,'');let c=0;for(const o of k){if(got.filter(x=>x.k==='web').length>=7)break;if(used.has(host(o))||ids.has(o.id))continue;const last=seen.get(o.id);if(last&&(Date.parse(date)-Date.parse(last))/864e5<21)continue;used.add(host(o));got.push(o);ids.add(o.id);c++}log('  checked websites: '+c)}
 // Museums and newer photographs
 await take(await safe(()=>S.met(8),'The Met'),4,'The Met');await take(await safe(()=>S.rijks(8),'Rijksmuseum'),4,'Rijksmuseum');
 await take(await safe(()=>S.nypl(read('nypl.json'),12),'NYPL'),5,'NYPL');await take(await safe(()=>S.cleveland(6),'Cleveland'),2,'Cleveland');
 await take(await safe(()=>S.nasa(6),'NASA'),2,'NASA');await take(await safe(()=>S.commons(9),'Wikimedia Commons'),3,'Wikimedia Commons');
 // The Internet Archive fills the rest: films, sounds, then magazines, books and posters
 const spare=[];for(const [kind,n,each] of [['film',8,2],['snd',7,2],['img',50,2]]){let c=0;for(const lane of S.mix(S.LANES[kind])){if(c>=n||got.length>=TOTAL)break;const l=await safe(()=>S.archive(lane),lane[1]);c+=await take(l,Math.min(each,n-c),lane[1]);spare.push(...l.slice(0,12))}}
 if(got.length<TOTAL)await take(S.mix(spare),TOTAL-got.length,'spares',2);
 return got}

const iso=d=>d.toISOString().slice(0,10),start=Date.parse(process.env.FROM||iso(new Date(Date.now()-12*36e5)));let made=0,thin=0;
let browser=null;if(process.env.CHROME)try{browser=await (await import('./shots.mjs')).open(ROOT)}catch(e){log('no screenshots tonight: '+e.message)}
for(let i=0;i<=AHEAD;i++){if(process.env.ONE&&made)break;const date=iso(new Date(start+i*864e5)),f=path.join(DAYS,date+'.json');if(fs.existsSync(f))continue;log(date);const items=await day(date,browser&&browser.shots);log('  total '+items.length);
 if(items.length<35){thin++;continue}
 fs.writeFileSync(f,JSON.stringify({day:date,items}));for(const o of items)seen.set(o.id,date);made++}
if(browser)await browser.close();
const all=fs.readdirSync(DAYS).filter(f=>/^\d{4}-\d\d-\d\d\.json$/.test(f)).map(f=>f.slice(0,10)).sort();
fs.writeFileSync(path.join(DAYS,'index.json'),JSON.stringify({days:all}));
fs.writeFileSync(SEEN,[...seen].map(([a,b])=>a+'\t'+b).join('\n')+'\n');
log('made '+made+' days, '+all.length+' in total');
// A red X on GitHub (and an email to the owner) only when tomorrow would be empty.
if(thin&&!all.includes(iso(new Date(start+864e5))))process.exit(1);
