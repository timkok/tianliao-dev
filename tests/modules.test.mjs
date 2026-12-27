// Only the checked-in site modules run here. No DOM, storage, credentials or remote calls.
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8')
const chunks = [...html.matchAll(/<script type="module">([\s\S]+?)<\/script>/g)].map(m => m[1])
const sandbox = vm.createContext({})
for (const chunk of chunks.slice(0,-1)) vm.runInContext(chunk,sandbox)
const config = JSON.parse(chunks.at(-1).match(/TL_main\((.*)\)/)[1])
const c = sandbox.TL_ui(config)
c.state = {lang:'zh'}
for (const meta of config.products) {
  const id = meta.slug
  c.tools[id] = sandbox['TL_mod_'+id](c,config.dataset[id],meta)
}

test('the original five exercise routes load and validate their defaults',()=>{
  assert.deepEqual(Object.keys(c.tools).sort(),['access','music','phone','sports','voice'])
  for (const m of config.products) {
    assert.equal(m.route,'#/tools/'+m.slug)
    const tool = c.tools[m.slug]
    assert.equal(tool.valid(tool.init()),true)
    assert.equal(tool.valid({...tool.init(),unknown:true}),false)
  }
})

test('a denied refund cannot be marked done or resumed for a posted credit',()=>{
  const phone=c.tools.phone
  const state=phone.init()
  const job={scene:state.scene,store:0,code:state.code,phase:'follow',answers:['opened','refundNo'],wait:0,drops:0}
  state.jobs.push(job)
  assert.equal(phone.valid(state),true)
  assert.match(phone.render(state),/data-action="undoAnswer"/)
  assert.doesNotMatch(phone.render(state),/data-action="resume"/)
  assert.equal(phone.key(job),phone.key({...job,store:1,code:job.code.toLowerCase()}))
  job.phase='done'
  assert.equal(phone.valid(state),false)
  job.answers=['opened','refundYes','refundPosted']
  assert.equal(phone.valid(state),true)
  assert.match(phone.summary(state),/Fictional|FICTIONAL/)
  job.phase='active'
  assert.equal(phone.valid(state),false)
})

test('game reports do not leak a hidden result, and opposing probabilities complement',()=>{
  const sports=c.tools.sports
  const init = sports.init()
  assert.equal(sports.report(init).outcome,undefined)
  for(const g of config.dataset.sports.pre) for(const lag of [24,72]){
    const state={season:g[1],game:g[0],lag,team:g[6][0],revealed:true}
    const other={...state,team:g[7][0]}
    const p=sports.estimate(state).strength, q=sports.estimate(other).strength
    assert.ok(Math.abs(p+q-1)<1e-9)
    const r=sports.result(state)
    assert.equal(r.brier[0],(p-r.y)**2)
    assert.equal(r.us[0],sports.result(other).them[0])
  }
})

test('term checks use the service date, while the aggregate comparison remains independent',()=>{
  const access=c.tools.access,s=access.init()
  assert.equal(access.evaluate(s).status,'Y')
  s.request.date='2032-02-30'
  assert.equal(access.evaluate(s).status,'Unknown')
  s.request.date='2032-06-01'
  assert.equal(access.evaluate(s).status,'N')
  s.request.months='1e2'
  assert.equal(access.evaluate(s).status,'Unknown')
  assert.equal(access.difference(s.did).diff,1)
  Object.assign(s.did,{a:'0.1001',b:'0.2',c:'.3',d:'.4001',denominator:true})
  assert.equal(access.difference(s.did).diff,-.0002)
  assert.ok(access.difference(s.did).flags.includes('denominator'))
  for(const a of ['-1','10000.01','Infinity','1e3','12.12345','']){
    assert.equal(access.difference({...s.did,a}).diff,null)
  }
})

test('review distinguishes holds, corrections and ambiguity before drafting',()=>{
  const voice=c.tools.voice
  for(const sample of [config.dataset.voice.zh,config.dataset.voice.en]){
    const parsed=voice.parse(sample)
    assert.equal(parsed.questions.length,0, sample)
    assert.equal(parsed.rows.map(r=>r.kind).join(','),'open,hold,repair,keep')
  }
  for(const s of ['do not create 62','never start 62','先别新建62','暂不开62']){
    assert.equal(voice.parse(s).rows[0]?.kind,'hold',s)
  }
  for(const s of ['Do not hold 62','Do not create 62 or 63','I cannot start 62','不要暂停62','不要不新开62','Start 62, actually','Open 61 and 62, budget $20','开62还是65？','']){
    assert.ok(voice.parse(s).questions.length,s)
  }
  assert.equal(voice.exportText({...voice.init(),confirmed:[]}), '')
})

