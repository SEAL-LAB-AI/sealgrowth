import {scenario,templates,chance,firstOpen,minDays,probability,attempt,outcomes,applyEvidence,fork,rates,addDistrictRoute} from './engine.mjs?v=4'
import {network,locations,center} from './network.mjs?v=4'
import {cities,districtSelection} from './districts.mjs?v=4'
import {contacts} from './contacts.mjs?v=3'
import {invitation} from './invite.mjs'

const $=id=>document.getElementById(id)
const zh=document.documentElement.lang==='zh-CN'
const t=(en,cn)=>zh?cn:en
const word=item=>Array.isArray(item)?t(...item):item
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const txt=item=>esc(word(item))
const num=p=>p===100?'100':p===0?'0':p<.05?'<0.1':p>=99.95?'>99.9':p.toFixed(1)
const pct=p=>esc(num(p))+'%'
const delta=(a,b)=>((b-a)>=.05?'+':'')+(Math.abs(b-a)<.05?'0.0':(b-a).toFixed(1))+t(' pp',' 个百分点')
const day=n=>zh?n+' 天':n+(n===1?' day':' days')
const ordinal=n=>t('Day '+n,'第 '+n+' 天')
const regionNames=new Intl.DisplayNames([zh?'zh-CN':'en'],{type:'region'})
const country=id=>regionNames.of(id)
const icons={
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6 2V5',
  lines:'M4 5v11a4 4 0 0 0 4 4h12M4 5h16M4 9c0 3 2 4 5 4h7m1-11 3 3-3 3m0 9 3 3-3 3m-4-13 3 3-3 3',
  people:'M9 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0m-8 13a3 3 0 1 0 6 0 3 3 0 1 0-6 0m16 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M10 8l-4 7m8-7 4 7M7 18h10',
  log:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l4 2',
  goal:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m5 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 12 21 3',
  clock:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 6v6l4 2',
  undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
  down:'m6 9 6 6 6-6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
  settings:'M3 6h4m4 0h10M3 18h10m4 0h4M7 3h4v6H7zm6 12h4v6h-4Z',
  reset:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 12h6m-3-3v6',
  close:'m6 6 12 12M18 6 6 18',next:'m9 6 6 6-6 6',check:'M4 13l5 5L20 6',
  play:'M6 4v16l13-8Z',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  info:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 11v5m0-9v.5',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  swap:'M3 7h18l-4-4M21 17H3l4 4'
}
const icon=(id)=>`<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="${id==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`
const button=(id,html,cls='',label='',attrs='')=>`<button type="button" class="${cls}" data-act="${id}" ${label?'title="'+esc(label)+'" aria-label="'+esc(label)+'"':''} ${attrs}>${html}</button>`
const ib=(id,svg,label,cls='square')=>button(id,icon(svg),cls,label)
const option=(id,label,value)=>`<option value="${esc(id)}" ${String(value)===String(id)?'selected':''}>${esc(label)}</option>`
const select=(id,label,options)=>`<label class="select"><select id="${id}" aria-label="${esc(label)}">${options}</select>${icon('down')}</label>`
const mapTitle=t('World map','世界版图')
const tabs={map:mapTitle,lines:t('Worldlines','世界线'),people:t('People','人物连接'),log:t('Event log','事件记录')}
const deck=contacts(t,zh)
const url=new URL(location.href)
const query=url.searchParams
const key='seal.lab.link.v2'
let stored=true
function read(){
  try {
    const data=JSON.parse(localStorage.getItem(key))
    if(data?.books?.[data.current]?.game?.routes?.length) return data
  } catch {stored=false}
  return {current:0,books:[{game:scenario(),history:[]}]}
}
const data=read()
const book=()=>data.books[data.current]
const game=()=>book().game
const active=()=>game().routes.find(r=>r.id===game().selected)
const left=()=>game().limit-game().day
const odds=r=>probability(r,left())
const stageLabel=s=>txt(s.name)
const events=()=>book().history
const latest=()=>events().at(-1)
const routes=()=>game().routes
let view='map',focus=false,filter='single',reverse=false,sort='default',region=null,toastTimer
let local=districtSelection()
let city=Object.hasOwn(deck.cityNames,query.get('city'))?query.get('city'):'sz'
let step=deck.tasks.flatMap(g=>g[1]).some(row=>row[0]===query.get('step'))?query.get('step'):'make'
let person=query.get('person'), matches=[], contact
function save(){
  try { localStorage.setItem(key,JSON.stringify(data)); stored=true }
  catch { stored=false }
}
function notify(message) {
  clearTimeout(toastTimer)
  $('toast').innerHTML=message
  $('toast').hidden=false
  toastTimer=setTimeout(()=>$('toast').hidden=true,4200)
}
function change(source,how) {
  const before=structuredClone(game()), was=rates(before)
  const result=how()
  const after=rates(game()), id=game().selected
  const action={source,before,was,after,id,day:game().day,route:active().name, ...result}
  events().push(action)
  save();render()
  const prev=was[id]??was[before.selected]
  notify(`${txt(action.label)}　${pct(prev)} → ${pct(after[id])} ${button('undo',t('Undo','撤销'))}`)
}
function undo(){
  if(!latest()) return
  book().game=events().pop().before
  region=null
  save();render()
  notify(t('Last change undone.','已撤销上一次操作。'))
}
const chart=network($('surface'),place=>{
  region=place
  const r=routes().find(r=>r.code===place.code)
  if(r) game().selected=r.id
  save();render()
},id=>{
  const [kind,value,index]=id.split('-')
  if(kind==='person'){person=value;render();return}
  if(kind==='me'){compose();return}
  if(kind==='start'){goals(false);return}
  if(kind==='end'){settings();return}
  choose(+value)
  if(kind==='step') factor(+index)
},z=>{$('ratio').textContent=Math.round(z*100)+'%'})
function choose(id){
  if(routes().some(r=>r.id===id)) game().selected=id
  if(view==='lines' && focus && !document.querySelector('[data-node="route-'+id+'"]')) filter='single'
  region=null
  save();render()
}
function jump(tab,write=true){
  if(tab!=='districts' && !Object.hasOwn(tabs,tab)) tab='map'
  view=tab;region=null
  $('desk').classList.remove('expanded')
  const hash='#'+(tab==='districts'?districtPath():tab)
  if(write && location.hash!==hash) history.pushState(null,'',hash)
  render()
}
function address(){
  const hash=location.hash.slice(1)
  const [scope,area,district]=hash.split('/')
  if(scope==='districts'){
    local=districtSelection(area,district)
    return jump('districts',false)
  }
  const code=hash || query.get('tab')
  if(Object.hasOwn(tabs,code)) return jump(code,false)
  if(['world','tree','playground'].includes(code)) jump('lines',false)
  else if(['how','graph','sphere','inbox','me'].includes(code) || query.get('step') || query.get('person') || query.get('city')) jump('people',false)
  else jump('map',false)
}
function render(){
  const g=game(), r=active()
  const currentTab=view==='districts'?'map':view
  $('nav').innerHTML=Object.entries(tabs).map(([id,title])=>button('tab-'+id,icon(id)+title,'','',id===currentTab?'aria-current="page"':'')).join('')
  $('mast').innerHTML=`<div class="subject"><span class="over">${icon('goal')} ${t('CURRENT GOAL','当前目标')}</span><h1>${button('goals','<span>'+txt(g.title)+'</span>'+icon('down'))}</h1></div>
    <div class="timeline">${button('settings',icon('clock')+'<strong>'+ordinal(g.day)+'</strong> / '+day(g.limit),'date',t('Edit deadline and odds','调整期限和概率'))}
    <div class="ruler"><b style="width:${100*g.day/g.limit}%"></b></div></div>
    ${button('undo',icon('undo')+'<span>'+t('Undo','撤销')+'</span>','outline undo',t('Undo last action','撤销最近一次操作'),latest()?'':'disabled')}`
  const langURL=new URL(zh?'../':'zh/',location.href)
  if(view!=='districts'){
    langURL.searchParams.set('city',city);langURL.searchParams.set('step',step)
    if(person) langURL.searchParams.set('person',person)
  }
  langURL.hash=view==='districts'?districtPath():view
  $('language').href=langURL.href
  $('desk').dataset.mode=view
  $('stage').hidden=['log','districts'].includes(view)
  $('panel').hidden=!['people','log','districts'].includes(view)
  $('strip').hidden=['people','districts'].includes(view)
  $('region').hidden=!region
  $('panel').replaceChildren()
  $('zoom').innerHTML=ib('in','plus',t('Zoom in','放大'))+'<span id="ratio">100%</span>'+ib('out','minus',t('Zoom out','缩小'))+ib('fit','reset',t('Fit and reset layout','复位视角和节点'))+ib('expand','expand',t('Toggle full view','切换全屏视图'))
  if(view==='map') mapView()
  if(view==='districts') districtsView()
  if(view==='lines') linesView()
  if(view==='people') peopleView()
  if(view==='log') journal()
  $('strip').innerHTML=routes().map(item=>button('route-'+item.id,`<span><i></i>${txt(item.name)}</span><b>${pct(odds(item))}</b>`,'route'+(item.id===r.id?' active':''),word(item.name)+' · '+country(item.code),'aria-pressed="'+(item.id===r.id)+'"')).join('')
  const strip=$('strip'),chosen=strip.querySelector('.active')
  if(chosen && (chosen.offsetLeft+chosen.offsetWidth>strip.scrollLeft+strip.clientWidth || chosen.offsetLeft<strip.scrollLeft)) strip.scrollLeft=chosen.offsetLeft-12
  play()
  $('foot').innerHTML=`<span>${stored?t('Saved in this browser','仅保存在本机浏览器'):t('Storage unavailable · session only','本机存储不可用，刷新后会丢失进度')}</span><span>${t('Illustrative probabilities','概率为情景试算')} · ${button('settings',t('How it works','推算依据'))} ${view==='map'?'　·　Natural Earth':''}</span>`
}
const branchButton=()=>button('fork',icon('plus')+t('New branch','新建分支'),'outline')
const districtPath=()=>'districts/'+local.city.id+'/'+local.district.id
function mapScope(){
  return '<div class="seg map-scope">'+[
    ['map',t('World','全球')],['districts',t('City districts','城市分区')]
  ].map(([id,label])=>button('tab-'+id,label,view===id?'on':'','','aria-pressed="'+(view===id)+'"')).join('')+'</div>'
}
function mapView(){
  const r=active()
  const selected=region?.code||r.code
  const opts=[...new Set(locations.concat(routes().map(i=>i.code)))].sort((a,b)=>country(a).localeCompare(country(b),zh?'zh':'en')).map(id=>option(id,country(id),selected)).join('')
  $('bar').innerHTML=`${mapScope()}<div class="choice">${icon('pin')}${select('location',t('Country or region','国家或地区'),opts)}</div>${branchButton()}`
  const dirs={1:[-1,1],2:[1,-1],3:[1,1],4:[-1,-1],5:[1,1]}
  const items=routes().map(i=>({
    id:'place-'+i.id,xy:[i.lon,i.lat],dir:dirs[i.id],type:'place',selected:i===r,
    html:`<b>${txt(i.name)}</b><span>${pct(odds(i))}</span>`,title:country(i.code)+' · '+word(i.name)+' · '+word(i.mode)
  }))
  const home=items.find(i=>i.selected)
  const edges=items.filter(i=>!i.selected).map(i=>({a:home.id,b:i.id,kind:'arch',strong:i.id===(r.id===1?'place-2':'place-1')}))
  chart.show({kind:'map',key:'map'+data.current,items,edges,code:selected,regionName:country})
  $('legend').innerHTML=`<span><i class="target-dot"></i>${t('Selected route','当前路线')}</span><span><i class="dash"></i>${t('Alternative','备选路线')}</span>`
  if(region){
    const districtLink=['CN','HK'].includes(region.code)?button('area-'+(region.code==='HK'?'hongkong':'beijing'),t('Explore districts','探索分区'),'outline'):''
    $('region').innerHTML=`<b>${esc(country(region.code))}</b>${districtLink}${button('fork',icon('plus')+t('Start here','在此开辟分支'),'solid')}${ib('dismiss','close',t('Close','关闭'))}`
  }
}
function selectDistrict(cityId, districtId) {
  local=districtSelection(cityId,districtId)
  jump('districts')
}
function sourceLink([en,cn,href]){
  return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(t(en,cn))} <span aria-hidden="true">↗</span></a>`
}
function districtLocator(city, district){
  const lng=city.districts.map(item=>item.point[0]), lat=city.districts.map(item=>item.point[1])
  const left=Math.min(...lng), right=Math.max(...lng), bottom=Math.min(...lat), top=Math.max(...lat)
  const markers=city.districts.map((row,i)=>{
    const x=14+72*(row.point[0]-left)/(right-left || 1), y=25+50*(top-row.point[1])/(top-bottom || 1)
    return button('district-'+row.id,String(i+1),'district-pin',word(row.name)+' · '+word(row.focus),
      `style="left:${x}%;top:${y}%" aria-pressed="${row===district}"`)
  }).join('')
  return `<div class="locator" role="group" aria-label="${t('Representative district locations','各区代表点位')}">
    <div class="locator-plot">${markers}</div><div class="locator-key"><span>${t('District locations · schematic','重点区位置示意')}</span><span aria-label="${t('North','北')}">↑ N</span></div></div>`
}
function districtsView(){
  chart.show(null)
  const {city,district}=local
  $('bar').innerHTML=mapScope()
  const cityButtons=cities.map(row=>button('area-'+row.id,txt(row.name),'city-option','','aria-pressed="'+(row===city)+'"')).join('')
  const rows=city.districts.map((row,i)=>button('district-'+row.id,
    `<i aria-hidden="true">${i+1}</i><span><b>${txt(row.name)}</b><small>${txt(row.focus)}</small></span>${icon('next')}`,
    'district-option','','aria-pressed="'+(row===district)+'"')).join('')
  const existing=routes().some(r=>r.local?.city===city.id && r.local.district===district.id)
  $('panel').innerHTML=`<div class="city-options" role="group" aria-label="${t('Choose a city','选择城市')}">${cityButtons}</div>
    <div class="directory"><div class="district-index"><header class="city-heading"><h2>${txt(city.name)}</h2><p>${txt(city.focus)}</p></header>
      ${districtLocator(city,district)}<div class="district-options" role="group" aria-label="${t('Choose a district','选择分区')}">${rows}</div></div>
    <article class="district-detail" aria-labelledby="district-name">
      <div class="district-place">${icon('pin')}${txt(city.name)} / ${txt(district.name)}</div>
      <h2 id="district-name">${txt(district.focus)}</h2><p class="resource">${txt(district.resource)}</p>
      <div class="field-action"><h3>${t('Suggested first step','建议先做')}</h3><p>${txt(district.action)}</p></div>
      <p class="district-guide">${txt(city.guide)}</p>
      <div class="district-sources"><b>${t('Official sources','官方出处')}</b>${sourceLink(district.source)}${city.extra?sourceLink(city.extra):''}</div>
      <div class="district-cta">${button('adddistrict',icon(existing?'lines':'plus')+(existing?t('View this worldline','查看这条世界线'):t('Add to worldlines','加入世界线')),'solid')}
        <small>${t('Uses your goal’s steps and the active route’s base assumptions.','沿用当前目标的步骤和所选路线的基础假设。')}</small></div>
    </article></div>`
}
function useDistrict(){
  const {city,district}=local
  const existing=routes().find(r=>r.local?.city===city.id && r.local.district===district.id)
  if(existing) choose(existing.id)
  else change('branch',()=>{
    addDistrictRoute(game(),active(),city,district)
    return {label:['District route added','已添加分区路线'],detail:district.focus}
  })
  focus=true;filter='single'
  jump('lines')
}
function linesView(){
  const r=active()
  let lineList=routes().slice()
  if(focus) {
    if(filter==='single') lineList=[r]
    if(filter==='prob') lineList.sort((a,b)=>odds(b)-odds(a)).splice(2)
    if(filter==='time') lineList.sort((a,b)=>minDays(a)-minDays(b) || odds(b)-odds(a)).splice(2)
    if(filter==='possible') lineList=lineList.filter(a=>odds(a)>0)
    if(!lineList.length) {lineList=[r];filter='single'}
  }
  if(!focus && sort==='odds') lineList.sort((a,b)=>odds(b)-odds(a))
  if(!focus && sort==='days') lineList.sort((a,b)=>minDays(a)-minDays(b))
  const filters=[['single',t('Selected','只看当前')],['prob',t('Top 2 odds','概率前两条')],['time',t('Fastest 2','最快两条')],['possible',t('Still feasible','仍有机会')]]
  const narrow=select('filter',t('Focus on','收敛条件'),filters.map(([id,title])=>option(id,title,filter)).join(''))
  $('bar').innerHTML=`<div class="seg">${button('diverge',t('Diverge','发散'),focus?'':'on')}${button('converge',t('Focus','收敛'),focus?'on':'')}</div>
    ${focus?narrow:select('sort',t('Sort routes','路线排序'),[['default',t('Creation','创建顺序')],['odds',t('Best odds','概率优先')],['days',t('Fastest','耗时最短')]].map(([id,label])=>option(id,label,sort)).join(''))}
    ${button('reverse',icon('swap')+t(reverse?'Backward':'Forward',reverse?'倒推':'正推'),'quiet')}${branchButton()}`
  const coords=(x,y)=>[(reverse?-1:1)*x,y]
  const items=[{id:'start',xy:coords(-.51,0),html:icon('map')+'<span>'+t('Start','起点')+'</span>',type:'terminal',title:t('Select goal','切换目标')},
    {id:'end',xy:coords(.51,0),html:icon('goal')+'<span>'+t('Goal','目标')+'</span>',type:'terminal',title:word(game().title)}]
  const edges=[]
  lineList.forEach((row,i)=>{
    const y=i-(lineList.length-1)/2
    const selected=row===r, line='route-'+row.id
    items.push({id:line,xy:coords(-.345,y),type:'path',selected,html:`<b>${txt(row.name)}</b><span>${pct(odds(row))}</span>`})
    let from=line
    const link=(a,b)=>edges.push({a,b,kind:'lane',strong:selected})
    link('start',line)
    row.stages.forEach((s,j)=>{
      const id='step-'+row.id+'-'+j
      const title=word(s.name)+' · '+(s.done?t('Completed','已完成'):chance(s)+'% / '+day(s.d))
      items.push({id,xy:coords(-.176+j*.166,y),type:'milestone'+(s.done?' complete':''),selected,title,
        html:`<span class="bead">${s.done?icon('check'):j+1}</span><small>${stageLabel(s)}</small><em>${s.done?t('Done','完成'):chance(s)+'%'}</em>`})
      link(from,id);from=id
    })
    link(from,'end')
  })
  chart.show({kind:'lines',key:['lines',data.current,focus,filter,reverse,sort,lineList.length].join('/'),items,edges,count:lineList.length})
  $('legend').textContent=lineList.includes(r) ? t('Drag nodes · Select a step to add evidence','拖动节点调整布局 · 点步骤加入因素') : t('Selected route outside filter','当前路线不在筛选结果内')
}
function peopleView(){
  const cityMenu=Object.entries(deck.cityNames).map(([id,n])=>option(id,word(n),city)).join('')
  const tasks=deck.tasks.map(([group,rows])=>`<optgroup label="${esc(group)}">${rows.map(([id,en,cn])=>option(id,t(en,cn),step)).join('')}</optgroup>`).join('')
  $('bar').innerHTML=select('city',t('City','见面城市'),cityMenu)+select('task',t('Activity','合作行动'),tasks)+button('invite',icon('plus')+t('Invite','创建邀约'),'outline','','data-compose')
  matches=deck.find(city,step)
  contact=matches.find(m=>m.person.id===person)||matches[0]
  person=contact?.person.id
  const avatar = new URL('./seal.png', import.meta.url)
  const items=[{
    id:'me',xy:[0,0],type:'me',
    html:`<img src="${avatar.href}" alt=""><b>${esc(deck.self.name)}</b>`,
    title:deck.self.name+' · '+t('Create invite','创建邀约')
  }]
  const edges=[]
  matches.forEach(({person:p,direct},i)=>{
    const a=(i+.5)*Math.PI*2/matches.length
    const id='person-'+p.id
    items.push({id,type:'person',xy:[Math.cos(a),Math.sin(a)],selected:p.id===person,
      html:`<b>${esc(deck.name(p))}</b><small>${esc(deck.area(p))} · ${direct.length?t('Match','可合作'):t('Other','其他行动')}</small>`})
    edges.push({a:'me',b:id,strong:!!direct.length})
  })
  chart.show({kind:'people',key:'people-'+city,items,edges})
  $('legend').textContent=t('Fictional profiles · Solid lines match this task','虚构名片 · 实线表示匹配当前行动')
  if(!contact){ $('panel').textContent=t('No profiles here. Try another city.','当前没有名片，请切换城市。');return }
  const {person:p,direct,back}=contact
  const ability=direct[0] || p.offers[0]
  const related=deck.tasks.flatMap(g=>g[1]).find(([code])=>deck.find(city,code).some(m=>m.person.id===p.id && m.direct.length))
  const other=related?button('match-'+related[0],t('Try ','切换到')+esc(t(related[1],related[2]))+icon('next'),'outline'):''
  $('panel').innerHTML=`<div class="bio"><h3>${esc(deck.name(p))} <small>${esc(deck.area(p))}</small></h3>
    <p>${esc(deck.people[p.id][zh?3:2])}</p>
    <p>${t('Offers','可以提供')}　${esc(deck.describe(ability))}${back.length?'　·　'+t('In return','你能回馈')+'　'+esc(deck.describe(back[0])):''}</p>
    <div class="actions">${direct.length?button('contact',icon('plus')+t('Add to route','将这次认识加入路线'),'solid'):other}${button('invite',t('Draft invite','写邀约'),'outline','','data-compose')}</div></div>`
}
const sourceLabel=id=>({edit:t('Settings','调整'),run:t('Simulation','推演'),fact:t('Recorded','实记'),idea:t('What if','假设'),branch:t('Branch','分支')})[id]
function journal(){
  chart.show(null)
  $('bar').innerHTML=`<b>${t('Timeline','行动时间线')} · ${events().length}</b>${button('factor',icon('plus')+t('Add event','加入事件'),'outline')}`
  $('panel').innerHTML=events().length?events().slice().reverse().map(e=>{
    const from=e.was[e.id]??e.was[e.before.selected]
    const changes=Object.entries(e.after).map(([id,p])=>{
      const n=routes().find(r=>r.id===Number(id))
      return `<div class="pair"><span>${n?txt(n.name):'—'}</span><span>${e.was[id]===undefined?t('New','新建'):pct(e.was[id])} → ${pct(p)}</span></div>`
    }).join('')
    return `<details class="event"><summary><em>${ordinal(e.day)} · ${sourceLabel(e.source)}</em><span><b>${txt(e.label)}</b><small>${txt(e.route)}　${txt(e.detail||'')}</small></span><strong>${pct(from)} → ${pct(e.after[e.id])}</strong>${icon('down')}</summary>${changes}</details>`
  }).join(''):`<div class="empty">${icon('log')}<h2>${t('The first move is yours','从第一步开始')}</h2><p>${t('Add a factor or simulate an attempt to compare all routes here.','加入一个因素，或推演一次行动。这里会记录每条路线的概率变化。')}</p>${button('factor',icon('plus')+t('Add a factor','加入因素'),'solid')}</div>`
}
function play(){
  const r=active(),p=odds(r),next=firstOpen(r),s=r.stages[next]
  const e=latest(),old=e?.was[r.id]
  const diff=old===undefined?'':delta(old,p)
  const title=t('On-time probability','按期达成概率')
  const caption=s?(minDays(r)>left()?t('Too little time. Change the deadline or confirm progress.','时间不足，可调整期限或记录已完成的步骤。'):t('Minimum '+day(minDays(r))+' left to finish','最快还需 '+day(minDays(r)))):t('Goal achieved','目标已达成')
  const rows=r.stages.map((stage,j)=>{
    const current=next===j
    const status=stage.done?t('Done','已完成'):chance(stage)+'% · '+day(stage.d)
    const label=stage.modifiers.length?' <sup>+'+stage.modifiers.length+'</sup>':''
    return button('stage-'+j,`<span class="mark">${stage.done?icon('check'):j+1}</span><span class="stitle">${stageLabel(stage)}${label}</span><span class="muted">${status}</span>${icon('next')}`,'step'+(current?' now':'')+(stage.done?' done':''),word(stage.name)+' · '+status)
  }).join('')
  const compare=s && minDays(r)<=left()?button('compare',icon('lines')+t('Outcomes','比较成败'),'compare'):''
  const edit=t('Adjust assumptions','调整假设')
  const run=s && minDays(r)<=left()?button('run',icon('play')+t('Simulate next step','推演下一步')+'<span>·　'+day(s.d)+'</span>','solid wide run'):s?button('settings',icon('clock')+t('Edit deadline','调整期限'),'solid wide run'):button('goal',icon('plus')+t('Start another goal','开始新目标'),'solid wide run')
  const opts=routes().map(route=>option(route.id,word(route.name)+' · '+word(route.mode),r.id)).join('')
  const place=r.local && districtSelection(r.local.city,r.local.district)
  $('play').innerHTML=`<div class="rhead">${select('route',t('Active route','当前路线'),opts)}${ib('settings','settings',edit)}</div>
    ${place?`<div class="route-resource"><div><b>${txt(place.district.focus)}</b>${button('localroute',t('District details','查看分区')+icon('next'))}</div><p>${txt(place.district.action)}</p></div>`:''}
    <div class="metric"><div class="pair"><span>${title} ${ib('settings','info',t('Calculation','推算依据'),'plain')}</span><small>${t('SCENARIO','情景试算')}</small></div>
      <div class="big">${esc(num(p))}<span>%</span> ${diff?'<small>'+diff+'</small>':''}</div>
      <div class="meter"><b style="width:${p}%"></b></div>
      <div class="pair sub"><span>${caption}</span><span>${t(day(left())+' left','剩余 '+day(left()))}</span></div></div>
    <div class="steps"><div class="pair cap"><h3>${t('Milestones','关键步骤')}</h3>${compare}<span>${r.stages.filter(item=>item.done).length} / ${r.stages.length}</span></div>${rows}</div>
    <div class="decision">${e?button('tab-log','<span>'+sourceLabel(e.source)+' · '+txt(e.label)+'</span>'+icon('next'),'recent'):''}
    ${button('factor',icon('plus')+t('Add a factor','加入因素'),'wide outline')}${run}</div>`
}
function modal(title,body,submit,onSubmit){
  const el=$('modal')
  el.innerHTML=`${ib('close','close',t('Close','关闭'),'close')}<h2 id="heading">${title}</h2>
    <form id="editor">${body}${submit?' <button type="submit" class="solid wide">'+submit+'</button>':''}</form>`
  $('editor').onsubmit=e=>{
    e.preventDefault()
    if(!onSubmit) return
    const values=Object.fromEntries(new FormData(e.target))
    if(onSubmit(values)!==false) el.close()
  }
  if(!el.open) el.showModal()
  el.scrollTop=0
}
function field(title,html){return `<label class="field">${title}${html}</label>`}
function text(name,value,max=42,extra=''){
  return `<input name="${name}" id="${name}" value="${esc(value)}" maxlength="${max}" required pattern=".*\\S.*" ${extra}>`
}
function number(name,value,min,max){
  return `<input name="${name}" id="${name}" type="number" value="${value}" min="${min}" max="${max}" required inputmode="${min<0?'text':'numeric'}">`
}
function menu(name,options){return `<select id="${name}" name="${name}">${options}</select>`}
function comparison(a,b){
  return `<div class="pair"><span>${t('On-time chance','按期达成概率')}</span><strong>${pct(a)} → ${pct(b)}</strong></div><small>${delta(a,b)}</small>`
}
function goals(create){
  if(!create){
    modal(t('Your goals','切换目标'),data.books.map(({game:g},i)=>button('book-'+i,`<b>${txt(g.title)}</b><span>${ordinal(g.day)} / ${day(g.limit)}</span>${data.current===i?icon('check'):icon('next')}`,'book')).join('')+button('goal',icon('plus')+t('New goal','新建目标'),'wide solid'))
    return
  }
  const choices=templates.map(([title],i)=>option(i,word(title),0)).join('')
  modal(t('New goal','新建目标'),field(t('Starting template','初始模板'),menu('kind',choices))+
    field(t('Goal','要做成什么'),text('title',word(templates[0][0]),52))+
    field(t('Deadline in days','限期天数'),number('duration',30,1,730))+
    '<p class="hint">'+t('Edit the four steps, durations and odds after creation. Existing goals are kept.','创建后可修改四个步骤、耗时和概率。原有目标会保留。')+'</p>',t('Create goal','创建目标'),v=>{
      const label=templates[+v.kind][0]
      const g=scenario(+v.kind,v.title===word(label)?'':v.title.trim(),+v.duration)
      data.current=data.books.push({game:g,history:[]})-1
      save();focus=false;jump('lines')
      setTimeout(settings,0)
    })
  $('kind').onchange=()=>{$('title').value=$('kind').value==='3'?'':word(templates[+$('kind').value][0]);$('title').focus()}
}
function settings(){
  const r=active(),g=game()
  const editRows=r.stages.map((s,i)=>`<div class="config"><span>${s.done?icon('check'):i+1}</span>
    ${text('s'+i,word(s.name),24,'aria-label="'+t('Step','步骤')+(i+1)+'"')}
    ${number('p'+i,s.p,0,100)}${number('d'+i,s.d,1,365)}</div>`).join('')
  modal(t('Model assumptions','调整推演假设'),`${field(t('Goal','当前目标'),text('goalTitle',word(g.title),52))}<div class="two">${field(t('Route','当前路线'),text('routeName',word(r.name),22))}${field(t('Shared deadline · days','共同限期 · 天'),number('duration',g.limit,Math.max(1,g.day),730))}</div>
    <div class="config legend"><span></span><span>${t('Step','步骤')}</span><span>${t('Base %','基础 %')}</span><span>${t('Days','耗时 / 天')}</span></div>${editRows}
    <div id="previewRate" class="preview"></div>
    <p class="hint">${t('Each attempt uses the listed days. Its chance equals the base plus factors, limited to 0–100%. A miss can be retried. Completed steps take no further time.','每次尝试都消耗所列天数。单次成功率为基础值加各项因素，限制在 0–100%。失败可以重试，已完成步骤无需再耗时。')}</p>
    <details class="math"><summary>${t('Calculation and limits','概率怎么算，有哪些局限？')}</summary>
    <p>${t('P(i,t) is the chance of completing from step i in t days. For an attempt lasting d days with chance p,','P(i,t) 表示剩 t 天、从第 i 步起按期完成的概率。一次耗时 d 天，单次成功率为 p。')}</p>
    <code>P(i,t) = p × P(i+1,t−d) + (1−p) × P(i,t−d)</code>
    <p>${t('Completion is 100%. Too little time is 0%. Attempts are independent with fixed odds until edited. Routes share the clock. Each estimate assumes spending all remaining time on that route. Do not sum them. These are illustrative inputs without historical calibration.','全部完成为 100%，时间不足为 0%。假设每次尝试相互独立，参数持续到下次修改。路线共享时钟，各自按独享余下时间计算，概率不能相加。初始值为演示假设，未经真实数据校准。')}</p></details>`,
    t('Save assumptions','保存假设'),()=>{
      change('edit',()=>{const [row,limit]=draft()
        Object.assign(r,row);g.limit=limit
        if($('goalTitle').value.trim()!==word(g.title)) g.title=$('goalTitle').value.trim()
        return {label:t('Changed route assumptions','调整路线假设'),detail:day(limit)}
      })
    })
  function draft(){
    const row=structuredClone(r)
    if($('routeName').value.trim()!==word(r.name)) row.name=$('routeName').value.trim()
    row.stages.forEach((s,i)=>{
      if($('s'+i).value.trim()!==word(s.name)) s.name=$('s'+i).value.trim()
      s.p=+$('p'+i).value;s.d=+$('d'+i).value
    })
    return [row,+$('duration').value]
  }
  $('editor').oninput=()=>{
    if(!$('editor').checkValidity()) return
    const [row,limit]=draft()
    $('previewRate').innerHTML=comparison(odds(r),probability(row,limit-g.day))
  }
  $('editor').oninput()
}
function newBranch(){
  const r=active(),place=region||r
  const choices=[...new Set([...locations,...routes().map(i=>i.code)])].sort((a,b)=>country(a).localeCompare(country(b),zh?'zh':'en'))
  modal(t('Branch out','新建分支'),
    field(t('Country or region','国家或地区'),menu('code',choices.map(code=>option(code,country(code),place.code)).join('')))+
    field(t('Route name','分支名称'),text('newName',(region?country(place.code):word(r.name))+t(' · Plan B',' · 方案 B'),32))+
    field(t('Starting point','从哪里开始'),menu('inherit',option(0,t('Fresh · copy base rates and durations','从头尝试，沿用基础概率和耗时'),0)+option(1,t('Fork with all progress and factors','复制当前进度与因素'),0)))+
    '<p class="hint">'+t('All routes share the same deadline. Adjust the new route after creation.','所有路线共用同一截止日。创建后可独立调整新分支的条件。')+'</p>',
    t('Create and adjust','创建并调整'),v=>{
      const [lon,lat]=v.code===place.code?[place.lon,place.lat]:routePoint(v.code)
      region=null;focus=false
      change('branch',()=>{
        fork(game(),r,{code:v.code,lon,lat},v.newName.trim(),v.inherit==='1')
        return {label:t('New branch','新建分支'),detail:word(r.name)+' → '+v.newName.trim()}
      })
      jump('lines')
      setTimeout(settings,0)
    })
}
function factor(index,who=null){
  const r=active()
  const start=index??Math.max(0,firstOpen(r))
  const presets=game().kind===0?
    [[t('Met an engineer','认识工程师'),0,15],[t('Received a quote','收到报价'),1,12],[t('Supplier agreed','谈妥供应商'),1,0,true],[t('Test failed','测试受挫'),2,-12]]:
    [[t('Found a partner','找到伙伴'),0,15],[t('Scope agreed','确认合作'),1,0,true],[t('Delay risk','进度风险'),2,-12]]
  const stages=r.stages.map((s,i)=>option(i,(i+1)+' · '+word(s.name),start)).join('')
  const shortcuts=presets.map(([label,i],j)=>button('shortcut-'+j,esc(label),'chip','','data-preset="'+j+'"')).join('')
  const label=t('Add a factor','加入因素')
  modal(label,`<p class="hint">${txt(r.name)} · ${txt(game().title)}</p>
    <div class="chips">${shortcuts}</div>
    ${field(t('Event','发生了什么'),text('what','',70,'placeholder="'+t('e.g. Referred by a friend','例如，朋友引荐了一位工程师')+'"'))}
    ${field(t('Which step does it affect?','影响哪个步骤'),menu('affected',stages))}
    <div class="two">${field(t('Impact','如何影响'),menu('impact',option('adjust',t('Change odds','调整单次概率'),'adjust')+option('done',t('Mark complete','确认完成'),'')+option('reopen',t('Reopen step','重新打开'),'')))}
    ${field(t('Record as','记录为'),menu('source',option('idea',t('What if','模拟假设'),'idea')+option('fact',t('Observed','实际发生'),'')))}</div>
    <div class="two"><div id="adjust">${field(t('Change in points','增减百分点'),number('amount',10,-100,100))}</div>${field(t('Days elapsed','实际耗时 · 天'),number('cost',0,0,left()))}</div>
    ${field(t('Apply to','影响范围'),menu('scope',option('local',word(r.name),'local')+option('all',t('Same step on every route','所有路线的同一步骤'),'')))}
    <div id="existing"></div><div class="preview" id="effect"></div>
    <p class="hint" id="effectHint"></p>`,t('Apply factor','应用因素'),()=>{
      change($('source').value,()=>{
        const i=+$('affected').value
        const desc=$('what').value.trim(),dur=+$('cost').value
        if($('scope').value==='all') routes().forEach(row=>update(row.stages[i]))
        else update(r.stages[i])
        game().day+=dur
        const amount=+$('amount').value
        const result=$('impact').value==='adjust'?((amount>0?'+':'')+amount+t(' pp',' 个百分点')):$('impact').selectedOptions[0].text
        return {label:desc,detail:($('scope').value==='all'?t('All routes · ','全部路线 · '):'')+word(r.stages[i].name)+' · '+result+' · '+day(dur)}
      })
    })
  function update(s){
    const title=$('what').value.trim()
    if($('impact').value==='reopen') s.done=false
    else applyEvidence(s,title,+$('amount').value,title,$('impact').value==='done')
  }
  function preview(){
    const i=+$('affected').value,s=r.stages[i]
    const adj=$('impact').value==='adjust'
    $('adjust').hidden=!adj
    $('amount').disabled=!adj
    $('impact').querySelector('[value="reopen"]').disabled=!s.done
    $('impact').querySelector('[value="done"]').disabled=s.done
    const row=structuredClone(r)
    update(row.stages[i])
    const duplicate=s.modifiers.some(m=>m.id===$('what').value.trim().toLowerCase())
    $('effectHint').textContent=adj && s.done?t('Completed steps are skipped. Reopen this step for new odds to matter.','已完成的步骤会跳过，重新打开后概率调整才会生效。'):adj && duplicate?t('An event with the same name on this step is replaced.','同一步骤已有同名因素，本次将更新它，不会叠加。'):t('Time passes for every route. The entered change is your assumption.','耗时会影响所有路线。概率增减由你估计，可随时调整。')
    $('existing').innerHTML=s.modifiers.map((m,j)=>button('mod-'+j,txt(m.label)+' '+(m.value>0?'+':'')+m.value,'chip','','data-mod="'+j+'"')).join('')
    if($('cost').validity.valid && $('amount').validity.valid){
      $('effect').innerHTML=(adj?' <p>'+t('One attempt','单次成功率')+'　'+chance(s)+'% → '+chance(row.stages[i])+'%</p>':'')+comparison(odds(r),probability(row,left()-Number($('cost').value)))
    } else $('effect').textContent=t('Check the input range','请检查数值范围')
  }
  function preset(title,i,amount,done=false){
    $('affected').value=i;$('what').value=title
    $('impact').value=done && !r.stages[i].done?'done':'adjust'
    $('amount').value=amount
    preview()
  }
  $('editor').onclick=e=>{
    const b=e.target.closest('button')
    if(!b) return
    if(b.hasAttribute('data-preset')) preset(...presets[+b.dataset.preset])
    if(b.hasAttribute('data-mod')){
      const i=+$('affected').value,m=r.stages[i].modifiers[+b.dataset.mod]
      preset(word(m.label),i,m.value)
    }
  }
  $('editor').oninput=preview
  $('affected').onchange=()=>{$('impact').value='adjust';preview()}
  if(who) preset(t('Met ','认识了')+who,start,10)
  else if(index!=null) {
    const s=r.stages[index]
    preset((s.done?t('Revisit ','重新核实'):t('Confirmed · ','已确认 · '))+word(s.name),index,0,!s.done)
    if(s.done) {$('impact').value='reopen';preview()}
  } else if(!r.stages[0].done && !r.stages[0].modifiers.length) preset(...presets[0])
  else preview()
}
function compare(){
  const r=active(), i=firstOpen(r)
  const choices=outcomes(r,left())
  if(!choices.length) return
  const heading=txt(r.name)+' · '+stageLabel(r.stages[i])
  const body=choices.map(({success,weight,days,rate,next})=>{
    const outcome=success?t('Success','成功'):t('Setback','受阻')
    const then=next===-1?t('Goal reached','达成目标'):(success?t('Next · ','下一步 · '):t('Retry · ','重试 · '))+stageLabel(r.stages[next])
    return `<div class="result"><div class="pair"><b>${outcome}</b><b>${weight}%</b></div>
      <p class="hint">${then}</p><div class="preview">${comparison(odds(r),rate)}</div>
      ${button(success?'take-yes':'take-no',t('Assume ','假设')+outcome.toLowerCase()+icon('next'),'outline wide','',weight?'':'disabled')}</div>`
  }).join('')
  modal(t('Compare outcomes','比较成败'),`<h3>${heading}</h3><p class="hint">${t('Both outcomes cost ','两种结果均消耗 ')}${day(choices[0].days)} · ${t('Afterward ','之后剩余 ')}${day(left()-choices[0].days)}</p>${body}
    <p class="hint">${t('Choose a hypothetical result or roll the next attempt. Undo to try the other outcome.','可选择一种假设，也可以按单次成功率随机推演。撤销后可以试另一种结果。')}</p>
    ${button('roll',icon('play')+t('Simulate next step','随机推演下一步'),'solid wide')}`)
}
function take(success){
  const r=active(),s=r.stages[firstOpen(r)]
  const result=outcomes(r,left()).find(o=>o.success===success)
  if(!result?.weight)return
  $('modal').close()
  change('idea',()=>{
    game().day+=result.days
    s.done=success
    return {label:word(s.name)+t(success?' · Assume success':' · Assume setback',success?' · 假设成功':' · 假设受阻'),detail:result.weight+'% · '+day(result.days)}
  })
}
function run(){
  const r=active()
  if(firstOpen(r)<0 || minDays(r)>left()) return
  change('run',()=>{
    const {roll,p,success,days,index}=attempt(game(),r)
    const label=word(r.stages[index].name)+t(success?' · Passed':' · Missed',success?' · 成功':' · 未通过')
    const detail=t('Draw ','抽取值 ')+roll+(success?' ≤ ':' > ')+p+' · '+day(days)
    return {label,detail,roll,p,success}
  })
  const e=latest()
  notify(txt(e.label)+'　'+txt(e.detail)+'　'+pct(e.was[r.id])+' → '+pct(e.after[r.id])+' '+button('undo',t('Undo','撤销')))
}
function compose(){document.querySelector('[data-compose]')?.click()}
invitation({t,note:(box,label,content)=>{
  const b=document.createElement('b'),p=document.createElement('p')
  b.textContent=label;p.textContent=content;box.append(b,p)
},defaults:()=>{
  const task=deck.tasks.flatMap(g=>g[1]).find(row=>row[0]===step)
  return {ask:t(task[1],task[2]),offer:contact?.back.length?deck.describe(contact.back[0]):t('I can bring a prototype and take notes.','我可以带上样机，整理测试反馈。'),meet:word(deck.cityNames[city])+t(' · time to agree',' · 时间待商量')}
}})
function routePoint(id){
  const m=routes().find(r=>r.code===id)
  return m?[m.lon,m.lat]:center(id)
}
function pickRegion(id){
  const m=routes().find(r=>r.code===id)
  const [lon,lat]=routePoint(id)
  region={code:id,lon,lat}
  if(m)game().selected=m.id
  save();render()
  if(m)chart.focus('place-'+m.id)
  else chart.focus([lon,lat])
}
document.addEventListener('change',e=>{
  const input=e.target
  const v=input.value
  switch(input.id){
    case 'route': choose(+v);break
    case 'location':pickRegion(v);break
    case 'city':city=v;person=null;render();break
    case 'task':step=v;person=null;render();break
    case 'sort':sort=v;render();break
    case 'filter':filter=v;render();break
  }
})
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]')
  if(!b) return
  const [id,param]=b.dataset.act.split('-')
  switch(id){
    case 'tab':jump(param);break
    case 'area':case 'district':{
      const within=view==='districts', selector='.'+b.classList[0]+'[data-act="'+b.dataset.act+'"]'
      if(id==='area') selectDistrict(param,param===local.city.id?local.district.id:undefined)
      else selectDistrict(local.city.id,param)
      if(within) document.querySelector(selector)?.focus({preventScroll:true})
      break
    }
    case 'localroute':selectDistrict(active().local.city,active().local.district);break
    case 'adddistrict':useDistrict();break
    case 'goal':goals(true);break
    case 'goals':goals(false);break
    case 'book':data.current=+param;$('modal').close();save();focus=false;jump('map');break
    case 'close':$('modal').close();break
    case 'undo':undo();break
    case 'in':chart.zoom(1.28);break
    case 'out':chart.zoom(1/1.28);break
    case 'fit':chart.fit();break
    case 'expand':$('desk').classList.toggle('expanded');break
    case 'settings':settings();break
    case 'route':choose(+param);break
    case 'diverge':case 'converge':focus=id==='converge';filter='single';render();break
    case 'reverse':reverse=!reverse;render();break
    case 'stage':factor(+param);break
    case 'factor':factor();break
    case 'fork':newBranch();break
    case 'compare':compare();break
    case 'take':take(param==='yes');break
    case 'roll':$('modal').close();run();break
    case 'run':run();break
    case 'contact':factor(null,deck.name(contact.person));break
    case 'match':step=param;render();break
    case 'dismiss':region=null;render();break
  }
})
window.addEventListener('popstate',address)
window.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !document.querySelector('dialog[open]')) $('desk').classList.remove('expanded')
})
address()
if(query.get('tab')==='inbox' && !location.hash) compose()
