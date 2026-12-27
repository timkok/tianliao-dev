// Optional artwork exporter. Not imported by the site. The only input is the site's own fox.
// Rendering needs Inkscape 1.4, Liberation Sans and Noto Sans CJK SC (regular and bold).
import { execFileSync } from 'node:child_process'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const dest = new URL('../cards/', import.meta.url)
const fox = (await readFile(new URL('../hunt/fox.svg', import.meta.url), 'utf8'))
  .trim().replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
if (/<(image|script|foreignObject)|href\s*=/i.test(fox)) throw Error('Expected the local path-only mascot')
const square = (x,y,w,h,fill,rx=0) =>
  '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"/>'
const line = (x,y,end,color) => '<path d="M'+x+' '+y+'H'+end+'" stroke="'+color+'" stroke-width="2"/>'
const label = (x,y,txt,size,color,bold=false,spacing=0,anchor='start') => {
  const family=/[\u3400-\u9fff]/.test(txt)?'Noto Sans CJK SC':'Liberation Sans'
  return '<text x="'+x+'" y="'+y+'" font-family="'+family+'" font-size="'+size+
    '" font-weight="'+(bold?700:400)+'" letter-spacing="'+spacing+
    '" text-anchor="'+anchor+'" fill="'+color+'">'+txt+'</text>'
}
const dots = (color,opacity) => '<defs><pattern id="dots" width="29" height="29" patternUnits="userSpaceOnUse">'+
  '<circle cx="2" cy="2" r="1.6" fill="'+color+'" opacity="'+opacity+'"/></pattern></defs>'
