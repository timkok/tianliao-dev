'use strict';
const $=id=>document.getElementById(id), safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let en=new URLSearchParams(location.search).get('lang')==='en';
const t=(zh,eng)=>en?eng:zh, tx=s=>Array.isArray(s)?t(...s):s, label=x=>en?x.e:x.z;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), rad=Math.PI/180, avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
const icons={
search:'M20.5 20.5 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
help:'M9 9a3 3 0 1 1 4 2.8c-1 .3-1 1-1 2M12 17v.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
gps:'M12 2v4m0 12v4M2 12h4m12 0h4m-3 0a7 7 0 1 1-14 0 7 7 0 1 1 14 0M12 10a2 2 0 1 0 .1 0Z',
fit:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5m5-3a4 4 0 1 1 8 0 4 4 0 1 1-8 0',
pen:'M13 17C-2 23 0 9 7 10c4 1 2 12 11 10M16 5l3 3M9 15l4-1 9-9-3-3-9 9z',
add:'M10 4a8.5 8.5 0 1 0 10 10M17 2v9m-4.5-4.5h9',
undo:'M9 4 3 10l6 6M4 10h10q7 0 7 6v3',
x:'M5 5l14 14M19 5 5 19',ok:'M4 12l5 5L20 6',
pin:'M12 22c-3-3-8-8-8-13a8 8 0 0 1 16 0c0 5-5 10-8 13zm0-16a3 3 0 1 1 0 6 3 3 0 0 1 0-6',
kid:'M3 20v-2c0-6 12-6 12 0v2M9 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8M16 4q5 3 0 7m2 3q4 1 3 6',
time:'M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
level:'M2 20 11 4l4 8 3-4 5 12Z M7 12l4 1 2-3',
hill:'M2 19q4-14 11-8 5 5 9 8Z M12 10V3l5 2-5 2',
alps:'M1 20 7 7l2 4 4-9 4 9 2-3 4 12Z M6 20l4-9 2 2 2-3 3 1 2 5',
heart:'M12 21 4 13C-3 5 7-1 12 7 17-1 27 5 20 13Z',
sliders:'M3 7h5m4 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
star:'M12 2l3 6 7 1-5 5 1.2 7-6.2-3.4L5.8 21 7 14 2 9l7-1Z',
leaf:'M21 3C13 2 0 5 6 17 17 23 22 11 21 3ZM3 21l12-12M9 15v-4',
anchor:'M12 8v13M9 5a3 3 0 1 1 6 0 3 3 0 0 1-6 0M7 11h10M2 14l3-1 1 3m12 0 1-3 3 1M4 14q1 6 8 7 7-1 8-7',
key:'M3 9a6 6 0 1 1 10 4l3 3 2-2 3 3-2 2 1 1-2 2-8-8Q3 16 3 9M7 8h.5',
share:'M8 11l8-5M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
sound:'M2 9h4l6-5v16l-6-5H2ZM16 8q4 4 0 8m3-11q7 7 0 14',
book:'M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1V20',
bulb:'M9 21h6m-6-4q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4Z',
flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
house:'M3 10 12 3l9 7v11H3ZM8 21v-7h5v7m3-10h1',
chest:'M2 10V8q0-5 5-5h10q5 0 5 5v12H2V10ZM2 11h8m4 0h8m-12-2h4v5h-4ZM6 4v16m12-16v16',
wave:'M2 8q3 3 6 0t6 0 7 0M2 14q3 3 6 0t6 0 7 0M2 20q3 3 6 0t6 0 7 0',
fruit:'M12 9Q6 8 6 15q0 7 6 7t6-7q0-7-6-6ZM12 9 6 3l5 2 1-4 2 4 5-2-7 6ZM8 11l8 8M8 18l7-7',
tower:'M2 20h20M4 17h16M6 10v7m6-7v7m6-7v7M2 8l10-6 10 6Z',
bin:'M4 8l2-4h4v12a4 4 0 1 1-8 0Zm16 0-2-4h-4v12a4 4 0 1 0 8 0ZM10 9h4m-4 4h4M2 16a4 4 0 0 1 8 0m4 0a4 4 0 0 1 8 0'
};
const ico=(id)=>'<svg aria-hidden="true" class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[id]||icons.pin)+'"/></svg>';
function btn(act,body,cls='',title='',attrs=''){return '<button type="button" data-act="'+act+'" class="'+cls+'" '+(title?'aria-label="'+safe(title)+'" title="'+safe(title)+'" ':'')+attrs+'>'+body+'</button>'}
function picture(icon){
const drawing={
fruit:'<path d="M60 50 39 23l16 6 5-19 7 21 17-8-19 29" fill="#4ea66c"/><rect x="35" y="42" width="52" height="64" rx="25" fill="#ffb43f"/><path d="M40 54l40 40m-43-20 27 28M55 46l29 29M42 94l36-40M39 74l23-28m-5 56 28-30" stroke="#c36a28"/><path d="M31 33Q15 37 18 58M86 38q15-8 19 17M19 69q-6 9 0 10 6-1 0-10m86-5q-6 8 0 9 6-1 0-9" fill="#78c7e0"/>',
house:'<path d="M13 98V47L31 30l18 17v51Z" fill="#fb9c80"/><path d="M46 98V30h31v68" fill="#ffe078"/><path d="M76 98V41l15-11 16 11v57Z" fill="#8ad4c0"/><path d="M41 31l19-16 22 16Z" fill="#f68949"/><path d="M24 98V74h11v24M56 98V77h11v21m19-1V71h10v26M25 49h9v12h-9Zm32-5h9v14h-9Zm29 2h10v12H86Z" fill="#fff8e3"/><path d="M8 98h104"/>',
anchor:'<path fill="#fffbeb" d="M55 18v55H18Zm8 15 37 39H63Z"/><path d="M56 18h23L56 30" fill="#fa7041"/><path d="m13 79 96-1-15 19H29Z" fill="#fb8c54"/><path d="M5 98q8-8 17 0t18 0 18 0 18 0 18 0 18 0" stroke="#28889d"/>',
leaf:'<path d="M99 17Q19 18 27 77q1 12 14 15 61 12 58-75Z" fill="#69bf77"/><path d="m14 105 66-67M38 80l-1-24m12 14 27 1M60 58V39"/><path d="M81 76q-17 21-1 24 17-1 1-24" fill="#83d2f1"/>',
tower:'<path d="M20 90V48h80v42" fill="#f9d4a4"/><path d="M12 47 60 17l48 30Z" fill="#e98950"/><path d="M26 47h12v42H26Zm28 0h12v42H54Zm28 0h12v42H82ZM17 90h86v10H17Z" fill="#fff6d9"/><circle cx="60" cy="35" r="6" fill="#ffd064"/>',
wave:'<path d="M14 70q46 37 92 0H14Zm38 11-6 20h28l-6-20M27 44q33 29 66 0Zm27 12-3 14h18l-3-14" fill="#fff8e4"/><path d="M19 58Q12 3 56 41q-9-38-29-17m74 34q7-55-37-17 9-38 29-17m-33 9V10" stroke="#2788ae"/><path d="M31 101h58"/>',
chest:'<path d="M19 55V39q0-16 16-16h50q16 0 16 16v16Z" fill="#ee7540"/><path d="M17 55h86v44H17z" fill="#ce5b2b"/><path d="M16 51h88v12H16ZM29 24h10v75H29Zm52 0h10v75H81ZM49 49h22v23H49Z" fill="#ffd358"/><path d="M60 61v5" stroke-width="6"/>'
};
return '<svg aria-hidden="true" viewBox="0 0 120 120"><circle cx="60" cy="60" r="55" fill="'+(icon==='leaf'?'#e1f5dd':icon==='house'?'#e0f3fa':'#fff0c2')+'"/><g stroke="#23483e" stroke-linejoin="round" stroke-linecap="round" stroke-width="3" fill="none">'+(drawing[icon]||drawing.chest)+'</g></svg>'}
const fox='<svg aria-hidden="true" viewBox="0 0 120 115"><circle cx="60" cy="58" r="52" fill="#ffedb1"/><path d="M20 100Q-5 76 13 49q0 14 14 14 18 8 7 34" fill="#ff853e" stroke="#1a4038" stroke-width="3"/><image href="fox.svg" x="22" y="3" width="88" height="88"/><g stroke="#173e37" stroke-width="3" stroke-linejoin="round"><path fill="#fff7d7" d="m22 66 24 5 25-4 26 7 5 34-27-6-24 9-26-7Z"/><path d="M46 71l5 39m20-43 4 35" stroke="#baa76b"/><path d="M32 93q6-18 24-6t24-1" fill="none" stroke-dasharray="4 5"/><path d="m78 80 9 9m0-9-9 9" stroke="#d85027"/><ellipse fill="#ff853e" cx="25" cy="87" rx="8" ry="9"/><ellipse fill="#ff853e" cx="97" cy="89" rx="8" ry="9"/></g></svg>';
const places=[
{z:'查尔斯顿海滨',e:'Charleston Waterfront',alias:/charleston waterfront|waterfront park|pineapple fountain|查尔斯顿海滨|菠萝喷泉|查尔斯顿[市]?$/i,p:[32.77783,-79.92597],r:242,b:'water'},
{z:'萨凡纳福赛斯公园',e:'Forsyth Park, Savannah',alias:/forsyth park|福赛斯|福赛思|萨凡纳[市]?$/i,p:[32.06868,-81.09564],r:173,b:'park'},
{z:'波多黎各雨林入口',e:'El Portal, El Yunque',alias:/el yunque|el portal|云雀雨林|波多黎各.*雨林|埃尔云克|热带雨林|^雨林$/i,p:[18.33951,-65.76200],r:148,b:'forest'},
{z:'查尔斯顿彩虹街',e:'Rainbow Row, Charleston',alias:/rainbow row|彩虹街|彩虹排屋/i,p:[32.77624,-79.92714],r:140,b:'town'},
{z:'萨凡纳蒙特雷广场',e:'Monterey Square, Savannah',alias:/monterey square|蒙特雷广场/i,p:[32.07136,-81.09479],r:132,b:'town'}
];
const landmarks=[
['菠萝喷泉','Pineapple Fountain',32.77809,-79.92519,'fruit','pine'],
['海滨公园长码头','Waterfront Park Pier',32.77927,-79.92436,'anchor','pier'],
['老交易所','Old Exchange',32.77686,-79.92684,'tower','exchange'],
['彩虹街北端','Rainbow Row',32.77624,-79.92714,'house','rainbow'],
['福赛斯喷泉','Forsyth Fountain',32.06924,-81.09559,'wave','forsyth'],
['公园露天剧场','Forsyth Amphitheater',32.06778,-81.09555,'tower','stage'],
['普拉斯基纪念碑','Pulaski Monument',32.07136,-81.09479,'tower','statue'],
['默瑟宅邸外观','Mercer House',32.0714,-81.09555,'house','facade'],
['雨林游客中心','El Portal',18.33951,-65.762,'leaf','portal']
].map(([z,e,lat,lon,i,k],j)=>({z,e,p:[lat,lon],i,k,j}));
const prefKeys=['short','still','rest','quiet','shape'],prefs=[['短句提示','Short clues'],['少走路','Less walking'],['常休息','More breaks'],['安静模式','Quiet play'],['不靠颜色','No color tasks']];
const levelNames=[['轻松','Easy'],['探索','Curious'],['烧脑','Tricky']],levelIcons=['hill','level','alps'],biomes=['auto','town','park','forest','water'],biomeNames=[['自动','Auto'],['街区','Town'],['公园','Park'],['森林','Forest'],['水岸','Shore']];
const C={age:[8,10],minutes:30,level:1,b:'auto',custom:false,short:false,still:false,rest:false,quiet:false,shape:false};
const defaultRadius=()=>clamp(C.minutes*7,85,540);
const dist=(a,b)=>111195*Math.hypot((a[1]-b[1])*Math.cos((a[0]+b[0])*.5*rad),a[0]-b[0]);
function circle(p,r){return Array.from({length:48},(_,j)=>[p[0]+r*Math.cos(j*Math.PI/24)/111195,p[1]+r*Math.sin(j*Math.PI/24)/(111195*Math.cos(p[0]*rad))])}
function inside(q,poly){
 let yes=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
 const [y,x]=poly[i],[v,u]=poly[j];
 if((y>q[0])!==(v>q[0])&&q[1]<(u-x)*(q[0]-y)/(v-y)+x)yes=!yes
 }return yes
}
function bbox(poly){const y=poly.map(v=>v[0]),x=poly.map(v=>v[1]);return [[Math.min(...y),Math.min(...x)],[Math.max(...y),Math.max(...x)]]}
function mid(poly){let q=[avg(poly.map(v=>v[0])),avg(poly.map(v=>v[1]))];if(inside(q,poly))return q;
 for(const f of [.5,.37,.22,.1,.02])for(let a of poly){let b=[a[0]+f*(q[0]-a[0]),a[1]+f*(q[1]-a[1])];if(inside(b,poly))return b}return poly[0]}
function block(place){return {poly:circle(place.p,place.r||defaultRadius()),z:place.z,e:place.e,b:place.b||'auto',chosen:place.chosen}}
let zones=[block(places[0])],historyZones=[],expanded=false,mode='',game=null,routeView=false;
function zoneName(zone){return label(zone)||t('自选区域','Your loop')}
function titleZone(){return zones.length===1?zoneName(zones[0]):zones.length+t(' 个独立寻宝区',' separate loops')}
function positionName(n){return t('区域 ','Area ')+(n+1)}
function timeName(n){return n+t(' 分钟',' min')}
function ageName(){return C.age[0]+(C.age[0]===C.age[1]?'':'–'+C.age[1])+t(' 岁',' yrs')}
function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function shuffle(arr,rand){let a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