test('review exposes a focus target and counts only for analyzed transcripts',()=>{
  const voice=c.tools.voice
  const sample={text:'项目 09 暂停。',analyzed:true,confirmed:[]}
  const result=voice.render(sample)
  assert.match(result,/data-action="review" aria-controls="review-output"/)
  assert.match(result,/<h2 id="review-heading" tabindex="-1" aria-describedby="review-summary save-problem">逐条确认/)
  assert.match(result,/<span id="review-summary" hidden>共 1 条，已确认 0 条。<\/span>/)
  assert.match(voice.render({...sample,confirmed:['09']}),/共 1 条，已确认 1 条。/)
  assert.match(voice.render({...sample,text:'Open 11 and 12, budget $50.'}),/需要澄清，已暂停生成草稿/)
  assert.doesNotMatch(voice.render({...sample,analyzed:false}),/id="review-heading"/)
})

test('musical diagnostics preserve the original examples and reject incomplete comparison input',()=>{
  const music=c.tools.music
  const s=music.init()
  const original=music.sequence(s)
  assert.equal(music.diagnostics(s).alignment.events.filter(e=>e.status==='off').length,1)
  assert.equal(music.diagnostics({...s,mode:'up',relative:true}).alignment.offset,2)
  for(const bad of ['','0','-1','NaN','1000','36x 96']){
    assert.equal(music.decode(bad),null)
  }
  const shorter=original.ref.slice(1)
  assert.equal(music.align(original.ref,shorter,false).events.filter(e=>e.status==='missing').length,1)
})

