// Where the 50 come from. Plain JavaScript, no packages, so it can be tested in any browser.
// Every function gives back a list of files: {id,t,y,k,u,b,f,r,l,q}
// t title, y year, d label when the year is unknown, k kind, u page, b what it is, f one thing to look for,
// r small picture, l large picture, q who to credit.

const NO=/\b(nudes?|naked|nudity|porn\w*|xxx|sex\w*|chicks|babes|erotic\w*|playboy|penthouse|hustler|hentai|adults? only|fetish|girly|girlie|swimsuit|lingerie|escapade|topless|pin-?ups?|bdsm|gore|nazis?|hitler|odalisque|bathers?|venus|leda|rape|negro\w*|coons?|dark(ey|ie|y)s?|pickanin\w*|slaves?|indienne|savages?|squaw|mammy|minstrels?|lynch\w*|execut\w*|corpse|dead|death|suicide|murder\w*|massacre|torture|opium|gyps\w*|japs?|chinaman|hottentot|midgets?|freaks?|terroris\w*|isis|jihad|kkk|klan)\b/i;
export const clean=(...a)=>!NO.test(a.flat(9).join(' ').replace(/_/g,' '));
const txt=s=>String(s??'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&#0?39;|&quot;/g,'’').replace(/&\w+;/g,' ').replace(/\s+/g,' ').trim();
const cut=(s,n=110)=>{s=txt(s);return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s};
const https=u=>String(u||'').replace(/^http:/,'https:');
const yr=s=>{const m=String(s??'').match(/\b(1[5-9]\d\d|20[0-2]\d)\b/);return m?+m[1]:0};
const year=new Date().getFullYear();

export async function json(u,o={}){for(let n=0;;n++){const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);try{const r=await fetch(u,{...o,signal:c.signal});if(r.ok)return await r.json();if(r.status<500&&r.status!==429)throw Error('answer '+r.status)}catch(e){if(n>1)throw e}finally{clearTimeout(t)}if(n>1)throw Error('no answer');await new Promise(r=>setTimeout(r,1500*(n+1)))}}
export const mix=(a,rnd=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---- Internet Archive ----
   search, how many on a day it is used, what it is, one thing to look for, options */
const IA='https://archive.org/',K={movies:'film',audio:'snd',etree:'snd',image:'img',texts:'img'};
export const LANES={
film:[
['title:(skateboard OR skateboarding) AND mediatype:movies AND NOT title:(pbs) AND year:[1960 TO 2005]','Skate film','Watch where the camera sits.'],
['collection:classic_tv_commercials AND mediatype:movies AND year:[1948 TO 2002]','TV commercial','What happens in the first three seconds?'],
['mediatype:movies AND title:(commercial) AND year:[1955 TO 2002] AND title:(levi OR nike OR sony OR apple OR polaroid OR coca OR swatch OR perfume OR jeans OR nintendo OR kodak OR camera OR adidas OR reebok OR pepsi OR volkswagen)','TV commercial','What happens in the first three seconds?'],
['collection:prelinger AND mediatype:movies AND year:[1935 TO 1980] AND subject:(advertising OR design OR fashion OR "new york" OR automobiles OR style OR architecture OR television OR music)','Promotional film','Selling something without saying buy.'],
['mediatype:movies AND year:[1895 TO 1929] AND collection:(silent_films OR moviesandfilms)','Silent film','The whole story, no words.'],
['mediatype:movies AND year:[1928 TO 1949] AND title:("betty boop" OR felix OR bosko OR popeye OR "out of the inkwell")','Cartoon','Loops, bounces and squash.'],
['collection:home_movies AND mediatype:movies AND year:[1925 TO 1985]','Home movie','Nobody directed this. That is why it works.'],
['mediatype:movies AND title:("world\'s fair" OR expo) AND year:[1893 TO 1985]','World’s fair','How do you build a world people walk into?']],
snd:[
['collection:georgeblood AND year:[1920 TO 1957]','78 rpm record','Would this change the mood of a cut you’re stuck on?'],
['collection:georgeblood AND year:[1920 TO 1957] AND subject:(jazz OR blues OR latin OR swing)','78 rpm record','Would this change the mood of a cut you’re stuck on?'],
['mediatype:audio AND identifier:lp_* AND title:(electronic OR moog OR space OR stereo OR percussion OR jazz OR bossa OR soundtrack)','LP','The sleeve is half of it.'],
['title:("sound effects") AND identifier:lp_* AND year:[1950 TO 1989]','Sound effects record','One sound for a cut or a logo.'],
['identifier:aporee* AND year:[1995 TO 2024]','Field recording','Close your eyes. What’s the shot?'],
['collection:netlabels AND mediatype:(audio OR etree) AND year:[2002 TO 2020]','Net label release','Given away on purpose. Who was it for?'],
['collection:oldtimeradio AND year:[1930 TO 1962]','Radio show','Picture the room from the sound alone.']],
img:[
['title:(skateboarder magazine OR thrasher) AND mediatype:texts AND year:[1964 TO 1999]','Skate magazine','Look at how the cover line and the photo share the frame.'],
['mediatype:texts AND title:(lettering OR "type specimen" OR "sign painting" OR typography) AND NOT title:(fossil OR species OR genus OR bird OR insect OR plant) AND year:[1880 TO 1965]','Lettering and type','Steal one letter, not the alphabet.'],
['mediatype:texts AND title:("graphic design" OR "book of ornament" OR "color chart" OR "wood type" OR "printing types" OR "logotype" OR "trademarks" OR "poster design" OR "commercial art") AND NOT title:(gazette OR patent) AND year:[1890 TO 1985]','Design book','Turn it into one page of yours.'],
['title:("travel poster") AND year:[1920 TO 1985]','Travel poster','One place, one shape, three colors.'],
['title:("vintage matchbox label") AND mediatype:image','Matchbox label','Would your idea still read at two inches?',{undated:1935}],
['collection:computermagazines AND mediatype:texts AND year:[1975 TO 2003]','Computer magazine','How they pictured the future before it had a look.'],
['mediatype:texts AND title:(vogue OR "harper\'s bazaar" OR delineator OR "vanity fair") AND year:[1890 TO 1970]','Fashion magazine','Check the pose and the white space.'],
['mediatype:texts AND collection:zines AND title:(punk OR skate OR graffiti OR photo OR art OR music OR collage) AND year:[1977 TO 2020]','Zine','Made with a copier and no permission.'],
['collection:cdromsoftware AND year:[1992 TO 2002] AND title:(interactive OR art OR design OR music OR museum OR magazine)','CD-ROM','Interfaces from before anyone agreed on the rules.'],
['collection:magazine_rack AND title:(design OR photography OR architecture OR music OR surf OR car) AND year:[1900 TO 2010]','Magazine','Cover it with your hand. What is left?'],
['mediatype:texts AND title:(catalog OR catalogue) AND title:(furniture OR lamp OR lighting OR toys OR bicycle OR camera OR shoes OR jewelry OR neon) AND year:[1880 TO 1985]','Trade catalog','Make something plain look like a prize.'],
['collection:nasa AND mediatype:image AND year:[1959 TO 1989] AND title:(astronaut OR concept OR launch OR earth OR moon OR shuttle)','NASA','Scale. What makes something feel huge?'],
['collection:brooklynmuseum AND mediatype:image','Brooklyn Museum','Whose hand made this?',{undated:1900}]]};
const iaItem=(d,b,f,o={})=>({id:d.identifier,t:cut(String([].concat(d.title)[0]).replace(/\s*-\s*Vintage Matchbox Label/i,'').replace(/_/g,' ')),y:yr([].concat(d.year||d.date||'')[0])||o.undated,...(yr([].concat(d.year||d.date||'')[0])?{}:{d:'Undated'}),k:K[d.mediatype],u:IA+'details/'+encodeURIComponent(d.identifier),b,f,r:IA+'services/img/'+encodeURIComponent(d.identifier),q:'Internet Archive'});
const FL=['identifier','title','year','date','mediatype','creator','subject'].map(f=>'&fl[]='+f).join('');
async function iaFind(q,rows,page){return (await json(IA+'advancedsearch.php?q='+encodeURIComponent(q)+FL+'&rows='+rows+'&page='+page+'&output=json')).response}
export async function archive([q,b,f,o={}],rnd=Math.random){const n=(await iaFind(q,0,1)).numFound,pages=Math.max(1,Math.min(Math.ceil(n/50),190)),r=await iaFind(q,50,1+Math.floor(rnd()*pages));
 return r.docs.filter(d=>K[d.mediatype]&&d.title&&clean(d.title,d.subject,d.identifier)).map(d=>iaItem(d,b,f,o)).filter(x=>x.y&&x.y<=year)}

/* ---- The Met, open access ---- */
const METQ=[['poster',9,'Poster','What did they leave out?'],['trade card',9,'Trade card','A whole ad at the size of a playing card.'],['photograph street',19,'Photograph','Where is the light coming from?'],['photograph portrait',19,'Photograph','What is the face doing?'],['textile',null,'Textile','A pattern is a grid with manners.'],['lamp',null,'Object','What is it made of, and can you tell?'],['ornament design',9,'Ornament','Use one corner of it.'],['armor',4,'Armor','Protection as fashion.'],['chair',1,'Furniture','Draw it in five lines.'],['mask',5,'Mask','Three shapes make a face.'],['ukiyo-e print',6,'Woodblock print','Flat color, deep space.'],['jewelry',null,'Jewelry','How does it hold together?'],['book cover',9,'Book cover','A cover with no title. Still works?'],['instrument',18,'Instrument','What does it sound like just from the shape?']];
export async function met(want=8,rnd=Math.random){const M='https://collectionapi.metmuseum.org/public/collection/v1',out=[];
 for(const [q,dep,b,f] of mix(METQ,rnd).slice(0,4)){const S=o=>M+'.1/search?hasImages=true&q='+encodeURIComponent(q)+(dep?'&departmentIds='+dep:'')+'&offset='+o+'&limit=12',first=await json(S(0)),max=Math.min(first.total||0,9900),ids=max>24?(await json(S(Math.floor(rnd()*(max-12))))).objectIDs||[]:first.objectIDs||[];let n=0;
  for(const id of ids){if(n>=Math.ceil(want/4)+1)break;let o;try{o=await json(M+'/objects/'+id)}catch(e){continue}
   if(!o.isPublicDomain||!o.primaryImageSmall||!clean(o.title,o.objectName,(o.tags||[]).map(t=>t.term)))continue;const y=o.objectEndDate||yr(o.objectDate);if(!y)continue;
   out.push({id:'met-'+id,t:cut(o.title),y:y<1500?1500:Math.min(y,year),...(y<1800?{d:cut(o.objectDate,24)||String(y)}:{}),k:'img',u:https(o.objectURL),b:cut(String(o.objectName||b).split(/[,;(]/)[0],28)+', The Met',f,r:https(o.primaryImageSmall),l:https(o.primaryImageSmall),q:[o.artistDisplayName,'The Met, public domain'].filter(Boolean).join('. ')});n++}}
 return out}

/* ---- The Rijksmuseum ---- */
const RQ=[['poster','Poster','What did they leave out?'],['photograph','Photograph','Where is the light coming from?'],['advertisement','Advertisement','Where does your eye go first?'],['wallpaper','Wallpaper','A pattern is a grid with manners.'],['textile sample','Textile sample','Steal two of the colors.'],['ornament print','Ornament','Use one corner of it.'],['costume print','Costume print','Steal the outline, not the outfit.'],['calendar','Calendar','Dates as decoration.'],['postcard','Postcard','Would you send this one?'],['packaging','Packaging','Would you keep the box?']];
const LD={headers:{Accept:'application/ld+json'}},en=a=>[].concat(a||[]);
export async function rijks(want=8,rnd=Math.random){const S='https://data.rijksmuseum.nl/search/collection?imageAvailable=true&type=',out=[];
 for(const [q,b,f] of mix(RQ,rnd).slice(0,4)){try{let p=await json(S+encodeURIComponent(q));const total=p.partOf?.totalItems||0;if(!total)continue;
  // no page numbers here, so start from a random year instead
  const ys=mix([...Array(26)].map((_,i)=>1890+i*3),rnd);for(const y of ys.slice(0,3)){const z=await json(S+encodeURIComponent(q)+'&creationDate='+y).catch(()=>0);if(z?.orderedItems?.length>3){p=z;break}}
  let n=0,dutch=0;for(const {id} of mix(p.orderedItems||[],rnd).slice(0,12)){if(n>=Math.ceil(want/4))break;const o=await json(https(id).replace('id.rijksmuseum','data.rijksmuseum'),LD).catch(()=>0);if(!o)continue;
   const names=en(o.identified_by).filter(x=>x.type==='Name').map(x=>({t:[].concat(x.content||'')[0],en:en(x.language).some(l=>/300388277/.test(l.id))})),name=(names.find(x=>x.en)||names[0]||{}).t,span=en(o.produced_by?.timespan)[0]||{},y=yr(span.end_of_the_end||span.begin_of_the_begin||en(span.identified_by).map(x=>[].concat(x.content||'').join(' ')).join(' '));
   if(!name||!y||!clean(name))continue;if(!names.some(x=>x.en)&&dutch++<6)continue; // English titles first
   const g=async r=>r&&json(https(r).replace('id.rijksmuseum','data.rijksmuseum'),LD).catch(()=>0),vi=await g(en(o.shows)[0]?.id),dg=vi&&await g(en(vi.digitally_shown_by)[0]?.id),img=https(en(dg?.access_point)[0]?.id||'');
   if(!/\/full\/max\/0\//.test(img)||!/Public Domain|publicdomain/i.test(JSON.stringify(vi.subject_to||'')))continue;const num=String(id).split('/').pop(),at=w=>img.replace('/full/max/','/full/'+w+',/');
   out.push({id:'rijks-'+num,t:cut(name),y,...(y<1800?{d:String(y)}:{}),k:'img',u:'https://id.rijksmuseum.nl/'+num,b:b+', Rijksmuseum',f,r:at(480),l:at(1100),q:'Rijksmuseum, public domain'});n++}}catch(e){}}
 return out}

/* ---- The New York Public Library: a list of its public domain pictures is kept in nypl.json ---- */
export function nypl(data,want=10,rnd=Math.random){const by=mix(data.labels.map((_,i)=>i),rnd).slice(0,want),out=[];for(const l of by){const a=data.rows.filter(r=>r[4]===l),r=a[Math.floor(rnd()*a.length)];if(!r||!clean(r[2]))continue;const [b,f]=data.labels[l],p=t=>'https://images.nypl.org/index.php?id='+r[1]+'&t='+t;out.push({id:'nypl-'+r[1],t:cut(r[2]),y:r[3],k:'img',u:'https://digitalcollections.nypl.org/items/'+r[0],b:b+', NYPL',f,r:p('r'),l:p('w'),q:'The New York Public Library, public domain'})}return out}

/* ---- Cleveland Museum of Art, CC0 ---- */
const CQ=[['Photograph','Photograph','Where is the light coming from?'],['Print','Print','Count the colors.'],['Textile','Textile','A pattern is a grid with manners.'],['Glass','Glass','Color you can see through.'],['Furniture and woodwork','Furniture','Draw it in five lines.'],['Jewelry','Jewelry','How does it hold together?'],['Lacquer','Lacquer','How many layers?'],['Ceramic','Ceramic','Where did the hand stop?'],['Poster','Poster','What did they leave out?']];
export async function cleveland(want=5,rnd=Math.random){const C='https://openaccess-api.clevelandart.org/api/artworks/?cc0=1&has_image=1&type=',out=[];
 for(const [q,b,f] of mix(CQ,rnd).slice(0,2)){const u=C+encodeURIComponent(q),n=(await json(u+'&limit=1&fields=id')).info?.total||0;if(!n)continue;const d=(await json(u+'&limit=12&skip='+Math.floor(rnd()*Math.max(1,n-12))+'&fields=id,title,creation_date,creation_date_latest,creators,images,url')).data;
  out.push(...d.filter(o=>o.images?.web?.url&&o.creation_date_latest&&clean(o.title)).slice(0,Math.ceil(want/2)).map(o=>({id:'cma-'+o.id,t:cut(o.title),y:Math.max(1500,o.creation_date_latest),...(o.creation_date_latest<1800?{d:cut(o.creation_date,24)}:{}),k:'img',u:https(o.url),b:b+', Cleveland Museum of Art',f,r:https(o.images.web.url),l:https(o.images.web.url),q:[txt(o.creators?.[0]?.description),'Cleveland Museum of Art, CC0'].filter(Boolean).join('. ')})))}
 return out}

/* ---- Newer things: NASA today, and photographs people gave to Wikimedia Commons ---- */
export async function nasa(want=4,rnd=Math.random){const q=mix(['launch','astronaut','rocket assembly','spacesuit','earth from station','mars','telescope','x-plane','moon','clean room'],rnd)[0],S='https://images-api.nasa.gov/search?media_type=image&year_start=2007&year_end='+year+'&page_size=40&q='+encodeURIComponent(q),n=(await json(S)).collection.metadata.total_hits,p=1+Math.floor(rnd()*Math.min(90,Math.max(1,Math.floor(n/40)))),its=(await json(S+'&page='+p)).collection.items,out=[];
 for(const i of mix(its,rnd)){if(out.length>=want)break;const d=i.data[0],L=s=>i.links?.find(l=>new RegExp('~'+s+'\\.jpg$').test(l.href))?.href,r=L('small')||L('thumb'),l=L('medium')||L('large')||r;if(!r||!d.date_created||!clean(d.title,d.keywords||'')||/_|\d{4}-\d|^[A-Z0-9 -]+$|DSC|IMG|^[A-Z]+-?\d/.test(d.title)||d.title.length<8)continue;out.push({id:'nasa-'+d.nasa_id.replace(/\s+/g,'_').slice(0,80),t:cut(d.title),y:yr(d.date_created),k:'img',u:'https://images.nasa.gov/details/'+encodeURIComponent(d.nasa_id),b:'Photograph, NASA',f:'Scale. What makes something feel huge?',r:https(encodeURI(decodeURI(r))),l:https(encodeURI(decodeURI(l))),q:[d.photographer||d.secondary_creator,'NASA'].filter(Boolean).join(', ')})}
 return out}
const WQ=['street','architecture','interior','staircase','subway','metro station','bridge','skyline','neon','market','train','portrait','desert','snow','factory','dance','surfing','skateboarding','car','night'];
export async function commons(want=6,rnd=Math.random){const out=[];for(const w of mix(WQ,rnd).slice(0,3)){const S='https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=960&iiextmetadatafilter=DateTimeOriginal|Artist|LicenseShortName|ObjectName|Categories&gsrsearch='+encodeURIComponent('incategory:"Featured pictures on Wikimedia Commons" '+w)+'&gsroffset=',r=(await json(S+Math.floor(rnd()*80))).query||(await json(S+0)).query;if(!r)continue;let n=0;
  for(const p of mix(Object.values(r.pages),rnd)){if(n>=Math.ceil(want/3))break;const i=p.imageinfo?.[0],m=i?.extmetadata;if(!m)continue;const lic=m.LicenseShortName?.value||'',y=yr(txt(m.DateTimeOriginal?.value)),t=txt(m.ObjectName?.value||p.title.replace(/^File:|\.\w+$/g,'')).replace(/\.(jpe?g|png|tiff?)$/i,'');if(!/^(CC0|Public domain|CC BY( |-SA |$))/i.test(lic)||y<2007||!i.thumburl||!/\/960px-/.test(i.thumburl)||!clean(t,m.Categories?.value)||/\b(birds?|insects?|lepidoptera|flowers?|fungi|animals of|plants)\b/i.test(m.Categories?.value))continue;
   out.push({id:'wc-'+p.pageid,t:cut(t),y,k:'img',u:https(i.descriptionurl),b:'Photograph, Wikimedia Commons',f:'Where would you crop it?',r:https(i.thumburl).replace(/\?.*/,'').replace('/960px-','/500px-'),l:https(i.thumburl).replace(/\?.*/,''),q:cut(txt(m.Artist?.value),60)+', '+lic});n++}}
 return out}
