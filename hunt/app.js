'use strict';
let toastTimer=0,busy=false,results=[],seq=0,shareURL='',gpsSeq=0,refit=false;
const holder=$('modal'),recents=new Map();
function toast(msg){clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2900)}
function modal(title,body){
 holder.setAttribute('aria-labelledby','modal-title');
 holder.innerHTML='<div class="topline"><h2 id="modal-title">'+safe(title)+'</h2>'+btn('close',ico('x'),'',t('关闭','Close'))+'</div>'+body;
 if(!holder.open)holder.showModal()
}
function shut(){if(holder.open)holder.close()}
function field(icon,title,body,extra='',cls=''){
 return '<div class="group '+cls+'"><div class="fieldlabel"><span>'+ico(icon)+title+'</span>'+extra+'</div>'+body+'</div>'
}
function pick(act,txt,on,cl='pick'){return btn(act,txt,cl+(on?' on':''),'','aria-pressed="'+!!on+'"')}
function ages(n){return Array.from({length:15},(_,i)=>'<option '+(n===i+4?'selected':'')+'>'+(i+4)+'</option>').join('')}
function segments(cl,items){return '<div class="'+cl+'">'+items.join('')+'</div>'}
const ageSet=[[5,7],[8,10],[12,14]];
function header(){
 document.documentElement.lang=en?'en':'zh-Hans';$('language').textContent=en?'中文':'EN';$('language').lang=en?'zh-Hans':'en';
 $('lab').href=en?'../?lang=en':'../?lang=zh';
 $('lab').setAttribute('aria-label',t('圈圈寻宝 LoopQuest · 返回 Tian AI Lab','LoopQuest 圈圈寻宝 · Back to Tian AI Lab'));
 $('lab').title=t('返回 Tian AI Lab','Back to Tian AI Lab');
 document.title=t('圈圈寻宝','LoopQuest')+' · Tian AI Lab';
 $('surface').setAttribute('aria-label',t('寻宝地图，方向键移动，加减键缩放','Hunt map. Use arrow keys to move and + or − to zoom.'));
 $('wordmark').textContent=t('圈圈寻宝','LoopQuest');$('brandAlt').textContent=t('LoopQuest','圈圈寻宝');
 $('resume').hidden=routeView||!oldGame||oldGame.phase==='finish';$('resume').innerHTML=ico('book')+t('继续','Resume');
 $('guide').innerHTML=ico('help')+'<span class="hideSm">'+t('怎么玩','Help')+'</span>';$('guide').setAttribute('aria-label',t('怎么玩','Help'));
 $('searchicon').innerHTML=ico('search');$('go').textContent=t('搜索','Go');
 $('query').placeholder=t('搜地名，或描述想去哪儿','Search a place or describe a walk');
 $('query').setAttribute('aria-label',$('query').placeholder);
 $('gps').innerHTML=ico('gps');$('fit').innerHTML=ico('fit');
 for(let [id,txt] of [['gps',t('用我的位置','My location')],['fit',t('显示全部范围','Fit all loops')]]){$(id).title=txt;$(id).setAttribute('aria-label',txt)}
}
function panel(){
 const sheet=$('sheet'),last=sheet.querySelector('.scroller')?.scrollTop||0;
 const active=sheet.contains(document.activeElement)?document.activeElement:null;
 header();
 sheet.hidden=false;sheet.classList.toggle('expanded',expanded);
 if(routeView){
 sheet.innerHTML='<div class="scroller"><div class="kicker">'+ico('map')+t('观察点','Observation points')+'</div><h1>'+safe(gameTitle(game.plan))+'</h1>'+summary(game.plan)+'<p class="tip">'+t('仅作位置参考，按实际公共步道行走。','Location reference only. Stay on public paths.')+'</p></div><div class="compact"><div class="title">'+safe(gameTitle(game.plan))+'</div><div class="muted">'+t('只看位置，不要按直线走。','Location reference, not directions.')+'</div></div><div class="foot">'+btn('backgame',ico('book')+t('回到寻宝','Back to hunt'),'prime stretch')+'</div>';return
 }
 const note=zones.length>1?t('各区分别玩，不计算换区交通时间','Travel between areas is extra'):t('拖动地图，点「画圈」换范围','Move the map, then draw a new loop');
 let h=btn('expand','','drag',expanded?t('收起','Collapse'):t('调整设置','Settings'),'aria-expanded="'+expanded+'"');
 h+='<div class="compact"><div class="between"><div class="title">'+safe(titleZone())+'</div>'+btn('expand',ico('sliders')+t('设置','Options')+(prefKeys.some(k=>C[k])?' · '+prefKeys.filter(k=>C[k]).length:''),'micro')+'</div><div class="row">'+btn('expand',ico('kid')+ageName())+btn('expand',ico('time')+timeName(C.minutes))+btn('expand',ico(levelIcons[C.level])+tx(levelNames[C.level]))+'</div></div>';
 h+='<div class="scroller"><div class="location"><div><span class="kicker">'+ico('pin')+t('已选范围','Selected area')+'</span><h1>'+safe(titleZone())+'</h1><p class="muted">'+note+'</p></div><div class="spot">'+fox+'</div></div>';
 if(zones.length>1)h+=zones.map((z,i)=>'<div class="between"><span>'+positionName(i)+' · '+safe(zoneName(z))+'</span>'+btn('remove-'+i,ico('x'),'micro',t('移除','Remove'))+'</div>').join('');
 h+=field('kid',t('孩子几岁？','Ages'),segments('seg4',ageSet.map((a,j)=>pick('age-'+j,a.join('–'),!C.custom&&C.age.join()===a.join())).concat(pick('custom',t('自选','Other'),C.custom)))+(C.custom?'<div class="inline"><select id="young" aria-label="'+t('最小年龄','Youngest')+'">'+ages(C.age[0])+'</select>'+t('至','to')+'<select id="old" aria-label="'+t('最大年龄','Oldest')+'">'+ages(C.age[1])+'</select></div>':'')+(C.age[1]-C.age[0]>=4?'<div class="muted">'+t('混龄玩法，每题都有加分挑战。','Mixed ages with bonus challenges.')+'</div>':''),'<small>'+ageName()+'</small>');
 h+=field('time',t('准备玩多久？','Time together'),segments('times',[10,15,20,30,45,60,90].filter(n=>n!==15).map(n=>pick('min-'+n,n,C.minutes===n))),'<small>'+timeName(C.minutes)+'</small>');
 h+=field('level',t('难度','Difficulty'),segments('seg mode',levelNames.map((x,j)=>pick('level-'+j,ico(levelIcons[j])+tx(x),C.level===j))));
 h+=field('heart',t('玩法偏好','Play preferences'),segments('chiprow',prefs.map((v,j)=>pick('pref-'+j,(C[prefKeys[j]]?ico('ok'):'')+tx(v),C[prefKeys[j]],'pref'))),'<small>'+t('可多选','Optional')+'</small>','sep');
 h+='<div class="sub">'+btn('more',ico('sliders')+t('场景与其他需求','Setting & needs'),'micro')+btn('examples',ico('map')+t('换个示例','Try a place'),'micro')+'</div></div>';
 let foot=mode?btn('cancel',t('取消画圈','Cancel drawing'),'outline stretch'):routeView?btn('backgame',ico('map')+t('回到寻宝','Back to hunt'),'prime stretch'):btn('make',ico('chest')+(busy?t('寻找线索中…','Finding clues…'):t('生成寻宝','Build hunt')+'　·　'+gameCount(countCards())),'prime stretch','',busy?'disabled':'');
 sheet.innerHTML=h+'<div class="foot">'+(expanded&&!mode?btn('expand',t('收起设置，看地图','Close settings'),'micro stretch'):'')+foot+'</div>';
 sheet.querySelector('.scroller').scrollTop=last;
 // The settings sheet is re-rendered in place. Preserve keyboard position.
 if(active){
  const button=[...sheet.querySelectorAll('button,select')].find(node=>node.getClientRects().length&&
    (active.id?node.id===active.id:node.dataset.act===active.dataset.act));
  (button||sheet.querySelector('.drag'))?.focus({preventScroll:true})
 }
}
function guide(){
 modal(t('怎么玩','How to play'),'<ol><li>'+t('地图可以拖动、双指缩放。点「画圈」后用手指圈住想逛的地方，或轻点一次生成圆。','Drag to pan. Pinch to zoom. Choose Draw and trace any shape, or tap for a circle.')+'</li><li>'+t('点「加一圈」可选最多五处。也可以搜索地名、经纬度，或输入“去波多黎各雨林走 30 分钟”。','Add up to five loops. Search a place, coordinates or “El Yunque for 30 minutes”.')+'</li><li>'+t('调整年龄、时长、难度，点「生成寻宝」。分享二维码或自己开始。收集印章，按前三枚的顺序开宝箱。','Set ages, duration and difficulty. Build your hunt, then share a QR code or play. The first three stamps unlock the chest.')+'</li></ol><div class="tip">'+t('家长负责选路。地图只标参考点，不保证通行、开放或无障碍。只从公共区域观察，不临水、不攀爬、不进私宅。','An adult chooses a safe path. Markers do not guarantee access or opening hours. Stay on public paths, away from water and private property. No climbing.')+'</div><p class="muted">'+t('出题用内置题库与地图信息。位置权限完全可选。地图服务会收到浏览区域的图块请求，地名搜索使用 Photon。偏好和反馈不发给地图服务。','Clues use map data and a built-in library. Location is optional. Map providers receive tile requests for the area shown. Place search uses Photon. Preferences and feedback stay on this device.')+'</p><p class="muted">'+t('最近一局及题目反馈保存在此浏览器。选喜欢会优先，太难会降级，没找到会尽量避开。分享链接包含任务和地点，谨慎转发。','One recent hunt and clue ratings are stored here. Likes favor a clue, hard ratings simplify it, and missing clues are avoided. Shared links contain locations and clues. Share with care.')+'</p><div class="actions">'+btn('examples',t('试试示例','Try examples'))+btn('erase',t('管理本机记录','Local data'))+'</div>')
}
function parsePlan(raw){
 let s=raw.trim(),hits=[];
 let age=s.match(/(?:ages?\s*)?(\d{1,2})\s*(?:到|至|–|~|-|to)\s*(\d{1,2})\s*(?:岁|years?(?: old)?|yrs?)/i)||s.match(/ages?\s*(\d{1,2})\s*(?:to|–|-)\s*(\d{1,2})/i)||s.match(/(\d{1,2})\s*(?:岁|years? old)/i);
 if(age&&+age[1]>=4&&+age[1]<=18&&(!age[2]||+age[2]>=4&&+age[2]<=18)){C.age=[+age[1],+(age[2]||age[1])].sort((a,b)=>a-b);C.custom=!ageSet.some(a=>a.join()===C.age.join());s=s.replace(age[0],' ');hits.push(ageName())}
 let tm=s.match(/(\d{1,3})\s*(?:分钟|分鐘|mins?(?:utes?)?|分|小时|hours?|h\b)/i);
 if(tm||/半小时|半个小时|half an hour/i.test(s)){
 C.minutes=tm?clamp(+tm[1]*(/小时|hours?|h$/i.test(tm[0])?60:1),10,90):30;s=s.replace(tm?.[0]||/半个?小时|half an hour/i,' ');hits.push(timeName(C.minutes))}
 for(let [j,r] of [/简单|轻松|容易|easy/i,/中等|适中|medium/i,/烧脑|高难|困难|很难|难一点|hard|tricky/i].entries())if(r.test(s)){C.level=j;s=s.replace(r,' ');hits.push(tx(levelNames[j]))}
 for(let [j,r] of [/短句|少(?:一点)?字|阅读少|简短|short clues|short text/i,/走少|少走|轮椅|推车|无障碍|原地|less walking|wheelchair|stroller/i,/休息|歇一歇|breaks?/i,/安静|怕吵|怕声音|不出声|不要声音|低刺激|静音|quiet|noise|silent/i,/色盲|色弱|不靠颜色|不分颜色|颜色辨别|color.?blind|no colou?r/i].entries()){
 if(r.test(s)){C[prefKeys[j]]=true;hits.push(tx(prefs[j]));s=s.replace(r,' ')}
 }
 let match=places.find(p=>p.alias.test(s));
 s=s.replace(/^(我想|我们想|我们|想|我要|带|孩子|小孩|小朋友|宝宝|打算|去|在|到|遊|游|逛|步行|走|的|从|附近|大概|散步|游玩|[,，。、\s])+/,'').replace(/(?:附近|周围|周边|逛一逛|走一走|走走|走|玩|散步|步行|玩一圈|逛逛|大概|左右|简单点|一些|一点|[,，。、\s])+$/,'').replace(/^(?:a |an )?(?:walk |visit |hunt |go |take me )?(?:in |to |around |at |near )/i,'').replace(/\s+(?:for|with)\s*$/i,'').trim();
 return {s,hits,match}
}
function more(){
 modal(t('场景与其他需求','Setting & needs'),'<div class="chiprow">'+biomes.map((v,i)=>pick('bio-'+i,tx(biomeNames[i]),C.b===v,'pref')).join('')+'</div><p>'+t('还能怎么配合孩子？','What else would help?')+'</p><textarea class="input" id="needs" rows="3" maxlength="160" placeholder="'+t('比如：安静一点，少走路，每隔几题就休息','Try quiet play, less walking or breaks')+'"></textarea><p class="muted">'+t('只在设备上识别短句、少走路、休息、安静、颜色这几类偏好，也可以改年龄、难度和时间。不用填写姓名或诊断。','Recognizes short clues, less walking, breaks, quiet play and color preferences, plus age, level and time. Stays here. No names or diagnoses needed.')+'</p>'+btn('apply',t('应用设置','Apply'),'prime stretch'))
}
function setResults(head,body){
 $('results').innerHTML='<div class="between"><strong role="status">'+safe(head)+'</strong>'+btn('dismiss',ico('x'),'',t('关闭','Close'))+'</div>'+body;$('results').hidden=false
}
function placeResults(list,head){
 results=list;
 setResults(head,list.map((a,j)=>btn('place-'+j,ico(a.b==='forest'?'leaf':'pin')+'<span>'+safe(label(a))+(a.meta?'<br><small>'+safe(a.meta)+'</small>':'')+'</span>','stretch')).join(''))
}
function examples(){
 shut();if(routeView)goMap();expanded=false;panel();placeResults(places.map(a=>({...a,meta:en?'':a.e})),t('选个地方试试','Pick a place'))
}
let lastSearch=0;
async function lookUp(s){
 let id=++seq;
 if(!s)return examples();
 if(recents.has(s))return placeResults(recents.get(s),t('选一个地点','Select a place'));
 if(Date.now()-lastSearch<1100){toast(t('请稍等一秒再搜索','Please wait a second'));return}
 lastSearch=Date.now();setResults(t('正在找地点…','Looking up places…'),'');
 try{
 let data=await getJSONorBytes('https://photon.komoot.io/api/?q='+encodeURIComponent(s)+'&limit=6',6500);
 if(id!==seq)return;
 let list=data.features.filter(f=>{
   const p=f?.geometry?.coordinates;
   return f?.geometry?.type==='Point'&&Array.isArray(p)&&Number.isFinite(p[0])&&Math.abs(p[0])<=180&&
     Number.isFinite(p[1])&&Math.abs(p[1])<85&&f.properties
 }).slice(0,6).map(f=>{
 const x=f.properties,p=f.geometry.coordinates.slice(0,2).reverse(),i=tagKind(x.osm_value);
 const n=[x.name,x.street,x.city,s].find(label=>typeof label==='string'&&label.trim()).slice(0,100);
 const meta=[...new Set([x.city,x.state,x.country].filter(v=>v&&v!==n))].join(', ');
 return {p,e:n,z:n,meta,b:i==='leaf'?'park':i==='anchor'?'water':'auto',chosen:i&&x.name?{z:n,e:n,i,p,k:'osm'}:null}
 });
 if(list.length){recents.set(s,list);placeResults(list,t('选一个地点','Select a place'));return}
 }catch{
  if(id!==seq)return
  return placePrompt(s,true)
 }
 setResults(t('暂时没找到地点','No result right now'),'<div class="muted">'+t('试试英文地名加城市，或输入纬度、经度。也可以直接在地图画圈。','Try a place name plus city or latitude, longitude. You can also draw on the map.')+'</div>'+btn('examples',t('打开示例','Try examples'),'soft stretch'))
}
function placePrompt(text,failed=false){
 const headline=failed?t('地点服务暂不可用','Place search unavailable'):t('确认要搜索的地名','Confirm place search');
 setResults(headline,'<p class="muted">'+t('仅把下方的公共地名发送到 Photon。请删去姓名、地址及私人需求。','Only the text below goes to Photon. Remove names, addresses and private details.')+'</p>'+
  '<input class="input" id="justplace" aria-label="'+t('公共地名','Public place name')+'" maxlength="80" autocomplete="off" value="'+safe(text.slice(0,80))+'">'+
  btn('confirmplace',t(failed?'重试搜索':'搜索这个地名',failed?'Retry search':'Search this place'),'soft stretch')+
  btn('examples',t('离线示例','Built-in examples'),'stretch'));
 const field=$('justplace');field.dataset.retry=String(failed);
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();act('confirmplace')}};
 field.focus({preventScroll:true})
}
function searchText(){
 const raw=$('query').value.trim();++seq;
 if(!raw)return examples();
 let q=raw.match(/^(?:.*@)?(-?\d{1,2}(?:\.\d+)?)\s*[,，]\s*(-?\d{1,3}(?:\.\d+)?)(?:,\d+.*)?$/);
 if(q&&Math.abs(+q[1])<85&&Math.abs(+q[2])<180)return chooseArea({p:[+q[1],+q[2]],z:'坐标选区',e:'Coordinates'});
 let {s,match,hits}=parsePlan(raw);panel();if(hits.length)toast(t('已应用 ','Applied ')+hits.join(' · '));
 if(match)return chooseArea(match);
 if(!s&&hits.length){$('results').hidden=true;$('query').value='';return}
 if(!s)return examples();
 // Never send a raw walk description or preference to a geocoder.
 // A public place is sent only after the user sees and confirms it.
 placePrompt(s)
}
function locate(){
 if(!navigator.geolocation)return toast(t('无法定位，可以搜索地名','Location unavailable. Search a place.'));
 let id=++gpsSeq;toast(t('正在定位…','Locating…'));
 navigator.geolocation.getCurrentPosition(({coords:c})=>{
 if(id!==gpsSeq||$('shell').hidden||routeView)return;
 chooseArea({z:'我的附近',e:'Nearby',p:[c.latitude,c.longitude]});toast(t('请根据实际位置调整范围','Check the loop before playing.'))
 },()=>{if(id===gpsSeq&&!$('shell').hidden&&!routeView)toast(t('未获取位置，请搜索或手动画圈','No location. Search or draw instead.'))},{enableHighAccuracy:false,timeout:8200,maximumAge:30000})
}