test('both languages surface every tool with its audience and operational limits',()=>{
  const lab=sandbox.TL_home(c)
  const initial=c.state.lang
  for(const lang of ['en','zh']){
    c.state.lang=lang
    const directory=lab.directory()
    assert.equal(directory.length,7)
    assert.equal(new Set(directory.map(x=>x.href)).size,7)
    for(const product of directory){
      assert.match(product.href,/^(#\/tools\/\w+|\.\/(en|hunt)\/\?lang=(zh|en))$/)
      assert.ok(product.type&&product.limit&&product.summary)
      assert.ok(['text','numbers','play'].includes(product.group))
    }
    for(const query of ['看房笔记','showing','圈圈寻宝','loopquest','DID'.toLowerCase()]){
      assert.equal(directory.filter(item=>item.search.includes(query)).length,1)
    }
    const home=lab.render('#/')
    assert.equal((home.match(/data-action="feature"/g)||[]).length,3)
    assert.equal((home.match(/data-action="pick"/g)||[]).length,3)
    assert.equal((lab.render('#/tools').match(/data-slug=/g)||[]).length,7)
  }
  c.state.lang=initial
})

test('the opening exercise and the reviewer agree on each correction',()=>{
  const home=sandbox.TL_home(c),initial=c.state.lang
  for(const lang of ['en','zh']){
    c.state.lang=lang
    const text=home.render('#/').match(/<blockquote>(.*?)<\/blockquote>/)[1].replace(/<\/?mark>/g,'')
    const parsed=c.tools.voice.parse(text)
    assert.equal(parsed.questions.length,0)
    assert.deepEqual(Array.from(parsed.rows,row=>[row.id,row.kind]),[['61','open'],['62','hold'],['74','repair']])
  }
  c.state.lang=initial
})

test('the two summary languages and the chart report identical numeric results',()=>{
  const tool=c.tools.access,state=tool.init()
  Object.assign(state.did,{a:'20.25',b:'26',c:'18',d:'23',shock:true,denominator:true})
  const zh=tool.summary(state,'zh'),en=tool.summary(state)
  assert.match(zh,/双重差分 +0\.75/)
  assert.match(en,/Difference in differences +0\.75/)
  assert.match(zh,/同期冲击/)
  assert.match(en,/concurrent shock/)
  assert.match(tool.calcOutput(state.did),/aria-label="[^"]*20\.25 → 26[^"]*18 → 23"/)
  state.did.b='10000.0001'
  assert.match(tool.summary(state,'zh'),/无法计算/)
  assert.doesNotMatch(tool.calcOutput(state.did),/<svg/)
})

test('malformed identifiers cannot revive an existing active rehearsal',()=>{
  const phone=c.tools.phone,s=phone.init()
  const job={...s,phase:'active',answers:[],wait:0,drops:0}
  delete job.jobs
  s.jobs=[job]
  assert.equal(phone.valid(s),true)
  assert.equal(phone.details(s).phase,'active')
  assert.equal(phone.details({...s,code:'!'+s.code}).phase,'ready')
  assert.equal(phone.valid({...s,jobs:[null]}),false)
  assert.equal(phone.valid({...s,jobs:[{...job,store:99}]}),false)
})

test('opening a project while keeping the current run needs clarification',()=>{
  const voice=c.tools.voice
  for(const text of ['Open 61 without a restart','新开61不要重启']){
    assert.ok(voice.parse(text).questions.length)
    assert.equal(voice.valid({text,analyzed:true,confirmed:['61']}),false)
    assert.equal(voice.valid({text,analyzed:false,confirmed:[]}),true)
  }
})

test('access backups accept exactly the available choices for each example, including missing values',()=>{
  const access=c.tools.access
  for(const sample of config.dataset.access){
    const s={...access.init(),id:sample.id,request:{...sample.request}}
    for(const contract of [sample.request.contract,'DEMO-X','']){
      for(const channel of ['Medical','Pharmacy','']){
        for(const phase of ['initial','continuation','']){
          assert.equal(access.valid({...s,request:{...s.request,contract,channel,phase}}),true)
        }
      }
    }
    for(const bad of [{contract:'DEMO-Z'},{channel:'医疗福利'},{channel:'medical'},{phase:'new'},{phase:null}]){
      assert.equal(access.valid({...s,request:{...s.request,...bad}}),false)
    }
  }
  const blue=access.init()
  assert.equal(access.valid({...blue,id:'Cedar'}),false) // DEMO-A is not a choice on Cedar.
  for(const months of ['','0','1e2','-']){
    const draft={...blue,request:{...blue.request,months},did:{...blue.did,a:'.'}}
    assert.equal(access.valid(draft),true)
    assert.equal(access.evaluate(draft).status,'Unknown')
    assert.equal(access.difference(draft.did).diff,null)
  }
  for(const months of ['12345','4\n','4\0',4]){
    assert.equal(access.valid({...blue,request:{...blue.request,months}}),false)
  }
  for(const a of ['2\r0','2\n0','0'.repeat(25),20]){
    assert.equal(access.valid({...blue,did:{...blue.did,a}}),false)
  }
})

test('an invalid service date never marks a matching document, even inside the text range',()=>{
  const access=c.tools.access,s=access.init()
  for(const date of ['2032-02-30','2031-02-29','2032-04-31','2032-00-02','0000-01-01','2032-02-0x','2032-2-03','2032-03-01Z',null,20320301,'','2033-01-01']){
    s.request.date=date
    assert.equal(access.valid(s),date===''||date==='2033-01-01',date)
    assert.equal(access.evaluate(s).status,'Unknown')
    assert.equal(access.evaluate(s).policy,null)
    assert.doesNotMatch(access.render(s),/日期命中|Date match/)
  }
  for(const [date,ref,status] of [
    ['2032-01-01','Blue · A','Y'],['2032-02-29','Blue · A','Y'],['2032-05-31','Blue · A','Y'],
    ['2032-06-01','Blue · B','N'],['2032-12-31','Blue · B','N']
  ]){
    s.request.date=date
    assert.equal(access.valid(s),true)
    assert.equal(access.evaluate(s).policy.ref,ref)
    assert.equal(access.evaluate(s).status,status)
  }
})

test('access fields announce restored omissions and localize evidence independently of the export language',()=>{
  const access=c.tools.access,s=access.init(),initial=c.state.lang
  try{
    for(const lang of ['zh','en']){
      c.state.lang=lang
      for(const key of Object.keys(s.request)){
        const draft={...s,request:{...s.request,[key]:''}}
        assert.equal(access.valid(draft),true)
        const markup=access.render(draft)
        assert.match(markup,new RegExp('data-rule="'+key+'" required aria-invalid="true" aria-describedby="term-reason"'))
        assert.match(markup,/id="term-reason"/)
      }
      const hill={...s,id:'Hill',request:{...s.request,channel:'Pharmacy',phase:'continuation'}}
      const markup=access.render(hill)
      assert.equal(access.evaluate(hill).status,'Unknown')
      assert.match(markup,lang==='zh'?/value="Pharmacy" selected>药房福利</:/value="Pharmacy" selected>Pharmacy</)
      assert.match(markup,lang==='zh'?/value="continuation" selected>续期申请</:/value="continuation" selected>continuation</)
      assert.match(markup,lang==='zh'?/首页　DEMO-A \/ 医疗福利 \/ 首次申请<br>条款页　药房福利/:/Cover　DEMO-A \/ Medical \/ initial<br>Terms　Pharmacy/)
      const zh=access.summary(hill,'zh'),en=access.summary(hill,'en')
      assert.match(zh,/DEMO-A \/ 药房福利 \/ 续期申请/)
      assert.match(zh,/Hill · A.*首页 DEMO-A \/ 医疗福利 \/ 首次申请.*条款页 药房福利/)
      assert.doesNotMatch(zh,/Medical|Pharmacy|initial|continuation/)
      assert.match(en,/DEMO-A \/ Pharmacy \/ continuation/)
      assert.match(en,/Hill · A.*Medical \/ Pharmacy   initial/)
      assert.match(en,/No clinical or individual coverage decision/)
    }
  }finally{c.state.lang=initial}
})
