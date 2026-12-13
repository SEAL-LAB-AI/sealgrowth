import test from 'node:test'
import assert from 'node:assert/strict'
import {probability,applyEvidence,attempt,outcomes,chance,fork,rates,scenario,minDays,addDistrictRoute} from '../link/assets/engine.mjs'
import {cities,districtSelection} from '../link/assets/districts.mjs'
import {contacts} from '../link/assets/contacts.mjs'

test('the last step can fail, retry, or run out of days',()=>{
  const g=scenario(),r=g.routes[0]
  r.stages.slice(0,3).forEach(s=>s.done=true)
  assert.equal(probability(r,3),0)
  assert.equal(probability(r,4),75)
  assert.equal(probability(r,8),93.75)
  assert.equal(attempt(g,r,.75).success,false)
  assert.equal(g.day,4)
  assert.equal(attempt(g,r,.74999).success,true)
  assert.equal(probability(r,0),100)
  assert.throws(()=>attempt(g,r))
})
test('odds match independent enumeration and never decrease with more time',()=>{
  function enumerate(stages,days){
    if(!stages.length)return 1
    const [s,...rest]=stages
    if(s.done)return enumerate(rest,days)
    if(days<s.d)return 0
    return s.p/100*enumerate(rest,days-s.d)+(1-s.p/100)*enumerate(stages,days-s.d)
  }
  for(const r of scenario().routes) {
    let last=0
    for(let t=0;t<=40;t++){
      const p=probability(r,t)
      assert.ok(Math.abs(p-enumerate(r.stages,t)*100)<1e-9)
      assert.ok(p>=last-1e-9)
      last=p
    }
  }
})
test('one time budget across routes, uncertain factors differ from completed work',()=>{
  const g=scenario(),r=g.routes[0],s=r.stages[0]
  const before=rates(g)
  applyEvidence(s,'Engineer',15)
  applyEvidence(s,'Engineer',15)
  assert.equal(s.modifiers.length,1)
  assert.equal(chance(s),69)
  assert.equal(s.done,false)
  assert.ok(rates(g)[1]>before[1])
  assert.equal(rates(g)[2],before[2])
  applyEvidence(s,'Engineer',-100)
  assert.equal(rates(g)[1],0)
  applyEvidence(s,'Partner',0,'confirmed',true)
  assert.ok(rates(g)[1]>before[1])
  attempt(g,r,0)
  assert.equal(g.day,4)
  assert.ok(rates(g)[2]<before[2])
  g.day=g.limit
  assert.throws(()=>attempt(g,r))
})
test('new routes may copy or clear evidence, edits are independent',()=>{
  const g=scenario(),r=g.routes[0]
  applyEvidence(r.stages[1],'supplier',5)
  r.stages[0].done=true
  const copied=fork(g,r,{},'copy',true)
  const fresh=fork(g,r,{},'fresh',false)
  assert.equal(minDays(copied),minDays(r))
  assert.equal(minDays(fresh),minDays(r)+3)
  assert.equal(fresh.stages[1].modifiers.length,0)
  copied.stages[1].modifiers[0].value=17
  assert.equal(r.stages[1].modifiers[0].value,5)
})
test('the two displayed outcomes sum to the current probability under their weights',()=>{
  for(const row of scenario().routes){
    for(const remaining of [minDays(row),30,50]) {
      const choices=outcomes(row,remaining)
      const estimate=choices.reduce((n,c)=>n+c.rate*c.weight/100,0)
      assert.equal(choices.length,2)
      assert.ok(Math.abs(estimate-probability(row,remaining))<1e-9)
    }
  }
})
test('four cities and thirteen matching actions per locale',()=>{
  let combinations=0
  for(const zh of [true,false]){
    const c=contacts((en,cn)=>zh?cn:en,zh)
    for(const [city,name] of Object.entries(c.cityNames)){
      for(const [step] of c.tasks.flatMap(g=>g[1])){
        const matches=c.find(city,step)
        assert.ok(matches.length)
        for(const {person,direct} of matches){
          assert.equal(person.city,name[1])
          assert.ok(c.name(person))
          direct.forEach(key=>assert.ok(person.offers.includes(key)&&c.describe(key)))
        }
        combinations++
      }
    }
  }
  assert.equal(combinations,104)
})
test('each district link resolves to a bilingual resource with an official source and a distinct local action',()=>{
  assert.deepEqual(cities.map(c=>c.id),['beijing','shanghai','suzhou','hangzhou','hongkong','shenzhen'])
  for(const city of cities){
    assert.equal(new Set(city.districts.map(d=>d.id)).size,3)
    assert.equal(districtSelection(city.id,'missing').district,city.districts[0])
    for(const district of city.districts){
      assert.deepEqual(districtSelection(city.id,district.id),{city,district})
      assert.ok(district.point.every(Number.isFinite))
      for(const pair of [district.name,district.focus,district.resource,district.action,district.source.slice(0,2)]){
        assert.equal(pair.length,2)
        assert.match(pair[0],/[a-z]/i)
        assert.match(pair[1],/\p{Script=Han}/u)
      }
      assert.equal(new URL(district.source[2]).protocol,'https:')
    }
  }
  assert.equal(districtSelection('__proto__','invalid').city,cities[0])
})
test('a saved goal can add a district without transferring evidence or changing its odds assumptions',()=>{
  const game=JSON.parse(JSON.stringify(scenario(1))), original=game.routes[0]
  const stage=original.stages[0]
  stage.done=true
  applyEvidence(original.stages[1],'A buyer called',20)
  const {city,district}=districtSelection('hongkong','southern')
  const route=addDistrictRoute(game,original,city,district)
  assert.equal(game.selected,route.id)
  assert.deepEqual(route.local,{city:'hongkong',district:'southern'})
  assert.deepEqual([route.code,route.lon,route.lat],['HK',...district.point])
  assert.deepEqual(route.name,['Hong Kong · Southern','香港 · 南区'])
  assert.deepEqual(route.stages,scenario(1).routes[0].stages)
  assert.equal(original.stages[0].done,true)
  assert.equal(game.day,0)
  assert.deepEqual(fork(game,route,{},'Same site',true).local,route.local)
  assert.equal(fork(game,route,{code:'CN',lon:114.06,lat:22.54},'Another site',true).local,undefined)
})
