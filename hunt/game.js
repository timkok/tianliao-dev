'use strict';
// Each observation has three levels. A bar separates Chinese and English.
const book={
pine:['水果暗号|Fruit in disguise','哪种水果长在喷泉上？|What fruit is hiding on top of the fountain?','找到喷泉上有叶子王冠、身上有斜格纹的主角。它是什么水果？|Find the fruit with a leafy crown and a diamond coat. What is it?','找出喷泉上两组方向相反的斜纹。用它们相交的图案和顶部轮廓判断是哪种水果。|Spot two sets of slanted lines on the fountain. Use their pattern and the outline above them to identify a fruit.','从远处看最顶端的尖叶。|Look for the spiky leaves at the very top.',['菠萝|Pineapple','草莓|Strawberry','梨|Pear']],
pier:['伸进海里的街|A street over water','站在公园里，指一指伸向水面的长码头。|Stay in the park and point to a long deck over the water.','从岸上找两条平行的栏杆。哪一头看起来更窄？|From dry land, find two parallel rails. Which end looks narrower?','从公园里观察码头，给同伴解释为什么两边看起来越走越近。哪种现象在起作用？|Look at the pier from the park. What makes its parallel edges appear to come together?','用两根平行的手指和远处的栏杆比一比。|Compare two parallel fingers with the distant rails.',null,[['远端|Far end','近端|Near end'],['透视|Perspective','回声|Echo','浮力|Buoyancy']]],
exchange:['老楼的另一半|Half a building','从人行道看这座老楼，找到两扇相像的窗。|From the sidewalk, find a matching pair of windows.','把正面想成一本摊开的书。指出两边成对的细节。|Imagine the front is an open book. Point out two features that match on either side.','给老楼找一条对称轴。说出两处支持证据，再找一样让对称失效的东西。|Find a line of symmetry. Show two matches and one detail that breaks it.','先找正门或屋顶中点，再往左右看。|Start at the entrance or roof center and look left and right.'],
rainbow:['排屋侦探|House detectives','找两栋挨在一起、门不一样的房子。|Find two neighboring houses with different doors.','找出相邻两栋房子的分界。不看门牌，你靠什么分辨？|Spot a boundary between neighboring houses. What gives it away without house numbers?','屋檐、窗户、落水管，选两样判断房子的分界。两条线索都指向同一处吗？|Use two clues such as windows, rooflines or drainpipes to find a boundary. Do they agree?','在同一侧人行道看屋顶高度或窗距的变化。|Stay on your sidewalk. Look for a change in roof height or window spacing.'],
forsyth:['叠起来的水花|A stack of water','找找喷泉上一个像盘子的形状。|Find a shape like a plate on the fountain.','用手势模仿大盘和小盘。哪一个离地面更近？|Show the sizes of two bowls with your hands. Which one sits lower?','如果喷泉停水，看形状推测水从上到下的路径。哪一层要接住更多的水？为什么？|Trace a drop’s path down the fountain, even if it is off. Which bowl needs to catch more water, and why?','从侧面看每层边缘伸出去多远。|Look at how far the edges reach on each level.'],
stage:['露天舞台|Show time','从小路上指一指，哪里是表演的位置？|From a path, point out where a performer would stand.','想象一场演出。哪里适合观众？选一个视线好的地方。|Imagine a show here. Point to a good view for the audience.','只看建筑，提出两条证据证明它适合演出。哪条证据最强？|Give two visual clues that this place was made for performances. Which is stronger?','找开阔的前方和有遮挡的后方。|Look for an open front and a covered back.'],
statue:['仰望石柱|Stone in the sky','找一座比人高很多的纪念碑。|Point to a monument taller than a person.','找出纪念碑底部和顶部最不一样的形状。|Compare the shapes at the base and top of the monument.','用附近可见物作尺子估计纪念碑有多高。参照物远近会怎样影响估计？|Use a nearby object to estimate the monument’s height. How could distance distort your estimate?','把底部、柱身和顶部当作三块积木。|Imagine the base, shaft and top as three blocks.'],
facade:['窗户节拍|Window beats','从公共人行道指一扇带边框的窗。|From the public sidewalk, point to a framed window.','找一个重复的窗户图案，用手指在空中画出来。|Find a window pattern that repeats. Trace it in the air.','不数完全部窗户，先按行和列估算正面窗户数，再核对。哪里不能直接相乘？|Estimate the number of front windows by rows and columns, then check. Where does multiplication fail?','只看建筑外面，门的位置可能打断规律。|Look at the exterior only. A door may interrupt the pattern.'],
portal:['雨林的屋顶|A roof of leaves','从开放步道往上看，找一片像小伞的叶子。|From an open path, find a leaf shaped like an umbrella.','看看头顶和脚边各一片叶子。哪一片更容易把水引向叶尖？|Compare a high and a low leaf. Which shape might guide rain to its tip?','找两种不同的叶尖，预测哪一种排水更快。指出一个可能让预测失效的条件。|Find two different leaf tips. Predict which sheds water faster and name one condition that could change the result.','看叶尖的长度、朝向和叶面的倾斜程度，不用碰。|Compare tips, angles and slopes without touching.'],
water:['水面画家|Water painter','在远处的水面上找到一道亮纹或暗纹。|Find a bright or dark streak on distant water.','从安全处找一个倒影。它的边缘跟原物哪里不一样？|From a safe spot find a reflection. How do its edges differ from the object?','找两块反光不同的水面。用波纹和光线提出解释，指出还有什么可能。|Compare two reflections. Explain the difference using ripples and light, then give another possible cause.','留在步道上，远看平静和有波纹的部分。|Stay on the path. Compare calm water with ripples.'],
ship:['港口密码|Harbor code','远远找一艘船或一个船的图案。|Spot a distant boat or a picture of one.','找到像船头的尖形。你能猜出它的方向吗？|Find a pointed bow. Which way is the boat facing?','辨认一个跟航行有关的设施，用形状推断用途。再说一种别的可能。|Identify something used for boating and infer its purpose from its shape. Suggest another use.','看码头、远处的船影或公共标牌。|Check a distant pier, a silhouette or a public sign.'],
tree:['分叉密信|Branch code','找一根长得像字母 Y 的树枝。|Find a branch shaped like a Y.','找一个大 Y，再找一个藏在上面的小 Y。|Find a large Y in a tree, then a smaller Y growing on it.','若每枝都一分为二，连续分三次会有几个枝头？再看一棵真树，找个例外。|If a branch splits in two three times, how many tips result? Spot a real branch that breaks the rule.','从一个枝头开始，每次把数量翻倍。|Start with one tip and double it at each split.',null,[null,['8|8','6|6','9|9']]],
leaf:['叶子指纹|Leaf fingerprints','找到一片边缘光滑或有小齿的叶子。|Spot a leaf with a smooth or toothed edge.','只用眼睛找两片轮廓不同的叶子，说说差别。|Find two different leaf outlines using only your eyes. How do they differ?','选三种叶形，用两个可以回答“是或否”的问题把它们区分开。|Choose three leaf shapes. Invent two yes-or-no questions that distinguish them.','先看边缘，再看长宽或尖端。|Check the edge, then the proportions or tip.'],
canopy:['天空拼图|Pieces of sky','找一个能看到天空的树叶空隙。|Find a gap in the leaves where you can see sky.','用手指框出一小块树冠。里面是树叶多，还是天空多？|Frame a small patch of treetop with your fingers. Is there more sky or leaf?','把手指框分成四格。估计树冠遮住几成天空，换个方向再比一次。|Divide your finger frame into quarters. Estimate canopy coverage. Compare with a second view.','看树叶之间的空白，避开太阳。|Look at gaps, away from the sun.'],
roots:['森林楼层|Forest floors','找一株比旁边的树矮很多的植物。|Find a plant much shorter than a nearby tree.','找高、中、低三层植物，哪层留下的空隙最多？|Spot three layers of plants. Which one has the most gaps?','找出两种争取光的生长方式。哪种证据能区分“向上爬”和“自己长高”？|Find two ways plants reach light. How can you distinguish a climber from a self-supporting plant?','从步道上看树干旁的小植物。|Look near trunks from the path.'],
rain:['一滴雨的旅行|One raindrop','指一指雨会停在哪儿。|Point to a place where rain might collect.','想象一滴雨，沿着能看到的坡度，它会流向哪边？|Imagine a drop of rain. Follow the visible slope. Where might it go?','找一个可能积水、一个不易积水的地方，分别给出地形或材质证据。|Compare a place that might hold rain with one that might drain it. Give evidence from slope or material.','凹下去的地方和有小孔的表面有什么不同？|Compare a hollow with a porous surface.'],
seat:['休息站设计师|The resting spot','指一指适合大人和小孩休息的地方。|Point to a place for a family to rest.','选一个休息点，找两个让它舒服的细节。|Pick a resting spot and find two details that make it comfortable.','选两个休息点。从遮挡和视野两方面比较，哪个更适合雨天？|Compare two resting spots for shelter and visibility. Which is better on a rainy day?','可以看树荫、屋檐或长椅。|Look for shade, shelter or a bench.'],
sign:['不会说话的向导|A silent guide','找一块带图案的公共标牌。|Find a public sign with a picture.','不读字，只看图猜一个标志的意思。|Ignore the words and guess what a symbol means.','找一个没有文字也能懂的标志。给它设计一个可能被误解的版本，解释差别。|Find a wordless sign. Design a version someone could misunderstand. What did you change?','看看箭头、圆圈、线条和小图。|Look for arrows, circles, lines or pictograms.'],
number:['数字特工|Number detective','在公共标牌上找一个数字。|Spot a number on a public sign.','在路牌或说明牌上找两个数字，用手比出它们的差。|Find two digits on public signs. Show their difference on your fingers.','用看到的三个数字拼出最大和最小的三位数。它们的差一定是 9 的倍数吗？|Make the biggest and smallest three-digit numbers from three digits you see. Is their difference a multiple of 9?','别用车牌。换顺序时，各位数字加起来的和会变吗？|Skip license plates. Does reordering digits change their sum?'],
door:['门面线索|Door detectives','找一扇有弧线的门或窗。|Find a door or window with a curved part.','找一处门窗上重复的图案，用手指在空中画一遍。|Trace a repeated door or window pattern in the air.','选两扇门，推断哪扇更常被使用。寻找支持和反对证据。|Compare two doors. Which might be used more? Find a clue for and against your guess.','留在人行道，看轮廓、把手或门槛。|Stay on the sidewalk. Inspect outlines, handles or thresholds.'],
building:['建筑师的秘密|The builder’s secret','找一处房顶或柱子。|Find a roof or column.','找到一个撑住上面东西的结构。说说它托住了什么。|Find a support and point to what it holds up.','从外面看，找一处承重结构和一处装饰。怎样只用肉眼验证猜想？|Find a support and a decoration from outside. What visual evidence helps tell them apart?','看看柱子、横梁、拱门和雕刻。|Look at columns, beams, arches or carvings.'],
sound:['耳朵雷达|Sound radar','听一听，指出一个声音的方向。|Listen and point toward one sound.','停下脚步，找一个近处和一个远处的声音。|Pause and distinguish one nearby and one distant sound.','听两种声音，用重复间隔推断来源。它们的节奏有什么区别？|Compare two sounds. Use intervals to infer their sources. How do their rhythms differ?','安静站好，眼睛保持睁开。|Pause with your eyes open.'],
color:['同色搭档|Color twins','找两件颜色相像的东西。|Find two things of a similar color.','找一样自然物和一样人造物，它们的颜色很接近。|Match the color of something natural with something made.','找同一种材料在明暗处的颜色差异。用旁边的参照物验证是不是光线造成的。|Find the same material in light and shade. Use a nearby reference to test whether light changes its color.','可以从地面和远处的招牌开始看。|Try the ground or a distant sign.'],
shapes:['圆形逃跑了|Runaway circles','找一个圆形。|Find a circle.','在两种不同的物品上各找一个圆。|Find a circle on each of two different objects.','找一个从这里看像椭圆的圆。解释为什么，并用手势模拟视角变化。|Find a circle that looks oval from here. Explain why and model a different viewing angle with your hands.','看看轮廓、路面和装饰。|Check outlines, paving and details.'],
pattern:['规律猎人|Pattern hunter','找一个出现两次的图案。|Find a shape that appears twice.','找三次重复的细节，猜猜下一次会出现在哪里。|Find three repetitions. Predict where the next one will be.','找一个看似规律的序列，指出最小重复单元和一处例外。|Find a pattern. Identify its smallest repeated unit and one exception.','可以看栏杆、叶子或铺路材料。|Look at railings, leaves or paving.'],
shadow:['光影戏法|Light tricks','指出一个亮处和一个暗处。|Point to something light and something dark.','找一片阴影或反光，再指出它的来源。|Spot a shadow or reflection and point to its source.','选一处亮暗分界。预测光源换个方向会怎样，给出理由。|Choose an edge between light and shade. Predict what happens if the light moves. Explain.','看地面和物体的侧面，别直视太阳。|Look at the ground or sides of objects, away from the sun.'],
texture:['不碰也知道|Eyes only','找一样看起来粗糙的东西。|Find something that looks rough.','不摸它，找一处光滑和一处粗糙的表面。|Find one smooth and one rough surface without touching.','找两种材质，预测哪种更容易留下痕迹，说出已经看见的证据。|Compare two materials. Which would show wear first? Cite a visible clue.','可以看小裂纹、凹凸和光泽。|Look at cracks, bumps and shine.'],
motion:['谁在动|Who moved?','指一样正在动的东西。|Point to something moving.','找一个会动和一个不动的物体，做出它们的样子。|Find a moving thing and a still thing. Mimic each one.','观察一种运动，预测它接下来如何变化。等一会儿再核对。|Watch something move. Predict what it will do next, then check.','找树叶、云或旗子，也可以动动手指。|Try leaves, clouds, flags or your own fingers.'],
memory:['消失的细节|The missing detail','看一个东西，再移开视线，说出一个细节。|Look at an object, look away and name one detail.','选一样东西，观察后看向同伴。说出两个细节，再核对。|Study one object, face your partner and recall two details. Then check.','观察一处景物。转向同伴，说出三个真细节和一个假细节，让同伴猜。|Study a scene. Face a partner. Give three true details and one false one. Can they spot the fake?','只选小范围。不想说话就用手比。|Choose a small area. You can use gestures.'],
scale:['手指尺|Finger ruler','找一样看起来比手指长的东西。|Find something that looks longer than your finger.','伸出手指比一比，能挡住哪个远处的东西？|Hold up one finger. What distant object does it cover?','找一个能用拇指挡住的远处大物体。保持原地，手臂弯曲时它看起来会怎样？|Cover a distant object with your thumb. Stay still. How does the view change as you bend your arm?','看拇指和眼睛之间的距离。|Notice the distance between your thumb and eyes.']
};
const general=['shapes','pattern','shadow','texture','motion','scale','memory','sound','color','rain','seat'];
const decks={town:['building','door','sign','number','pattern','seat','texture'],park:['tree','leaf','seat','canopy','sign','roots','sound'],forest:['leaf','canopy','tree','roots','rain','sound','texture'],water:['ship','water','seat','sign','shadow','pattern'],auto:[]};
const types={fruit:'pine',wave:'water',leaf:'tree',anchor:'ship',tower:'building',house:'facade'};
const universal={leaf:'leaf',tree:'leaf',canopy:'leaf',roots:'leaf',water:'wave',rain:'wave',ship:'anchor',seat:'house',building:'tower',door:'house',sign:'house',number:'tower'};

