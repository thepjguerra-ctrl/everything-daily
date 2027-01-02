// Opens old websites in the Wayback Machine, one at a time, and keeps a picture only when the page really survived.
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
import puppeteer from 'puppeteer-core';import sharp from 'sharp';import {json,mix,clean} from './sources.mjs';
const SITES=JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)),'sites.json'),'utf8')),WB=process.env.WAYBACK||'https://web.archive.org';
const BAD=/domain (is |may be )?for sale|buy this domain|parked|this page (is not|isn.t) available|has not archived|hasn.t archived|not in archive|got an http|redirecting to|page cannot be (found|displayed)|404 not found|403 forbidden|index of \/|requires? (the )?(flash|javascript)|(install|download|get).{0,24}flash player|please enable javascript|internal server error|under construction|coming soon/i;
export async function look(page,url){await page.goto(url,{waitUntil:'load',timeout:60000}).catch(e=>{if(!/timeout/i.test(e.message))throw e});await new Promise(r=>setTimeout(r,5000));
 const i=await page.evaluate(()=>{const v=innerWidth*innerHeight,seen=e=>{const r=e.getBoundingClientRect();return r.width>12&&r.height>12&&r.top<innerHeight&&r.left<innerWidth&&r.bottom>0?r.width*r.height:0},im=[...document.images].filter(seen),ok=im.filter(e=>e.complete&&e.naturalWidth>1);let bg=0;for(const e of document.querySelectorAll('body,body *')){if(bg>8)break;if(/url\(/.test(getComputedStyle(e).backgroundImage)&&seen(e))bg++}
  return{text:(document.body?.innerText||'').slice(0,4000),title:document.title,imgs:im.length,ok:ok.length,bg,flash:Math.max(0,...[...document.querySelectorAll('object,embed')].map(seen))/v,url:location.href,pw:!!document.querySelector('meta[http-equiv=refresh i]')}});
 const buf=await page.screenshot({type:'png'}),st=await sharp(buf).stats(),{data,info}=await sharp(buf).resize(64,48,{fit:'fill'}).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const cs=new Map();for(let k=0;k<data.length;k+=info.channels){const c=(data[k]>>4)+','+(data[k+1]>>4)+','+(data[k+2]>>4);cs.set(c,(cs.get(c)||0)+1)}const flat=Math.max(...cs.values())/(64*48),sd=Math.max(...st.channels.slice(0,3).map(c=>c.stdev));
 const why=BAD.test(i.text.slice(0,1500))?'message page':i.flash>.3?'Flash':i.imgs&&i.ok/i.imgs<.65?'missing pictures':i.ok+i.bg<2?'no pictures':i.text.trim().length<25&&i.ok<4?'empty':flat>.94||sd<12||cs.size<14?'blank':!clean(i.title)?'title':'';
 return{why,buf,url:i.url,c:'#'+[st.dominant.r,st.dominant.g,st.dominant.b].map(v=>v.toString(16).padStart(2,'0')).join('')}}
export async function open(root){const b=await puppeteer.launch({executablePath:process.env.CHROME,headless:true,args:['--no-sandbox','--hide-scrollbars','--window-size=1024,768']});const dir=path.join(root,'img');fs.mkdirSync(dir,{recursive:true});
 const shots=async(seen,want)=>{const out=[];for(const [h,t,a,z] of mix(SITES).slice(0,want*4)){if(out.length>=want)break;const y=a+Math.floor(Math.random()*(z-a+1));let ts;
   try{const r=await json(WB+'/cdx/search/cdx?url='+h+'&output=json&fl=timestamp&filter=statuscode:200&filter=mimetype:text/html&limit=12&from='+y+'&to='+y);ts=mix(r.slice(1))[0]?.[0]}catch(e){}
   if(!ts){console.log('    '+h+' '+y+': nothing saved');continue}const id='w-'+h+ts;if(seen.has(id))continue;
   const page=await b.newPage();try{await page.setViewport({width:1024,height:768});page.on('dialog',d=>d.dismiss().catch(()=>{}));const r=await look(page,WB+'/web/'+ts+'if_/http://'+h+'/');
    const got=(r.url.match(/\/web\/(\d{14})/)||[])[1]||ts,why=r.why||(Math.abs(+got.slice(0,4)-y)>1?'jumped to another year':!r.url.includes(h.replace(/^www\./,'').split('.')[0])?'sent somewhere else':'');console.log('    '+h+' '+ts.slice(0,8)+': '+(why||'kept'));if(why)continue;
    const jpg=await sharp(r.buf).resize(680).jpeg({quality:72,mozjpeg:true}).toBuffer(),name=crypto.createHash('sha1').update(jpg).digest('hex').slice(0,10)+'.jpg';fs.writeFileSync(path.join(dir,name),jpg);
    out.push({id,t,y:+got.slice(0,4),k:'web',u:'https://web.archive.org/web/'+got+'/http://'+h+'/',b:'Homepage',f:'What would you keep if you rebuilt it today?',s:'img/'+name,c:r.c})}catch(e){console.log('    '+h+': '+e.message.slice(0,80))}finally{await page.close().catch(()=>{})}}
  return out};
 return{shots,close:()=>b.close()}}