function signature(accent,ink,name) {
  return '<g transform="translate(70 56) scale(1.6)"><path fill="'+accent+
    '" d="M2 4h32l-4 6H6zm6 9h20l-4 6H12zm7 9h6v11h-6z"/><circle cx="29" cy="26" r="3" fill="#fb764b"/></g>'+
    label(142,97,name,34,ink,true,-.6)
}
function sheet(art) {
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">'+art+'</svg>'
}
function lab() {
  const neon='#d2fb72'
  const ribbon=Array.from({length:35},(_,i)=>{
    const t=i/34
    const d='M552 '+(337-42*t)+' C632 '+(338+58*t)+' 661 '+(110+361*t)+' 742 '+(355-83*t)+
      ' S884 '+(-66+725*t)+' 968 '+(376-144*t)+' S1104 '+(116+389*t)+' 1164 '+(287+23*t)+' Q1182 301 1204 299'
    return '<path d="'+d+'" opacity="'+(.46+.35*Math.sin(Math.PI*t)).toFixed(2)+'"/>'
  }).join('')
  return sheet(
    '<defs><linearGradient id="night" x1="0" y1="0" x2="1" y2="0.5"><stop stop-color="#0a1827"/><stop offset="1" stop-color="#132e4d"/></linearGradient>'+
    '<linearGradient id="voice"><stop stop-color="#77adff"/><stop offset=".48" stop-color="#74f6cb"/><stop offset=".84" stop-color="#dafc6a"/><stop offset="1" stop-color="#fce785"/></linearGradient></defs>'+
    square(0,0,1200,630,'url(#night)')+dots('#9edbff',.22)+square(565,118,575,335,'url(#dots)')+
    signature(neon,'#e7f3ff','tianliao.dev')+
    '<g transform="translate(117 54) scale(.91 .76)" stroke="url(#voice)" fill="none" stroke-width="1.55">'+ribbon+'</g>'+
    label(67,301,'Tian AI Lab',98,'#ffffff',true,-3.2)+label(73,394,'双语交互实验室',52,neon,true,2)+
    line(73,487,1127,'#3a5774')+
    label(73,561,'口述校对　/　数据差分　/　听音练习',32,'#ebf3ff',false)+
    label(1127,560,'7 bilingual tools',32,'#b1d5fb',true,0,'end')
  )
}
function showing() {
  const ink='#102e2b', emerald='#006859'
  return sheet(square(0,0,1200,630,'#f7f6ef')+signature(emerald,ink,'Tian AI Lab')+
    dots(emerald,.29)+square(733,49,376,388,'url(#dots)')+
    '<circle cx="895" cy="280" r="190" fill="#def0e5"/>'+
    '<g stroke="'+ink+'" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">'+
    '<path d="M710 274V428H1005V271L889 149H828Z" fill="#fffef8"/>'+
    '<path d="M828 148H981L1102 279H947Z" fill="#f7aa62"/>'+
    '<path d="M948 279V428H1081V279Z" fill="#fff1d5"/>'+
    '<path d="M687 299L828 148L948 279" fill="none"/>'+
    '<path d="M788 428V318H849V428M734 321H759V370H734Z" fill="#63c7ac"/>'+
    '<path d="M910 323H1114V456H910Z" fill="#fffffc"/>'+
    '<path d="M940 363L952 375L976 348M940 414L952 426L976 399" fill="none" stroke="'+emerald+'"/>'+
    '<path d="M1000 363H1084M1000 414H1062M689 428H910" fill="none"/></g>'+
    label(69,300,'Showing Notes',81,ink,true,-2.5)+label(73,392,'看房笔记',53,emerald,true,2)+
    line(73,487,1127,'#b9cebf')+
    label(73,561,'What changed after the showing?',36,ink,true,-.55)+
    label(1127,560,'交互原型',31,emerald,true,1,'end'))
}
function hunt() {
  const ink='#163d35'
  const pine=(x,y,k)=>'<path transform="translate('+x+' '+y+') scale('+k+')" d="M0 -47L-21 -11H-11L-29 16H-3V29H3V16H29L11 -11H21Z" fill="#238259"/>'
  return sheet(square(0,0,1200,630,'#fcf4df')+signature('#20714e',ink,'Tian AI Lab')+
    '<path d="M746 109C877 29 1123 74 1158 220S1039 479 875 473S604 394 621 270Q637 173 746 109Z" fill="#d9edcd"/>'+
    '<path d="M694 432Q832 375 864 441T1157 375" fill="none" stroke="#94d6db" stroke-width="26"/>'+
    '<path d="M604 350C749 422 557 141 817 111S1171 202 1056 306Q954 392 1111 431" fill="none" stroke="'+ink+'" stroke-width="7" stroke-dasharray="4 19" stroke-linecap="round"/>'+
    pine(649,217,1.05)+pine(680,181,.7)+pine(1097,142,1.15)+pine(1134,180,.72)+pine(980,400,.88)+
    '<g transform="translate(752 137) scale(2.47)">'+fox+'</g>'+
    '<g stroke="#163d35" stroke-width="8" stroke-linecap="round"><path d="M1097 413L1126 442M1126 413L1097 442"/><circle cx="603" cy="347" r="12" fill="#f88445"/></g>'+
    label(69,291,'圈圈寻宝',95,ink,true,2)+label(73,390,'LoopQuest',68,'#196346',true,-1.7)+
    line(73,487,1127,'#b4c9af')+
    label(73,559,'画个圈，来一场户外寻宝。',34,ink,true)+
    label(1127,560,'Outdoor scavenger hunt',32,'#18634d',true,0,'end'))
}
await mkdir(dest,{recursive:true})
for(const [name,draw] of [['lab',lab],['showing-notes',showing],['loopquest',hunt]]) {
  const png=execFileSync('inkscape',['--pipe','--export-type=png','--export-png-color-mode=RGB_8','--export-png-use-dithering=false','--export-png-compression=9','--export-background-opacity=1','--export-filename=-'],
    {input:sheetGuard(draw()),maxBuffer:4*1024*1024})
  if(png.readUInt32BE(16)!==1200||png.readUInt32BE(20)!==630)throw Error('Invalid output')
  const target=new URL(name+'.png',dest)
  await writeFile(target,png)
  console.log(fileURLToPath(target),png.length)
}
function sheetGuard(svg) {
  if(/(xlink:|href=|<script|<foreignObject|url\((?!#))/i.test(svg))throw Error('Only inline vectors allowed')
  return svg
}
