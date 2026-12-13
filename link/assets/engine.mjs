// Percentages are editable scenario assumptions, never estimates from personal data.
export const places = [
  ['CN',114.06,22.54,'Shenzhen','深圳','Local build','本地打样'],
  ['JP',139.69,35.68,'Tokyo','东京','Module partner','模组合作'],
  ['SG',103.82,1.35,'Singapore','新加坡','Pilot partner','试点共创'],
  ['DE',13.41,52.52,'Berlin','柏林','Joint design','联合设计'],
  ['US',-122.42,37.77,'San Francisco','旧金山','Open hardware','开源硬件']
]
export const templates = [
  [['Deliver an AI prototype','交付首台 AI 样机'],
    ['Find a builder','找到工程师'],['Secure parts','谈妥供应商'],['Test the build','样机通过测试'],['Get sign-off','完成交付验收']],
  [['Win a paid pilot','拿到首个付费试点'],
    ['Meet a buyer','接触买方'],['Scope the work','确认需求'],['Run a demo','完成演示'],['Get paid','收到首款']],
  [['Host a meetup','办一场线下交流'],
    ['Find a co-host','找到搭档'],['Book a venue','敲定场地'],['Invite speakers','邀请嘉宾'],['Host the event','活动落地']],
  [['Custom goal','自定义目标'],
    ['Find a partner','联系伙伴'],['Agree on terms','确定方案'],['Run a trial','完成试验'],['Verify result','验证结果']]
]
// One scenario clock. Each row is an alternative that can take all remaining time.
const profiles = [
  [[54,55,58,75],[3,4,6,4]],
  [[46,68,72,78],[4,5,6,4]],
  [[56,46,61,65],[3,5,5,4]],
  [[42,54,78,71],[4,6,6,4]],
  [[55,52,46,72],[3,3,6,5]]
]
export function scenario(kind=0, title='', days=30) {
  const [label,...steps]=templates[kind]
  return {
    title:title || label, kind, limit:days, day:0, selected:1, serial:5,
    routes:places.map(([code,lon,lat,en,cn,path,way],i)=>({
      id:i+1, code, lon, lat, name:[en,cn], mode:kind===0?[path,way]:[en,cn],
      stages:steps.map((name,j)=>({
        name, p:profiles[i][0][j], d:profiles[i][1][j], done:false, modifiers:[]
      }))
    }))
  }
}
export const clamp = (v,lo,hi)=>Math.max(lo,Math.min(hi,v))
export const chance = stage => clamp(stage.p+stage.modifiers.reduce((sum,e)=>sum+e.value,0),0,100)
export const firstOpen = route => route.stages.findIndex(s=>!s.done)
export const minDays = route => route.stages.reduce((sum,s)=>sum+(s.done ? 0 : s.d),0)
export function probability(route, remaining) {
  // Independent retries consume the full duration. Only completed steps are skipped.
  if (remaining < minDays(route)) return 0
  let next = new Float64Array(remaining+1).fill(1)
  for (const s of route.stages.slice().reverse()) {
    if (s.done) continue
    const cur = new Float64Array(remaining+1)
    const p = chance(s)/100
    for (let t=s.d; t<=remaining; t++) cur[t] = p*next[t-s.d]+(1-p)*cur[t-s.d]
    next = cur
  }
  return next[remaining]*100
}
export function outcomes(route, remaining) {
  const index=firstOpen(route)
  if(index<0 || minDays(route)>remaining) return []
  const stage=route.stages[index]
  const p=chance(stage)
  return [true,false].map(success=>{
    const next=structuredClone(route)
    next.stages[index].done=success
    return {success,weight:success?p:100-p,days:stage.d,
      rate:probability(next,remaining-stage.d),next:firstOpen(next)}
  })
}
export function attempt(game, route, draw=Math.random()) {
  const index=firstOpen(route)
  if (index<0) throw Error('All stages complete')
  const s=route.stages[index]
  if (s.d>game.limit-game.day) throw Error('Insufficient time')
  const roll=Math.floor(draw*100)+1
  const p=chance(s)
  game.day+=s.d
  s.done=roll<=p
  return {roll,p,success:s.done,days:s.d,index}
}
export function applyEvidence(stage,label,value,key,confirm=false) {
  if (confirm) { stage.done=true; return }
  const id=String(key || label).trim().toLowerCase()
  const found=stage.modifiers.find(m=>m.id===id)
  if (found) Object.assign(found,{label,value})
  else stage.modifiers.push({id,label,value})
}
export function fork(game, route, location, name, copy) {
  const branch=structuredClone(route)
  Object.assign(branch,location,{id:++game.serial, name, mode:copy?['Fork','复制分支']:['New route','独立分支']})
  if (branch.code!==route.code || branch.lon!==route.lon || branch.lat!==route.lat) delete branch.local
  if (!copy) for (const s of branch.stages) { s.done=false; s.modifiers=[] }
  game.routes.push(branch)
  game.selected=branch.id
  return branch
}
export function addDistrictRoute(game, route, city, district) {
  const [lon,lat]=district.point
  const name=city.name.map((label,i)=>label+' · '+district.name[i])
  const branch=fork(game,route,{code:city.code,lon,lat},name,false)
  branch.mode=[...district.focus]
  branch.local={city:city.id,district:district.id}
  return branch
}
export const rates = game => Object.fromEntries(game.routes.map(r=>[r.id,probability(r,game.limit-game.day)]))
