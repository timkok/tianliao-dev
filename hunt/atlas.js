'use strict';
// World coordinates are normalized Web Mercator. Map features stay in memory only.
const world=([lat,lon])=>[(lon+180)/360,(1-Math.asinh(Math.tan(clamp(lat,-85.05,85.05)*rad))/Math.PI)/2];
const geo=([x,y])=>[Math.atan(Math.sinh(Math.PI*(1-2*y)))/rad,x*360-180];
const V={w:0,h:0,c:world(places[0].p),z:16},size=()=>256*2**V.z;
function mapXY(p){let [x,y]=world(p);return [(x-V.c[0])*size()+V.w/2,(y-V.c[1])*size()+V.h/2]}
function coords(x,y){return geo([V.c[0]+(x-V.w/2)/size(),V.c[1]+(y-V.h/2)/size()])}
function anchor(p,x,y){let [u,v]=world(p);V.c=[clamp(u-(x-V.w/2)/size(),0,1),clamp(v-(y-V.h/2)/size(),0,1)]}
function focusBounds(areas=zones){
 if(!V.w||!V.h||!areas.length)return;
 let [a,b]=bbox(areas.flatMap(z=>z.poly)),[x1,y1]=world(a),[x2,y2]=world(b);
 V.z=clamp(Math.log2(Math.min(Math.max(90,V.w-(V.w<510?86:158))/(256*Math.max(1e-8,x2-x1)),Math.max(88,V.h-(V.h<500?168:235))/(256*Math.max(1e-8,y1-y2)))),2,19.5);
 V.c=[(x1+x2)/2,(y1+y2)/2];redraw()
}
function resizeMap(fit=false){
 let rect=$('surface').getBoundingClientRect();if(!rect.width||!rect.height)return;
 V.w=rect.width;V.h=rect.height;let a=$('terrain'),r=Math.min(devicePixelRatio||1,2);
 a.width=Math.round(V.w*r);a.height=Math.round(V.h*r);a.getContext('2d').setTransform(r,0,0,r,0,0);
 if(fit)focusBounds();else redraw()
}
function zoom(by,x=V.w/2,y=V.h/2){const p=coords(x,y);V.z=clamp(V.z+by,2,20);anchor(p,x,y);redraw()}
// Read the geometry and scalar attributes needed from the public OpenMapTiles schema.
function readTile(bytes){
 let pos=0,decoder=new TextDecoder(),layers=Object.create(null);
 function num(){let v=0,k=0,b;do{if(pos>=bytes.length||k>63)throw Error('bad tile');b=bytes[pos++];v+=(b&127)*2**k;k+=7}while(b&128);return v}
 function chunk(){let n=num(),from=pos;pos+=n;if(pos>bytes.length)throw Error('truncated');return [from,pos]}
 function string(pair){return decoder.decode(bytes.subarray(...pair))}
 function fields(range,cb){
 let old=pos;pos=range[0];
 while(pos<range[1]){const id=num(),wire=id&7,tag=id>>3;let v;
 if(!wire)v=num();else if(wire===2)v=chunk();else if(wire===1)pos+=8;else if(wire===5)pos+=4;else throw Error('wire');cb(tag,v,wire)}
 pos=old
 }
 function packed(pair){let before=pos;pos=pair[0];let a=[];while(pos<pair[1])a.push(num());pos=before;return a}
 const delta=x=>(x>>>1)^-(x&1);
 function unpack(range){const a=packed(range);let i=0,x=0,y=0,paths=[],line;
 while(i<a.length){let cmd=a[i++],len=cmd>>>3,op=cmd&7;if(op===7)continue;if(op!==1&&op!==2)break;
 while(len--&&i+1<a.length){if(op===1){line=[];paths.push(line)}x+=delta(a[i++]);y+=delta(a[i++]);if(line)line.push([x,y])}}
 return paths}
 fields([0,bytes.length],(tag,pair)=>{
 if(tag!==3)return;let name='',extent=4096,keys=[],vals=[],features=[];
 fields(pair,(id,v)=>{if(id===1)name=string(v);if(id===5)extent=v;if(id===2)features.push(v);if(id===3)keys.push(v);if(id===4)vals.push(v)});
 if(!['water','waterway','landcover','landuse','building','park','transportation','transportation_name','water_name','place','poi','poi_detail'].includes(name))return;
 let values=vals.map(range=>{let a;fields(range,(k,v)=>{a=k===1?string(v):v});return a});
 const items=[];for(const f of features){let attrs=Object.create(null),g,type;
 fields(f,(k,v)=>{if(k===2){let a=packed(v);for(let i=0;i<a.length;i+=2)attrs[keys[a[i]]]=values[a[i+1]]}else if(k===4)g=v;else if(k===3)type=v});
 if(!g||!type)continue;
 items.push({c:attrs.class||'',sub:attrs.subclass||'',n:attrs.name||attrs.name_en||'',zh:attrs['name:zh']||'',type,paths:unpack(g),extent})
 }layers[name]=items
 });
 return layers
}
const tiles=new Map(), pending=new Map(), failed=new Set(), photoTiles=new Map();
let frame=0,tilesTimer=0,drawPath=[],attributionError=false;
function tileBox(){
 let z=clamp(Math.floor(V.z)-1,1,14),n=2**z,k=size()/n,a=(p,len)=>Math.max(0,Math.floor(p*n-len/k/2)),b=(p,len)=>Math.min(n-1,Math.floor(p*n+len/k/2)),list=[];
 for(let x=a(V.c[0],V.w);x<=b(V.c[0],V.w);x++)for(let y=a(V.c[1],V.h);y<=b(V.c[1],V.h);y++)list.push({x,y,z,n,k,u:V.w/2+(x-V.c[0]*n)*k,v:V.h/2+(y-V.c[1]*n)*k,id:[z,x,y].join('/')});
 return list
}
async function getJSONorBytes(url,ms=4800,binary=false){
 const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),ms);
 try{let r=await fetch(url,{signal:ac.signal,credentials:'omit'});if(!r.ok)throw Error('network');return binary?new Uint8Array(await r.arrayBuffer()):await r.json()}finally{clearTimeout(timer)}
}
function loadTile(id){
 if(tiles.has(id)||failed.has(id))return Promise.resolve();
 if(pending.has(id))return pending.get(id);
 const job=getJSONorBytes('https://tiles.openfreemap.org/planet/latest/'+id+'.pbf',6200,true).then(bytes=>{
 let data=readTile(bytes);if(!Object.keys(data).length)throw Error('empty');
 tiles.set(id,data);if(tiles.size>72)tiles.delete(tiles.keys().next().value)
 }).catch(()=>{failed.add(id);if(failed.size>48)failed.delete(failed.values().next().value)}).finally(()=>{pending.delete(id);redraw()});
 pending.set(id,job);return job
}
function backupTiles(){
 const before=V.z,z=clamp(Math.round(before),2,19),n=2**z,k=size()/n,seen=new Set();
 for(let x=Math.max(0,Math.floor(V.c[0]*n-V.w/k/2));x<=Math.min(n-1,Math.floor(V.c[0]*n+V.w/k/2));x++)
 for(let y=Math.max(0,Math.floor(V.c[1]*n-V.h/k/2));y<=Math.min(n-1,Math.floor(V.c[1]*n+V.h/k/2));y++){
 let id=[z,x,y].join('/'),im=photoTiles.get(id);
 if(!im){im=new Image();im.alt='';im.hidden=true;
 im.onerror=()=>{if(im.isConnected){im.hidden=true;attributionError=true;mapNote()}};
 im.onload=()=>{if(im.isConnected){im.hidden=false;refreshFallback()}};
 im.src='https://tile.openstreetmap.org/'+id+'.png';$('raster').append(im);photoTiles.set(id,im)}
 let u=Math.round((x-V.c[0]*n)*k+V.w/2),v=Math.round((y-V.c[1]*n)*k+V.h/2);
 im.style.cssText='left:'+u+'px;top:'+v+'px;width:'+Math.ceil(k+.4)+'px;height:'+Math.ceil(k+.4)+'px';seen.add(id)
 }
 for(const [id,im] of photoTiles)if(!seen.has(id)){im.remove();photoTiles.delete(id)}
 refreshFallback()
}
function refreshFallback(){
 attributionError=[...photoTiles.values()].some(im=>im.complete&&!im.naturalWidth);
 mapNote()
}
function retryMap(focus=true){
 failed.clear();attributionError=false;
 photoTiles.clear();$('raster').replaceChildren();
 mapNote();redraw();if(focus)$('surface').focus({preventScroll:true})
}
function tileP([x,y],tile,f){return geo([(tile.x+x/f.extent)/tile.n,(tile.y+y/f.extent)/tile.n])}
function tagKind(value){
 const v=String(value).toLowerCase();
 return /garden|zoo|forest|park|tree|nature_reserve|playground|picnic|viewpoint|botanical|wood|national_park|recreation/.test(v)?'leaf':/fountain|waterfall/.test(v)?'wave':/harbou?r|pier|marina|lighthouse|beach/.test(v)?'anchor':/museum|monument|historic|ruins|castle|memorial|theatre|library|artwork|gallery|statue|tower|arts_centre|sculpture/.test(v)?'tower':/attraction|tourist_info|information|square|townhall|visitor_center|place_of_worship|church|archaeological_site/.test(v)?'house':''
}
function poiOf(f,p){
 let i=tagKind(f.c+' '+f.sub);if(!f.n||!i||typeof f.n!=='string'||f.n.length>85||/private|restricted|cemetery|school/i.test(f.n))return null;
 return {z:f.zh||f.n,e:f.n,p,i,k:'osm'}
}
function pointsIn(area,seeded=false){
 const found=landmarks.filter(f=>inside(f.p,area.poly));
 function put(o){if(!o||!inside(o.p,area.poly)||found.some(v=>v.e===o.e||dist(v.p,o.p)<26))return;found.push(o)}
 if(area.chosen)put(area.chosen);
 for(let [id,layers] of tiles){
 let [z,x,y]=id.split('/').map(Number);if(z<12)continue;
 for(let f of layers.poi||[]){
 if(f.type!==1||!f.paths[0]?.length)continue;let p=tileP(f.paths[0][0],{x,y,n:2**z},f);put(poiOf(f,p));if(found.length>=50)break
 }}
 return found
}
async function gather(){
 const work=new Set();
 for(let area of zones){
 if(pointsIn(area).length||dist(...bbox(area.poly))>15000)continue;
 let [x,y]=world(mid(area.poly)),n=16384,u=Math.floor(x*n),v=Math.floor(y*n);work.add('14/'+u+'/'+v);
 if(zones.length===1)for(let tile of tileBox())if(tile.z===14)work.add(tile.id)
 }
 if(work.size)await Promise.race([Promise.all([...work].slice(0,8).map(loadTile)),new Promise(r=>setTimeout(r,2100))])
}
function drawBase(list){
 const g=$('terrain').getContext('2d'),W=V.w,H=V.h;g.clearRect(0,0,W,H);
 if(list.some(o=>failed.has(o.id))){$('raster').hidden=false;return}
 if(!$('raster').hidden){
  $('raster').hidden=true;photoTiles.clear();$('raster').replaceChildren();
  attributionError=false;mapNote()
 }
 g.fillStyle='#f3f1e7';g.fillRect(0,0,W,H);
 const labels=[];
 for(let o of list){
 const data=tiles.get(o.id),k=o.k;
 if(!data){g.fillStyle='#e9efe4';g.fillRect(o.u,o.v,k+.5,k+.5);continue}
 g.save();g.beginPath();g.rect(o.u-.5,o.v-.5,k+1,k+1);g.clip();
 function paint(f,fill,line,width,dash){
 if(!f.paths.length)return;
 let s=k/f.extent;g.beginPath();
 for(const path of f.paths){for(let j=0;j<path.length;j++){const p=path[j],x=o.u+s*p[0],y=o.v+s*p[1];if(j)g.lineTo(x,y);else g.moveTo(x,y)}if(f.type===3)g.closePath()}
 if(fill){g.fillStyle=fill;g.fill('evenodd')}
 if(line){g.setLineDash(dash||[]);g.lineWidth=width;g.strokeStyle=line;g.lineCap='round';g.lineJoin='round';g.stroke()}
 }
 for(let key of ['landuse','landcover','park','water','waterway','building'])for(let f of data[key]||[]){
 if(key==='waterway'){if(f.type===2)paint(f,null,'#91cfe2',/river/.test(f.c)?5:2);continue}
 if(f.type!==3)continue;
 let color=key==='water'?'#a7daed':key==='building'?(V.z>14.4?'#e1dbcf':null):key==='park'?'#badeb0':/grass|garden|park|playground|cemetery|pitch|farmland|meadow|village_green|recreation|golf|stadium/.test(f.c)?'#c6e5ac':/wood|forest|scrub|wetland/.test(f.c)?'#a5d5aa':/sand|beach/.test(f.c)?'#f8e1a4':/retail|commercial|pedestrian|school|hospital|university/.test(f.c)?'#eee6d9':null;
 if(color)paint(f,color,key==='building'&&V.z>16.4?'#d5cebf':null,.65)
 }
 let scale=clamp(2**((V.z-15.7)*.62),.26,3.4);
 for(let outline of [true,false])for(let f of data.transportation||[]){
 let c=f.c;if(/rail|transit|aerialway|ferry|runway|taxiway/.test(c)){if(!outline)paint(f,null,'#a9b6b5',1.3,[4,5]);continue}
 if(/path|track|service/.test(c)&&V.z<14)continue;
 if(f.type===3){if(!outline)paint(f,c==='pier'?'#fcf1d2':'#fdfbf6');continue}
 let w=/motorway|trunk|primary/.test(c)?11:/tertiary|secondary/.test(c)?9:/path|steps/.test(c)?2.6:/track|service/.test(c)?3.7:c==='pier'?8:6.1;
 let ink=outline?'#dcd8c9':/motorway|trunk|primary/.test(c)?'#ffeab2':c==='path'?'#fff9ed':'#fff';
 paint(f,null,ink,Math.max(.65,w*scale)+(outline?1.9:0))
 }
 g.restore();
 for(const key of ['place','water_name','transportation_name','poi'])for(const f of data[key]||[]){
 if(!f.n||typeof f.n!=='string'||!f.paths[0]?.length)continue;
 let road=key==='transportation_name',poi=key==='poi',wet=key==='water_name';
 if(poi&&(!tagKind(f.c+' '+f.sub)||V.z<15)||road&&V.z<12)continue;
 let name=!en&&f.zh?f.zh:f.n;if(name.length>32)continue;
 let a=f.paths[0],s=k/f.extent,angle=0,p=a[0],fs=road?12.5:poi?12.5:wet?15:16;
 if(road&&f.paths.length>1){
 const visible=f.paths.find(line=>line.some(p=>p[0]*s+o.u>=8&&p[0]*s+o.u<W-8&&p[1]*s+o.v>=8&&p[1]*s+o.v<H-8));
 if(visible)a=visible
 }
 if(a.length>1){
 let max=0;for(let j=1;j<a.length;j++){let [x,y]=a[j-1],dx=a[j][0]-x,dy=a[j][1]-y,len=Math.hypot(dx,dy);let px=clamp(x+dx/2,(14-o.u)/s,(W-14-o.u)/s),py=clamp(y+dy/2,(14-o.v)/s,(H-14-o.v)/s);let u=clamp(((px-x)*dx+(py-y)*dy)/(len*len||1),.02,.98);let xx=x+u*dx,yy=y+u*dy;if(len>max&&xx*s+o.u>6&&xx*s+o.u<W-6&&yy*s+o.v>6&&yy*s+o.v<H-6){angle=Math.atan2(dy,dx);p=[xx,yy];max=len}}
 if(max*s<name.length*fs*.36)continue;
 if(angle>Math.PI/2)angle-=Math.PI;if(angle< -Math.PI/2)angle+=Math.PI
 }
 let u=o.u+s*p[0],v=o.v+s*p[1];if(u<0||v<0||u>W||v>H)continue;
 labels.push({u,v,fs,name,angle,c:road?'#778077':wet?'#397e9a':poi?'#37755c':'#46675f',priority:road?1:poi?2:3})
 }
 }
 if(V.z>=14.5){
 for(const [p,zh,name,water] of [[[32.77715,-79.92292],'查尔斯顿港','Charleston Harbor',true],[[32.77915,-79.92863],'法国区','French Quarter',false],[[32.06854,-81.09598],'福赛斯公园','Forsyth Park',false]]){
 const [u,v]=mapXY(p);if(u>50&&u<W-50&&v>60&&v<H-55)labels.push({u,v,fs:14.5,name:t(zh,name),angle:0,c:water?'#377793':'#367757',priority:5})
 }}
 let occupied=[];g.textAlign='center';g.textBaseline='middle';g.lineWidth=3.6;g.strokeStyle='#fffff5eb';g.lineJoin='round';
 for(let a of labels.sort((a,b)=>b.priority-a.priority)){
 const {u,v,fs,name,angle,c}=a;g.font=(fs>14?'750 ':'580 ')+fs+'px system-ui,sans-serif';
 let len=g.measureText(name).width*.5,w=Math.abs(Math.cos(angle))*len+12,h=Math.abs(Math.sin(angle))*len+11;
 if(occupied.some(b=>Math.abs(b.u-u)<w+b.w&&Math.abs(b.v-v)<h+b.h||b.name===name&&Math.hypot(b.u-u,b.v-v)<265))continue;
 occupied.push({u,v,w,h,name});g.save();g.translate(u,v);g.rotate(angle);g.strokeText(name,0,0);g.fillStyle=c;g.fillText(name,0,0);g.restore()
 }
}

