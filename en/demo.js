"use strict";
const prefersDark=matchMedia("(prefers-color-scheme: dark)");
function refreshTheme(){
  let theme="";
  try{theme=localStorage.getItem("tian.lab.theme")}catch{}
  const dark=theme?theme==="dark":prefersDark.matches;
  document.documentElement.dataset.theme=dark?"dark":"light";
  document.querySelector('meta[name="theme-color"]').content=dark?"#0a1d1c":"#f7f6ef";
}
refreshTheme();
prefersDark.addEventListener("change",refreshTheme);
addEventListener("storage",e=>{if(e.key==="tian.lab.theme"||e.key===null)refreshTheme()});

const byId=id=>document.getElementById(id);
const scenarios=[
 {zh:["按周六下午三点核对，取消周五的时间。","记下发送户型图的要求。","暂不出价。"],
  quotes:[["Friday at three. ","Actually, Saturday at three."," Please send the floor plan. Don’t make an offer yet."],["周五下午三点。","改成周六下午三点吧。","请把户型图发我。先别出价。"]],
  checks:["Use Saturday at 3 p.m. instead of Friday.","Include the floor plan request.","Keep the offer on hold."],
  draft:["I’ll check whether Saturday at 3 p.m. is available.","I’ll send you the floor plan.","I’ll hold off on any offer until I hear from you."]},
 {zh:["确定具体时间后再安排看房。","用电子邮件跟进。"],
  quotes:[["Could we go back Sunday? ","I’m not sure what time yet."," Please email me instead of calling."],["周日能再看一次房吗？","时间还没定。","请发邮件，别打电话。"]],
  checks:["Ask for a time before scheduling.","Use email for the follow-up."],
  draft:["What time on Sunday works for a second visit?","I’ll follow up by email."]}
];

const key="tian.showing.practice.v1";
const labels = [...document.querySelectorAll("[data-zh]")].map(el=>[el,el.textContent]);
const current = () => scenarios[byId("case").selectedIndex];
let chinese = new URLSearchParams(location.search).get("lang")==="zh";
let source = chinese?1:0, selected=scenarios.map(row=>row.checks.map(()=>false)), storageOK=true;
const t = (zh,en)=>chinese?zh:en;
try{
  const saved=JSON.parse(sessionStorage.getItem(key));
  if(saved && [0,1].includes(saved.index) && [0,1].includes(saved.source) &&
    Array.isArray(saved.selected) && saved.selected.length===scenarios.length &&
    saved.selected.every((row,i)=>Array.isArray(row)&&row.length===scenarios[i].checks.length&&row.every(value=>typeof value==="boolean"))){
    byId("case").selectedIndex=saved.index;
    selected=saved.selected;
    source=saved.source;
  }
}catch{storageOK=false}

function save(){
  try{
    sessionStorage.setItem(key,JSON.stringify({index:byId("case").selectedIndex,selected,source}));
  }catch{storageOK=false}
  if(!storageOK)byId("saved").textContent=t("当前浏览器无法保存，离页前请下载草稿。","Progress cannot be saved. Download your draft before leaving.");
}

let revision=0;
function update(){
  revision++;
  const data=current(), checked=Array.from(byId("choices").querySelectorAll("input"),i=>i.checked);
  const draft=data.draft.filter((_,i)=>checked[i]);
  selected[byId("case").selectedIndex]=checked;
  const done=checked.every(Boolean);
  byId("output").lang=draft.length?"en":document.documentElement.lang;
  byId("output").textContent=draft.length?draft.join(" "):t("逐条勾选你确认的要求。","Select the instructions you can confirm.");
  byId("progress").replaceChildren(...checked.map(value=>{
    const segment=document.createElement("span");
    if(value)segment.className="done";
    return segment;
  }));
  byId("count").textContent=draft.length+" / "+checked.length+t(" 已确认"," reviewed");
  byId("status").textContent=done?"":t("核对全部要求后可复制或下载。","Review every instruction to copy or save.");
  byId("copy").disabled=byId("download").disabled=!done;
  byId("reset").disabled=!draft.length;
  save();
}
function show(){
  const data=current();
  const [first,change,last]=data.quotes[source],mark=document.createElement("mark");
  mark.textContent=change;
  byId("quote").lang=source?"zh-Hans":"en";
  byId("quote").replaceChildren("“"+first,mark,last+"”");
  byId("en").setAttribute("aria-pressed",String(!source));
  byId("zh").setAttribute("aria-pressed",String(!!source));
  byId("choices").replaceChildren(...(chinese?data.zh:data.checks).map((line,i)=>{
    const label=document.createElement("label"),input=document.createElement("input");
    input.type="checkbox";
    input.checked=selected[byId("case").selectedIndex][i];
    input.onchange=update;
    label.append(input,line);
    return label;
  }));
  byId("review").hidden=false;
  update();
}
function localize(){
  const lang=t("zh","en");
  document.documentElement.lang=t("zh-Hans","en");
  document.title=t("看房笔记","Showing Notes")+" · Tian AI Lab";
  for(const [el,english] of labels)el.textContent=t(el.dataset.zh,english);
  byId("language").textContent=t("EN","中文");
  byId("language").lang=t("en","zh-Hans");
  byId("home").href="../?lang="+lang;
  byId("catalog").href="../?lang="+lang+"#/tools";
  for(const el of document.querySelectorAll("[data-route]"))el.href=byId("catalog").href+(el.dataset.route?"/"+el.dataset.route:"");
  byId("case").setAttribute("aria-label",t("选择案例","Choose example"));
  byId("demo").setAttribute("aria-label",t("看房笔记演示","Showing Notes demo"));
  document.querySelector(".switch").setAttribute("aria-label",t("原话语言","Source language"));
  show();
}
byId("case").onchange=show;
["en","zh"].forEach((id,i)=>byId(id).onclick=()=>{source=i;show()});
byId("language").onclick=()=>{
  chinese=!chinese;
  const url=new URL(location.href);
  url.searchParams.set("lang",t("zh","en"));
  history.replaceState(null,"",url);
  localize();
};
byId("reset").onclick=()=>{
  selected[byId("case").selectedIndex].fill(false);
  show();
  byId("choices").querySelector("input").focus();
};
byId("copy").onclick=async()=>{
  const before=revision;
  try{
    await navigator.clipboard.writeText(byId("output").textContent);
    if(revision!==before)return;
    byId("status").textContent=t("已复制草稿，未发送。","Draft copied. Nothing was sent.");
  }catch{
    if(revision!==before)return;
    const selection=getSelection(),range=document.createRange();
    range.selectNodeContents(byId("output"));selection.removeAllRanges();selection.addRange(range);
    byId("status").textContent=t("请用设备的复制命令，或下载 TXT 文件。","Use your device’s Copy command or save a text file.");
  }
};
byId("download").onclick=()=>{
  const text="SHOWING NOTES · Fictional draft for review only. Nothing was sent.\n\n"+byId("output").textContent+"\n";
  const file=new Blob([text],{type:"text/plain;charset=utf-8"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(file);a.download="Showing-Notes-"+byId("case").value+".txt";
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
localize();