const tr=line=>{let parts=line.split('|');return parts[+en]||parts[0]};
const vault='lq.hunt.v1',voteBox='lq.notes.v1';
function readLocal(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function saveLocal(key,value){try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
let votes=readLocal(voteBox)||{},oldGame=readLocal(vault),savedOK=true;
// Older saved games and shared tabs can outlive a release. Check the state
// before offering resume, and leave unrecognized records alone until play.
function validGame(g){
 const p=g?.plan,coord=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&Math.abs(v[0])<=85&&Math.abs(v[1])<=180;
 return p?.v===1&&Number.isSafeInteger(p.seed)&&Number.isInteger(p.minutes)&&p.minutes>=10&&p.minutes<=90&&
  Array.isArray(p.cards)&&p.cards.length>=3&&p.cards.length<=10&&
  Array.isArray(p.chapters)&&p.chapters.length>=1&&p.chapters.length<=5&&p.chapters.every(c=>c&&biomes.includes(c.b)&&Number.isInteger(c.minutes))&&
  Array.isArray(p.areas)&&p.areas.length===p.chapters.length&&p.areas.every(a=>Array.isArray(a?.poly)&&a.poly.length>=3&&a.poly.length<=130&&a.poly.every(coord))&&
  p.cards.every(c=>c&&Object.hasOwn(book,c.k)&&[0,1,2].includes(c.d)&&[-1,0,1,2].includes(c.bonus)&&
   Number.isInteger(c.a)&&!!p.chapters[c.a]&&[0,1,2,3].includes(c.stamp)&&(!c.f||(coord(c.f.p)&&typeof c.f.e==='string')))&&
  Number.isInteger(g.idx)&&g.idx>=0&&(['lock','finish'].includes(g.phase)?g.idx===p.cards.length:
   ['intro','play','break'].includes(g.phase)&&g.idx<p.cards.length)&&
  Array.isArray(g.log)&&Array.isArray(g.wrong)&&Array.isArray(g.combo)&&g.combo.every(n=>[0,1,2,3].includes(n))
}
const brokenGame=oldGame!==null&&!validGame(oldGame);
if(brokenGame)oldGame=null;
if(typeof votes!=='object'||Array.isArray(votes))votes={};
function voteKey(c){return c.k+(c.f?'@'+c.f.p.map(n=>n.toFixed(4)).join(','):'')}
function rate(c,v){votes[voteKey(c)]=v;let a=Object.entries(votes);if(a.length>200)votes=Object.fromEntries(a.slice(-200));return saveLocal(voteBox,votes)}
function countCards(){return Math.max(3,zones.length,Math.min(10,Math.round(C.minutes/(C.rest?8:6))+1))}
function infer(z,list){
 if(C.b!=='auto')return C.b;
 if(z.b&&z.b!=='auto')return z.b;
 let names=z.z+' '+z.e;
 if(/forest|wood|trail|雨林|森林/i.test(names))return 'forest';
 if(/park|garden|公园|花园/i.test(names))return 'park';
 if(/river|coast|beach|port\b|waterfront|海|湖|江|港/i.test(names))return 'water';
 let counts={water:0,park:0,town:0};
 for(const v of list)counts[v.i==='leaf'?'park':/wave|anchor/.test(v.i)?'water':'town']++;
 return list.length?Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0]:'auto'
}
const noteFilter=(k,p)=>!(p.quiet&&k==='sound'||p.shape&&k==='color');
function generate(seed=Math.floor(Math.random()*1e9)){
 const rand=rng(seed),cards=[],N=countCards(),chapters=[],votesOn=Object.keys(votes).length>0;
 let used=new Set();
 for(let [a,z] of zones.entries()){
 let n=Math.floor(N/zones.length)+(a<N%zones.length?1:0),remaining=C.minutes*n/N,origin=mid(z.poly),candidates=pointsIn(z);
 const b=infer(z,candidates);
 candidates=candidates.filter(f=>votes[voteKey({k:book[f.k]?f.k:types[f.i],f})]!=='miss');
 let path=[],metres=0,cur=origin,budget=C.still?0:remaining*(C.rest?13:C.age[0]<8?17:23);
 let large=dist(...bbox(z.poly))>3000;
 while(candidates.length&&path.length<Math.max(1,n-1)){
 candidates.sort((a,b)=>dist(cur,a.p)-dist(cur,b.p)+(a.j==null?75:0)-(b.j==null?75:0));
 let f=candidates.shift(),d=dist(cur,f.p);
 if(!path.length&&(d>Math.max(110,budget*.75)&&!z.chosen||C.still&&d>90))continue;
 if(path.length&&(C.still||d>Math.min(440,budget-metres)))continue;
 if(path.length){
 let ok=[.1,.3,.5,.7,.9].every(s=>inside([cur[0]+s*(f.p[0]-cur[0]),cur[1]+s*(f.p[1]-cur[1])],z.poly));if(!ok)continue;
 metres+=d
 }
 path.push(f);cur=f.p
 }
 let keys=[...new Set([...decks[b],...general])].filter(k=>noteFilter(k,C));
 function score(k){return(used.has(k)?8:0)+(votes[k]==='miss'?20:votes[k]==='like'?-1.5:0)+(decks[b].includes(k)?0:1.2)}
 keys=shuffle(keys,rand).sort((x,y)=>score(x)-score(y));
 const ch={z:zoneNameAt(z,false),e:zoneNameAt(z,true),b,metres:Math.round(metres),large,n,minutes:Math.round(remaining),anchor:origin};
 chapters.push(ch);
 let local=new Set();
 for(let i=0;i<n;i++){
 let f=path[i]||null,k=f?(book[f.k]?f.k:types[f.i]):null;
 if(!k||local.has(k))k=keys.find(q=>!local.has(q)&&!used.has(q)&&votes[q]!=='miss')||keys.find(q=>!local.has(q)&&votes[q]!=='miss')||keys.find(q=>!local.has(q))||'memory';
 used.add(k);local.add(k);
 let c={k,f,a};
 const wide=C.age[1]-C.age[0]>=4,young=C.age[1]<=7,old=C.age[0]>=12;
 c.d=clamp(C.level+(old&&i%2===0&&C.level===1?1:young&&C.level===1?-1:0)-(votes[voteKey(c)]==='hard'?1:0),0,2);
 c.bonus=wide&&c.d<2?2:-1;
 if(wide&&c.d===2){c.d=1;c.bonus=2}
 if(C.short){if(c.d>0)c.bonus=c.d;c.d=0}
 c.icon=f?.i||universal[k]||(['leaf','house','tower','anchor'][Math.floor(rand()*4)]);
 c.stamp=Math.floor(rand()*4);
 cards.push(c)
 }
 }
 if(cards.slice(0,3).every(c=>c.stamp===cards[0].stamp))cards[2].stamp=(cards[0].stamp+1)%4;
 return {v:1,seed,cards,chapters,minutes:C.minutes,quiet:C.quiet,still:C.still,rest:C.rest,shape:C.shape,short:C.short,adapt:votesOn}
}
function zoneNameAt(z,english){return (english?z.e:z.z)||(english?'Your loop':'自选区域')}
function startState(plan){return {plan,idx:0,phase:'intro',done:false,hint:false,bonus:false,wrong:[],rating:'',combo:[],swaps:0,log:[],badCode:false,rested:false}}
function gameTitle(p){return p.chapters.length>1?p.chapters.length+t(' 区寻宝','-area hunt'):label(p.chapters[0])}
function gameCount(n){return n+t(' 关',' clues')}
function switchTask(reason){
 let g=game,p=g.plan,c=p.cards[g.idx],keys=[...new Set([...general,...decks[p.chapters[c.a].b]])].filter(k=>k!==c.k&&noteFilter(k,p)&&!p.cards.some(v=>v.k===k));
 g.log.push(c.k);let k=keys.find(k=>!g.log.includes(k)&&votes[k]!=='miss')||keys.find(k=>!g.log.includes(k))||keys[0]||'memory';
 if(reason==='miss')rate(c,'miss');
 g.swaps++;p.cards[g.idx]={...c,k,d:reason==='easy'?0:c.d,f:null,icon:universal[k]||'leaf',bonus:-1};
 g.done=false;g.hint=false;g.bonus=false;g.wrong=[];g.rating='';renderGame()
}
const stamps=['leaf','star','anchor','key'],stampNames=[['树叶','Leaf'],['星星','Star'],['船锚','Anchor'],['钥匙','Key']];
function stamp(i){return '<span class="stamp yes" role="img" aria-label="'+tx(stampNames[i])+'">'+ico(stamps[i])+'</span>'}
function summary(p,full=true){
 let html='',counter=0;
 for(let [a,ch] of p.chapters.entries()){
 let cards=p.cards.filter(c=>c.a===a);
 if(p.chapters.length>1)html+='<div class="chapter">'+positionName(a)+' · '+safe(label(ch))+' · '+timeName(ch.minutes)+'</div>';
 let localCount=0;
 for(let c of cards){
 counter++;
 if(!c.f){localCount++;continue}
 html+='<div class="leg"><i>'+counter+'</i><div><strong>'+safe(label(c.f))+'</strong><small>'+tr(book[c.k][0])+'</small></div></div>'
 }
 if(localCount)html+='<div class="leg"><i>'+ico('bin')+'</i><div><strong>'+localCount+t(' 道现场观察题',' field observations')+'</strong><small>'+(!cards.some(v=>v.f)?t('本圈未选定具体地标，选安全位置就能玩。','No set landmark. Play from a safe spot in the loop.'):t('在同一片区域，随走随玩。','Explore at your own pace within this area.'))+'</small></div></div>';
 if(full&&ch.large)html+='<div class="muted">'+t('范围较大，集中在圈内一小片玩。','Large loop. Play in one small part of it.')+'</div>'
 }
 return '<div class="legs">'+html+'</div>'
}
function intro(p){
 let n=p.cards.length,legs=p.chapters.length,metres=p.chapters.reduce((a,c)=>a+c.metres,0);
 let h='<div class="location"><div><div class="kicker">'+ico('time')+timeName(p.minutes)+' · '+gameCount(n)+'</div><h1>'+safe(gameTitle(p))+'</h1></div><div class="spot">'+fox+'</div></div>';
 h+='<p>'+t('帮小狐收集印章，用前三枚打开宝箱。','Collect stamps with Pip. The first three unlock the chest.')+'</p>';
 h+=btn('start',ico('flag')+t('开始寻宝','Start hunt'),'prime stretch')+'<div class="actions">'+btn('share',ico('share')+t('发到手机','Share hunt'))+btn('route',ico('map')+t('看地图','View map'))+'</div>';
 h+=summary(p);
 let note=[legs>1?t('各区单独玩，换区交通时间另算。','Play areas separately. Travel between them is extra.'):null,metres?t('各段地标直线距离合计约 ','Straight-line distance between stops totals about ')+metres+t(' 米，实际步行可能更长。',' m. Actual walking may be longer.'):null,p.still?t('少走路。每个区最多选一处地标。','Less walking. At most one landmark per area.'):null,p.adapt?t('已参考这台设备上的往期反馈。','Adapted using feedback on this device.'):null].filter(Boolean).join(' ');
 return h+(note?'<p class="muted">'+note+'</p>':'')+'<div class="tip">'+t('跟大人一起玩，停下再看屏幕。观察点仅供参考，实际路线、开放情况和无障碍条件请现场确认。过街、临水或不方便时，直接换题。','Play with an adult. Stop before reading. Check access and paths on site. Skip anything that involves crossing a road, approaching water or taking a risk.')+'</div>'
}
function taskMarkup(g){
 const p=g.plan,c=p.cards[g.idx],q=book[c.k],ch=p.chapters[c.a],d=c.d;
 let h='<div class="cardPlace"><div>'+safe(c.f?(c.k==='pine'&&!g.done?t('海滨公园 · 找喷泉','Waterfront Park · Find a fountain'):label(c.f)):label(ch))+'</div>'+btn('route',ico('map'),'',t('看范围','See map'))+'</div>';
 h+='<div class="stamps">'+p.cards.map((v,j)=>j<g.idx||j===g.idx&&g.done?stamp(v.stamp):'<span class="stamp '+(j===g.idx?'now':'')+'">'+(j+1)+'</span>').join('')+'</div>';
 if(g.done){
 let s=c.stamp;
 h+='<div class="center"><div class="scene">'+(c.k==='pine'?picture('fruit'):fox)+'</div><div class="kicker">'+ico(stamps[s])+tx(stampNames[s])+t('印章到手！',' stamp earned!')+'</div><h1>'+t('找到了！','Nice find!')+'</h1></div>';
 if(g.idx<3)h+='<p class="tip center">'+t('记住这枚印章，它是第','Remember this stamp. It goes in slot ')+(g.idx+1)+t(' 位密码。',' of the lock.')+'</p>';
 if(p.rest&&(g.idx+1)%2===0&&g.idx+1<p.cards.length)h+='<p class="muted">'+t('休息一下，准备好再继续。','Take a break. Continue when ready.')+'</p>';
 h+=btn('next',g.idx+1===p.cards.length?t('去开宝箱','Try the lock'):t('下一关','Next clue'),'prime stretch');
 h+='<div class="safe">'+t('这道题怎么样？可不选','How was this clue? Optional')+'</div><div class="actions">'+btn('like',ico(g.rating==='like'?'ok':'heart')+t('喜欢','Loved it'),g.rating==='like'?'quiet':'')+btn('hard',(g.rating==='hard'?ico('ok'):'')+t('太难','Too hard'),g.rating==='hard'?'quiet':'')+'</div>';
 return h
 }
 h+='<div class="scene">'+picture(c.k==='pine'?'wave':c.icon)+'</div>';
 h+='<div class="between"><h1>'+tr(q[0])+'</h1>'+(!p.quiet&&'speechSynthesis' in window?btn('speak',ico('sound'),'soft',t('朗读','Read aloud')):'')+'</div>';
 h+='<p class="mission" id="mission">'+tr(q[d+1])+'</p>';
 if(c.bonus>0)h+=g.bonus?'<div class="tip">'+t('加分挑战 · ','Bonus · ')+tr(q[c.bonus+1])+'</div>':btn('bonus',ico('level')+t('再难一点','Bonus challenge'),'soft');
 if(g.hint)h+='<div class="hint">'+tr(q[4])+'</div>';
 const opts=q[5]||q[6]?.[d-1];
 if(opts){
 let order=shuffle(opts.map((_,i)=>i),rng(p.seed+g.idx));
 h+='<div class="stack">'+order.map((j,i)=>btn('ans-'+j,'<i>'+String.fromCharCode(65+i)+'</i>'+tr(opts[j]),'outline','',g.wrong.includes(j)?'disabled':'')).join('')+'</div>';
 if(g.wrong.length)h+='<p role="status" class="muted">'+t('再观察一下，可以打开提示。','Look once more. Try a hint.')+'</p>'
 }else h+=btn('found',ico('ok')+t('我找到了','I found it'),'prime stretch');
 h+='<div class="actions">'+btn('hint',ico('bulb')+(g.hint?t('收起','Hide'):t('提示','Hint')))+btn('swap',t('换一道','Swap'))+btn('pass',t('没找到','Missing'))+'</div>';
 return h
}
function lockScreen(g){
 let h='<div class="center"><div class="scene">'+picture('chest')+'</div><h1>'+t('宝箱的密码','The secret code')+'</h1><p>'+t('按顺序点出最先收集的三枚印章。','Tap the first three stamps you earned, in order.')+'</p></div>';
 h+='<div class="stamps" style="margin-top:24px">'+[0,1,2].map(i=>g.combo.length>i?stamp(g.combo[i]):'<span class="stamp">'+(i+1)+'</span>').join('')+'</div>';
 if(g.badCode)h+='<p class="center muted" role="status">'+t('顺序差一点，再试一次。','Nearly! Try a different order.')+'</p>';
 h+='<div class="stash">'+stamps.map((v,i)=>btn('stamp-'+i,ico(v),'',tx(stampNames[i]))).join('')+'</div>';
 h+='<div class="actions">'+btn('retry',t('清空','Reset'))+btn('hint',t('看印章册','Stamp book'))+'</div>';
 if(g.hint)h+='<div class="hint"><div class="stamps" style="margin:0">'+g.plan.cards.slice(0,3).map(c=>stamp(c.stamp)).join('')+'</div></div>';
 return h
}
function renderGame(){
 const g=game,p=g.plan;
 if(!g.shared){oldGame=g;savedOK=saveLocal(vault,g)}else{try{sessionStorage.setItem('loop.link',JSON.stringify([location.hash,g]));savedOK=true}catch{savedOK=false}}
 $('shell').hidden=true;$('play').hidden=false;$('toast').hidden=true;
 let h='<div class="game"><div class="topline">'+btn('home',ico('map')+t('地图','Map'))+'<strong>'+ (g.phase==='play'?(g.idx+1)+' / '+p.cards.length:t('圈圈寻宝','LoopQuest'))+'</strong>'+btn('lang',en?'中文':'EN')+'</div><div class="stage">';
 if(g.phase==='intro')h+=intro(p);
 else if(g.phase==='play')h+=taskMarkup(g);
 else if(g.phase==='lock')h+=lockScreen(g);
 else if(g.phase==='break'){
 let ch=p.chapters[p.cards[g.idx].a];
 h+='<div class="center"><div class="scene">'+fox+'</div><p>'+t('上一片区域完成啦','Area complete')+'</p><h1>'+safe(label(ch))+'</h1></div><p class="tip">'+t('这里是另一个区域。先收起手机，由大人安排交通。到达后再继续，不要跟着直线走。','This is a separate area. Put the phone away. An adult should plan travel. Continue only after arrival.')+'</p>'+btn('arrived',t('已安全到达，继续','We’re here. Continue'),'prime stretch')+btn('route',ico('map')+t('查看下一区','See next area'),'soft stretch')
 }else{
 h+='<div class="center"><div class="scene">'+fox+'</div><div class="kicker">'+ico('star')+t('宝箱打开了','Treasure unlocked')+'</div><h1>'+t('你是寻宝达人！','Master explorer!')+'</h1><p>'+safe(gameTitle(p))+' · '+gameCount(p.cards.length)+'</p><div class="stamps">'+p.cards.map(c=>stamp(c.stamp)).join('')+'</div><p class="tip">'+t('最后的小礼物，轮流说出今天最想带回家的一个发现。','One last gift. Take turns sharing the discovery you want to remember.')+'</p></div>'+btn('again',t('再玩一次','Play again'),'prime stretch')+'<div class="actions">'+btn('home',t('另画一圈','New loop'))+btn('share',ico('share')+t('分享这一局','Share hunt'))+'</div>'
 }
 h+='</div><div class="safe">'+ico('heart')+(!savedOK?t('浏览器未允许存档，请保持页面打开。','Saving unavailable. Keep this page open.'):t('停下再看屏幕，跟大人一起走。','Stop to read. Stay with your adult.'))+'</div></div>';
 const oldAction=document.activeElement?.dataset.act;
 $('play').innerHTML=h;
 const current=$('play').querySelector('h1');current.tabIndex=-1;
 const target=['lang','hint','like','hard','swap','pass'].includes(oldAction)?$('play').querySelector('[data-act="'+oldAction+'"]'):null;
 (target||current).focus({preventScroll:true});
 if(!target)window.scrollTo(0,0)
}