function pathSVG(points,live=false){
 let d=points.map((p,j)=>{let q=mapXY(p);return(j?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)}).join(' ')+(live?'':'Z');
 return '<path d="'+d+'" fill="#14aa6d" fill-opacity=".105" fill-rule="evenodd" stroke="#fffdf5" stroke-width="6" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#087754" stroke-width="3.6" stroke-dasharray="9 6" stroke-linecap="round" stroke-linejoin="round"/>'
}
function showPins(){
 const data=routeView&&game?game.plan.cards.filter(a=>a.f).map(a=>({...a.f,index:game.plan.cards.indexOf(a)+1})):zones.flatMap(z=>pointsIn(z));
 let html='',seen=[],small=V.w<530;
 for(let a of data.slice(0,30)){
 let [x,y]=mapXY(a.p);if(x<0||y<0||x>V.w||y>V.h)continue;
 if(!a.index&&seen.some(b=>Math.hypot(x-b.x,y-b.y)<24))continue;
 const dot=!a.index&&seen.some(b=>Math.hypot(x-b.x,y-b.y)<(small?47:62));
 let print=!seen.some(b=>Math.abs(b.x-x)<(small?90:123)&&Math.abs(b.y-y)<32);
 let color=({leaf:'#9adea6',wave:'#94d8fa',house:'#ff9f7a',tower:'#ffc65a',anchor:'#8ad8ec',fruit:'#ffda56'})[a.i]||'#fff0bf';
 html+='<div class="pin '+(dot?'dot':'')+'" style="left:'+x+'px;top:'+y+'px;--pin:'+color+'">'+(print?'<b>'+safe(label(a))+'</b>':'')+'<span>'+(a.index?'<strong>'+a.index+'</strong>':ico(a.i))+'</span></div>';
 seen.push({x,y})
 }
 if(!data.length)for(let [i,a] of zones.entries()){
 let [x,y]=mapXY(mid(a.poly));html+='<div class="pin" style="left:'+x+'px;top:'+y+'px"><b>'+safe(zones.length>1?positionName(i):zoneName(a))+'</b><span>'+ico('bin')+'</span></div>'
 }
 $('pins').innerHTML=html
}
function redraw(){
 if(frame||!V.w||$('shell').hidden)return;
 frame=requestAnimationFrame(()=>{
 frame=0;
 const list=tileBox();drawBase(list);
 clearTimeout(tilesTimer);tilesTimer=setTimeout(()=>{
 if(list.some(o=>failed.has(o.id)))backupTiles();
 for(let o of list)loadTile(o.id)
 },110);
 $('loops').innerHTML=(mode==='draw'&&drawPath.length?'':zones.map(a=>pathSVG(a.poly)).join(''))+(drawPath.length?pathSVG(drawPath,true):'');
 showPins();
 let per=40030228*Math.cos(geo(V.c)[0]*rad)/size(),d=10**Math.floor(Math.log10(per*70)),m=[5,2,1].find(v=>d*v<=per*70)*d;
 $('scale').textContent=m>=1000?m/1000+' km':m+' m';$('scale').style.width=(m/per)+'px'
 })
}
function mapNote(){
 let text=mode?t('用手指画一圈，松手就会合上。轻点可画标准圆。','Trace a loop or tap once for a circle.'):attributionError?t('底图加载不全，可先体验任务。','Map incomplete. Try the clues.'):routeView?t('按编号看观察点，路线由家长现场判断。','Numbers show stops, not walking directions.'):'';
 const note=$('mapnote'),retry=!mode&&attributionError;
 if(note.dataset.message===text&&!!note.querySelector('button')===retry)return
 note.dataset.message=text;note.hidden=!text;
 note.innerHTML='<span>'+safe(text)+'</span>'+(retry?btn('retrymap',t('重试','Retry'),'micro'):'')
}
function toggleMode(next){
 mode=next;drawPath=[];expanded=false;$('results').hidden=true;if(!routeView)panel();toolbar();redraw()
}
function toolbar(){
 $('surface').classList.toggle('drawing',!!mode);mapNote();
 $('tools').innerHTML=routeView?btn('backgame',ico('book')+t('回到寻宝','Back to hunt'),'focus'):mode?
 btn('cancel',ico('x')+t('取消','Cancel'))+btn('here',ico('add')+t('圈住地图中心','Circle center'),'focus'):
 btn('draw',ico('pen')+t('画圈','Draw'),'focus')+btn('add',ico('add')+t('加一圈','Add'),'','',zones.length>=5?'disabled':'')+btn('undo',ico('undo'),'',t('撤销选区','Undo'),historyZones.length?'':'disabled');
 $('searchWrap').hidden=routeView
}
function updateZones(next,fit=true){
 if(!next.length||next.length>5)return;
 historyZones.push(zones);if(historyZones.length>15)historyZones.shift();
 zones=next;toggleMode('');if(fit)focusBounds()
}
function chooseArea(p){
 ++gpsSeq;seq++;
 let a=block(p);if(mode==='add'&&zones.length>=5)return;
 updateZones(mode==='add'?[...zones,a]:[a],false);focusBounds([a]);$('query').value='';
}
function trace(poly){
 ++gpsSeq;seq++;
 let [a,b]=bbox(poly),d=dist(a,b),q=poly[0];if(d<12||poly.length<5){
 let m=dist(coords(0,0),coords(0,Math.min(V.w,V.h)*.31));poly=circle(q,clamp(m,24,2400));
 }else{
 let w=0;for(let j=0;j<poly.length;j++){let a=poly[j],b=poly[(j+1)%poly.length];w+=(a[1]-b[1])*(a[0]+b[0])}
 if(Math.abs(w)*6.18e9<44){drawPath=[];redraw();toast(t('请画一个有宽度的圈。','Try a wider loop.'));return}
 if(poly.length>130)poly=Array.from({length:130},(_,j)=>poly[Math.floor(j*poly.length/130)])
 }
 if(poly.some(p=>Math.abs(p[0])>85||Math.abs(p[1])>180)){drawPath=[];redraw();return toast(t('请避开跨日界线的范围','Keep the loop on one side of the date line.'))}
 const near=places.filter(p=>inside(p.p,poly)).sort((a,b)=>dist(a.p,mid(poly))-dist(b.p,mid(poly)))[0];
 const inherited=zones.find(a=>inside(mid(poly),a.poly));
 let area={poly,b:near?.b||inherited?.b||'auto',z:near?.z||'',e:near?.e||''};
 if(inherited?.chosen&&inside(inherited.chosen.p,poly))area.chosen=inherited.chosen;
 updateZones(mode==='add'?[...zones,area]:[area],false);
 toast(zones.length>1?t('已分成 ','Saved ')+zones.length+t(' 个区域，分段玩。',' separate areas.'):t('范围已选好，可以生成寻宝了','Loop saved. Ready to play.'))
}
const fingers=new Map();let panStart=null,pinch=null,drawFinger=null;
function pointerXY(e){let r=$('surface').getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function multi(){
 let [a,b]=[...fingers.values()];return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,d:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))}
}
function connectMap(){
 const el=$('surface');
 el.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 if(expanded){expanded=false;panel();return}
 $('results').hidden=true;$('query').blur();el.setPointerCapture(e.pointerId);
 let q=pointerXY(e);fingers.set(e.pointerId,q);
 if(fingers.size===2){drawFinger=null;drawPath=[];pinch=multi();pinch.geo=coords(pinch.x,pinch.y);pinch.z=V.z;return}
 if(fingers.size!==1)return;
 panStart=coords(...q);if(mode){drawFinger=e.pointerId;drawPath=[panStart];redraw()}
 });
 el.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId))return;
 let q=pointerXY(e);fingers.set(e.pointerId,q);
 if(fingers.size>=2&&pinch){let next=multi();V.z=clamp(pinch.z+Math.log2(next.d/pinch.d),2,20);anchor(pinch.geo,next.x,next.y)}
 else if(drawFinger===e.pointerId){
 let a=mapXY(drawPath.at(-1));if(Math.hypot(a[0]-q[0],a[1]-q[1])>3)drawPath.push(coords(...q));
 $('loops').innerHTML=(mode==='add'?zones.map(z=>pathSVG(z.poly)).join(''):'')+pathSVG(drawPath,true);return
 }else if(panStart)anchor(panStart,...q);
 redraw()
 });
 function end(e){
 if(!fingers.has(e.pointerId))return;
 fingers.delete(e.pointerId);
 if(drawFinger===e.pointerId){
 let path=drawPath;drawFinger=null;drawPath=[];
 if(e.type==='pointerup'&&path.length&&mode)trace(path);else redraw()
 }
 if(fingers.size===1)panStart=coords(...[...fingers.values()][0]);else if(!fingers.size){panStart=null;pinch=null}
 }
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,end);
 el.addEventListener('wheel',e=>{e.preventDefault();if(!mode)zoom(clamp(-e.deltaY*.004,-.85,.85),...pointerXY(e))},{passive:false});
 el.addEventListener('keydown',e=>{let moves={ArrowLeft:[-65,0],ArrowRight:[65,0],ArrowUp:[0,-65],ArrowDown:[0,65]};
 if(moves[e.key]){e.preventDefault();let [x,y]=moves[e.key];V.c=world(coords(V.w/2+x,V.h/2+y));redraw()}
 if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1:-1);if(e.key==='Enter'&&mode)trace([geo(V.c)]);if(e.key==='Escape')toggleMode('')});
 window.addEventListener('resize',()=>resizeMap(false));window.addEventListener('online',()=>{if(failed.size||attributionError)retryMap(false)})
}