const catalog=Object.keys(book),badgeTypes=['leaf','house','tower','anchor','fruit','wave','chest'];
function packArea(a){
 let center=mid(a.poly),base=center.map(v=>Math.round(v*1e5)),count=Math.min(26,a.poly.length);
 let delta=Array.from({length:count},(_,j)=>a.poly[Math.floor(j*a.poly.length/count)].map((v,i)=>Math.round(v*1e5)-base[i]));
 let r=dist(center,a.poly[0]),regular=a.poly.length===48&&a.poly.every(p=>Math.abs(dist(center,p)-r)<Math.max(.35,r*.002));
 return [base,regular?Math.round(r):delta]
}
function unpackArea(src){
 const [base,d]=src;if(!Array.isArray(base)||base.length!==2||!base.every(Number.isSafeInteger))throw Error();
 let p=base.map(v=>v/1e5),poly=typeof d==='number'&&d>0&&d<100000?circle(p,d):d.map(([a,b])=>[(base[0]+a)/1e5,(base[1]+b)/1e5]);
 if(poly.length<3||poly.length>64||poly.some(([a,b])=>!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a)>85||Math.abs(b)>180))throw Error();return poly
}
function packPlan(p){
 let flags=+p.quiet+2*p.rest+4*p.shape+8*p.still+16*p.short;
 let areas=p.chapters.map((ch,i)=>[places.findIndex(v=>v.e===ch.e),biomes.indexOf(ch.b),packArea(p.areas[i])]);
 let cards=p.cards.map(c=>[catalog.indexOf(c.k),c.a,c.d+3*(c.bonus+1),c.stamp*10+badgeTypes.indexOf(c.icon),c.f?(c.f.j??[c.f.e.slice(0,68),c.f.p.map(v=>Math.round(v*1e5))]):-1]);
 let raw=JSON.stringify([p.seed,p.minutes,flags,+en,areas,cards]);
 return btoa(String.fromCharCode(...new TextEncoder().encode(raw))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function unpackPlan(text){
 if(text.length>8200)throw Error();
 let json=new TextDecoder().decode(Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0)));
 let [seed,minutes,flags,english,areas,rows]=JSON.parse(json);
 if(![seed,minutes,flags,english].every(Number.isInteger)||minutes<10||minutes>90||!Array.isArray(areas)||!areas.length||areas.length>5||!Array.isArray(rows)||rows.length<3||rows.length>10)throw Error();
 const loops=areas.map(([i,b,data])=>{
 if(!Number.isInteger(i)||!Number.isInteger(b)||!biomes[b])throw Error();
 return {z:places[i]?.z||'',e:places[i]?.e||'',poly:unpackArea(data),b:biomes[b]}
 });
 let cards=rows.map(([k,a,d,s,f])=>{
 if(![k,a,d,s].every(Number.isInteger)||!catalog[k]||!loops[a]||d<0||d>11||s<0||s>36||!badgeTypes[s%10])throw Error();
 let point=landmarks[f]||null;
 if(Array.isArray(f)){
 let [name,pair]=f;if(typeof name!=='string'||name.length>70||!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isSafeInteger)||Math.abs(pair[0])>8500000||Math.abs(pair[1])>18000000)throw Error();
 point={z:name,e:name,p:pair.map(n=>n/1e5),i:badgeTypes[s%10],k:'osm'}
 }else if(!Number.isInteger(f)||f< -1||f>=landmarks.length)throw Error();
 return {k:catalog[k],a,d:d%3,bonus:Math.floor(d/3)-1,stamp:Math.floor(s/10),icon:badgeTypes[s%10],f:point}
 });
 let chapters=loops.map((z,i)=>{let n=cards.filter(c=>c.a===i).length;if(!n)throw Error();return {...z,z:zoneNameAt(z,false),e:zoneNameAt(z,true),n,minutes:Math.round(minutes*n/cards.length),metres:0}});
 const lang=new URLSearchParams(location.search).get('lang');
 en=['en','zh'].includes(lang)?lang==='en':!!english;
 return {v:1,seed,minutes,cards,chapters,areas:loops,quiet:!!(flags&1),rest:!!(flags&2),shape:!!(flags&4),still:!!(flags&8),short:!!(flags&16)}
}
function share(){
 shareURL=location.origin+location.pathname+'#q='+packPlan(game.plan);
 modal(t('用手机接着玩','Open on a phone'),'<p class="muted">'+t('扫码或复制链接，即可从第 1 关开始。链接含圈选坐标、地点、时长和玩法偏好，请只分享给同行人。不会附上年龄、输入的备注或反馈。','Scan or copy to start at clue one. The link includes coordinates, places, duration and play preferences. Share only with your group. Ages, notes and ratings are omitted.')+'</p><div class="qrbox" id="qrbox"></div><input id="copytext" class="input" readonly aria-label="'+t('寻宝链接','Hunt link')+'" value="'+safe(shareURL)+'"><div class="actions">'+btn('copy',t('复制链接','Copy link'),'prime')+(navigator.share?btn('send',ico('share')+t('分享','Share'),'quiet'):'')+'</div><div class="muted" id="copyStatus" role="status"></div>');
 try{
 let qr=qrcode(0,shareURL.length>1650?'L':'M');qr.addData(shareURL);qr.make();
 let n=qr.getModuleCount(),cv=document.createElement('canvas'),size=5;cv.width=cv.height=(n+8)*size;cv.style.width='min(100%, 330px)';let g=cv.getContext('2d');
 g.fillStyle='white';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#092c27';
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))g.fillRect((j+4)*size,(i+4)*size,size,size);
 $('qrbox').append(cv)
 }catch{$('qrbox').textContent=t('请用链接分享这一局。','Share this hunt using the link.')}
}
function linkGame(){
 if(!location.hash.startsWith('#q='))return false;
 try{
 let p=unpackPlan(location.hash.slice(3));zones=p.areas;game=startState(p);game.shared=true;
 try{const [h,g]=JSON.parse(sessionStorage.getItem('loop.link'));if(h===location.hash&&g?.shared&&validGame(g))game=g}catch{}
 header();renderGame();return true
 }catch{return false}
}
function goMap(route=false){
 shut();routeView=route;expanded=false;mode='';
 if(route&&game)zones=game.plan.areas;
 $('play').hidden=true;$('shell').hidden=false;panel();toolbar();window.scrollTo(0,0);
 resizeMap(true);
 if(route&&game.phase!=='intro')focusBounds([zones[game.plan.cards[Math.min(game.idx,game.plan.cards.length-1)].a]]);
 if(!route&&location.hash){if(game?.shared&&game.phase!=='finish'){oldGame=game;header()}history.replaceState(null,'',location.pathname+location.search)}
}
async function make(){
 if(busy)return;
 ++seq;++gpsSeq;$('results').hidden=true;busy=true;panel();
 const current=zones;
 try{
 await gather();if(zones!==current||$('shell').hidden||mode||routeView)return;
 let p=generate();p.areas=zones.map(z=>({z:z.z,e:z.e,b:z.b,poly:z.poly}));game=startState(p);renderGame()
 }catch(e){console.error(e);toast(t('生成失败，请重新画圈','Please redraw the loop'))}
 finally{busy=false;if(!$('shell').hidden)panel()}
}
function gameActions(action,v){
 const g=game;if(!g)return;
 let c=g.plan.cards[g.idx];
 switch(action){
 case 'start':case 'arrived':g.phase='play';break;
 case 'again':game={...startState(g.plan),shared:g.shared};break;
 case 'speak':{
 let u=new SpeechSynthesisUtterance($('mission').textContent);u.lang=t('zh-CN','en-US');u.rate=.89;u.onerror=()=>toast(t('无法朗读，请检查语音设置','Voice unavailable'));speechSynthesis.speak(u);return}
 case 'hint':g.hint=!g.hint;break;
 case 'bonus':g.bonus=true;break;
 case 'ans':if(v!==0){g.wrong.push(v);break}g.done=true;break;
 case 'found':g.done=true;break;
 case 'swap':return switchTask('any');
 case 'pass':return switchTask('miss');
 case 'like':case 'hard':g.rating=action;if(!rate(c,action))toast(t('未能保存反馈','Feedback was not saved'));break;
 case 'next':g.done=false;g.rating='';g.wrong=[];g.hint=false;g.bonus=false;g.idx++;if(g.idx>=g.plan.cards.length)g.phase='lock';else if(c.a!==g.plan.cards[g.idx].a)g.phase='break';break;
 case 'retry':g.combo=[];g.badCode=false;break;
 case 'stamp':g.combo.push(v);g.badCode=false;
 if(g.combo.length===3){if(g.combo.every((x,i)=>x===g.plan.cards[i].stamp))g.phase='finish';else{g.badCode=true;g.combo=[];g.hint=true}}break;
 default:return
 }
 renderGame()
}
async function act(a){
 let [action,arg]=a.split('-'),v=Number(arg);
 if(window.speechSynthesis)window.speechSynthesis.cancel();
 if(!['place','confirmplace','examples','dismiss','lang'].includes(action)){$('results').hidden=true;seq++}
 switch(action){
 case 'guide':return guide();
 case 'close':return shut();
 case 'erase':return modal(t('本机记录','Local records'),'<p>'+t('清除本浏览器上的寻宝存档和反馈？已发出的分享链接仍然有效。','Clear local hunt progress and ratings? Previously shared links will still work.')+'</p>'+btn('eraseyes',t('清除本机记录','Clear data'),'outline stretch'));
 case 'eraseyes':{
  votes={};game=null;oldGame=null;recents.clear();historyZones=[];zones=[block(places[0])];
  $('query').value='';
  const ratings=saveLocal(voteBox,null),hunt=saveLocal(vault,null);
  let link=true;
  try{sessionStorage.removeItem('loop.link')}catch{link=false}
  shut();goMap();
  return toast(ratings&&hunt&&link?t('已清除寻宝存档与反馈','Saved hunt and ratings cleared.'):t('无法清除全部记录，请检查浏览器存储设置。','Check browser storage. Some records could not be cleared.'))
 }
 case 'lang':{
  const prompt=$('results').hidden?null:$('justplace');
  en=!en;
  const url=new URL(location.href);url.searchParams.set('lang',en?'en':'zh');
  history.replaceState(null,'',url);header();
  if(!$('play').hidden)return renderGame();
  panel();toolbar();
  if(prompt)placePrompt(prompt.value,prompt.dataset.retry==='true');
  else if(!$('results').hidden){$('results').hidden=true;++seq}
  return redraw()
 }
 case 'examples':return examples();
 case 'dismiss':seq++;$('results').hidden=true;return;
 case 'confirmplace':{
  const field=$('justplace'),text=field.value.trim();
  if(!text){field.focus();return toast(t('请填写公共地名','Enter a public place.'))}
  return lookUp(text)
 }
 case 'retrymap':return retryMap();
 case 'place':return chooseArea(results[v]);
 case 'gps':return locate();
 case 'plus':return zoom(1);
 case 'minus':return zoom(-1);
 case 'fit':return focusBounds();
 case 'draw':case 'add':return toggleMode(action);
 case 'cancel':return toggleMode('');
 case 'here':return trace([geo(V.c)]);
 case 'undo':if(historyZones.length){zones=historyZones.pop();toggleMode('');focusBounds()}return;
 case 'remove':return updateZones(zones.filter((_,i)=>i!==v));
 case 'expand':expanded=!expanded;return panel();
 case 'age':C.age=ageSet[v].slice();C.custom=false;break;
 case 'custom':C.custom=true;break;
 case 'min':C.minutes=v;break;
 case 'level':C.level=v;break;
 case 'pref':C[prefKeys[v]]=!C[prefKeys[v]];break;
 case 'bio':{let note=$('needs').value;C.b=biomes[v];more();$('needs').value=note;return}
 case 'more':return more();
 case 'apply':{let raw=$('needs').value.trim(),{hits}=parsePlan(raw);shut();toast(raw?(hits.length?t('已识别 ','Applied ')+hits.join(' · '):t('未识别新需求，请用现有选项','No match. Use the preset options.')):tx(biomeNames[biomes.indexOf(C.b)]));break}
 case 'make':return make();
 case 'route':return goMap(true);
 case 'backgame':routeView=false;return renderGame();
 case 'home':return goMap();
 case 'resume':if(oldGame){game=oldGame;if(game.shared)history.replaceState(null,'',location.pathname+location.search+'#q='+packPlan(game.plan));return renderGame()}return;
 case 'share':return share();
 case 'copy':{
  const status=$('copyStatus'),field=$('copytext');
  try{await navigator.clipboard.writeText(shareURL);status.textContent=t('链接已复制','Link copied')}
  catch{if(field.isConnected&&holder.open){field.select();status.textContent=t('请长按复制上方链接','Select and copy the link')}}
  return
 }
 case 'send':try{await navigator.share({title:t('圈圈寻宝','LoopQuest'),url:shareURL})}catch{}return;
 default:return gameActions(action,v)
 }
 panel()
}
// Boot
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');
 if(el&&!el.disabled)act(el.dataset.act);
 else if(!e.target.closest('#searchWrap')){$('results').hidden=true;++seq}
});
document.addEventListener('change',e=>{
 if(!['young','old'].includes(e.target.id))return;
 let a=+$('young').value,b=+$('old').value;
 if(a>b){if(e.target.id==='young')b=a;else a=b}C.age=[a,b];panel()
});
$('search').addEventListener('submit',e=>{e.preventDefault();$('query').blur();searchText()});
$('query').addEventListener('focus',()=>{if(!$('query').value&&innerHeight>440)examples()});
$('query').addEventListener('input',()=>{$('results').hidden=true;seq++});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!holder.open){++seq;$('results').hidden=true;if(mode)toggleMode('');if(expanded){expanded=false;panel()}}});
window.addEventListener('hashchange',()=>{if(!linkGame())goMap()});
connectMap();
if(!linkGame()){
 const bad=location.hash.startsWith('#q=');
 goMap();
 if(bad)toast(t('分享链接不完整，请重新扫码','Invalid hunt link. Scan again.'));
 else if(brokenGame)toast(t('上局存档不可用。可开启新一局。','Previous hunt unavailable. Start a new one.'))
}
