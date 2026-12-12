import { cards, actions, matches, branches } from './matching.mjs'
import { network } from './network.mjs'
import { invitation } from './invite.mjs'

const zh = document.documentElement.lang === 'zh-CN'
const t = (en,cn) => zh ? cn : en
const $ = id => document.getElementById(id)
const cityNames = {
  sz: ['Shenzhen','深圳'], sh: ['Shanghai','上海'],
  bj: ['Beijing','北京'], hz: ['Hangzhou','杭州']
}
const tasks = [
  [t('Collaborate','找人合作'),[
    ['make','Try a prototype','一起试一台样机'],
    ['problem','Study a workflow','走一遍现场流程'],
    ['judge','Review a prototype','讨论原型反馈']
  ]],
  [t('Land a project','找到付费项目'),[
    ['buyer','Find a first buyer','找到首位买方'],
    ['delivery','Plan a delivery','算清交付成本'],
    ['repeat','Win repeat work','了解复购原因'],
    ['working','Map cash flow','梳理现金流']
  ]],
  [t('Learn a skill','学习一门技术'),[
    ['explain','Learn a concept','讲透一项技术'],
    ['try','Repeat a test','复现一个实验'],
    ['check','Test an assumption','检验一个判断']
  ]],
  [t('Fund a project','筹备项目资金'),[
    ['gap','Price a funding gap','算清资金缺口'],
    ['proof','Gather evidence','整理交付证据'],
    ['fit','Review terms','核实出资条件']
  ]]
]
const people = {
  mu: ['Mu','Nanshan','Has helped buy factory software and wants to test a smaller quality-control tool.', '参与过两次工厂软件采购，想在质检工位上试一套更轻的工具。'],
  qiao: ['Qiao','Bao’an','Tracks production errors and can show where a worker first notices one.', '跟过产线换型，愿意带你走一遍返工和错件处理流程。'],
  lin: ['Lin','Futian','Plans payment schedules for equipment orders and can trace cash gaps.', '做过设备项目的回款计划，能一起拆解账期和现金缺口。'],
  zao: ['Zao','Nanshan','Has deployed vision models and can run a side-by-side test on real samples.', '做过视觉模型落地，愿意带着真实样本跑一组对照实验。'],
  yu: ['Yu','Yangpu','Has delivered enterprise tools and can explain how teams accept a purchase.', '交付过企业工具，熟悉用户怎样参与采购验收。'],
  bei: ['Bei','Xuhui','Builds open-source tools and can help choose a baseline for a model test.', '做过开源工具，能一起选对照组、看模型的评测结果。'],
  lu: ['Lu','Jing’an','Has sold services through partners and can break down the timing of fees.', '做过服务商渠道交付，愿意拿一笔订单拆分服务费与回款。'],
  ye: ['Ye','Haidian','Has managed purchases and can compare two different designs for a pilot.', '有工具采购经验，可以比较两种试点设计和所需预算。'],
  zhou: ['Zhou','Haidian','Builds inference services and helps newcomers reproduce an experiment.', '做过推理服务，愿意和刚入门的人一起跑通一个实验。'],
  zhu: ['Zhu','Binjiang','Has worked in e-commerce operations and can share what prompted repeat orders.', '做过电商流程改造，可以复盘采购后什么样的改善促成续单。'],
  ran: ['Ran','Yuhang','Studies the cash flow of service teams and can map payment milestones.', '研究过企业服务的回款周期，能比较几种实际付款节点。'],
  mo: ['Mo','Xihu','Helps test early products and turn a model benchmark into a hands-on workshop.', '参与过开源 AI 项目，能试用小样并一起理解评测误差。']
}
const phrases = {
  budget: 'Review a past purchase', field: 'Walk through a real workflow',
  pilot: 'Assess a paid pilot', build: 'Build a prototype together',
  accept: 'Define acceptance criteria', channel: 'Map sales channels',
  renew: 'Review a repeat order', terms: 'Map the payment schedule',
  capital: 'Review use of funds', teach: 'Explain the technique',
  eval: 'Run a benchmark together', feedback: 'Give prototype feedback',
  recruit: 'Recruit interview participants'
}
const describe = key => zh ? actions[key] : phrases[key]
const name = profile => t(people[profile.id][0],profile.name)
const area = profile => t(people[profile.id][1],profile.place)
const task = $('task')
const city = $('city')
const self = cards.find(profile => profile.id === 'self')
const members = cards.filter(profile => profile.id !== self.id && profile.active && profile.meet >= 0)
const url = new URL(location.href)
const language = $('language')
const otherLocale = new URL(language.href)

for (const [label,group] of tasks) {
  const options = document.createElement('optgroup')
  options.label = label
  for (const [id,en,cn] of group) options.append(new Option(t(en,cn),id))
  task.append(options)
}
for (const [key,labels] of Object.entries(cityNames)) city.add(new Option(t(...labels),key))
function choose(select,value) {
  if (Array.from(select.options).some(item => item.value === value)) select.value = value
}
choose(task,url.searchParams.get('step'))
choose(city,url.searchParams.get('city'))

let visible = []
let valid = []
let selected
let alternative
const draw = network(id => {
  showMember(id)
  if (window.matchMedia('(max-width:820px)').matches && $('explain').getBoundingClientRect().bottom > innerHeight) {
    $('explain').scrollIntoView({block:'end'})
  }
})
function updateLinks() {
  const params = new URLSearchParams({city:city.value,step:task.value,person:selected.id})
  const current = new URL(location.href)
  const isDefault = city.value === 'sz' && task.value === 'make' && selected.id === 'mu'
  current.search = isDefault ? '' : params.toString()
  history.replaceState(null,'',current)
  otherLocale.search = current.search
  otherLocale.hash = current.hash
  language.href = otherLocale.href
  for (const link of document.querySelectorAll('[data-tab]')) {
    const page = new URL(link.href)
    for (const [key,value] of params) page.searchParams.set(key,value)
    link.href = page.href
  }
}
function findMatches(initial) {
  const locationName = cityNames[city.value][1]
  visible = members.filter(p => p.city === locationName)
  valid = matches(self,visible,locationName,{keys:branches[task.value]})
  const first = valid.find(row=>row.back.length) || valid[0]
  const current = visible.find(p=>p.id === initial) || first?.person || visible[0]
  showMember(current.id)
}
function exchange(label,text) {
  const term = document.createElement('dt')
  const value = document.createElement('dd')
  term.textContent = label
  value.textContent = text
  $('exchange').append(term,value)
}
function selectedMatch() {
  return valid.find(row=>row.person.id === selected.id)
}
function showMember(id) {
  selected = visible.find(member=>member.id===id)
  const row = selectedMatch()
  const profile = name(selected)
  const matchesLabel = valid.length === 1 ? '1 matching profile' : valid.length + ' matching profiles'
  $('count').textContent = t(matchesLabel,valid.length + ' 位符合当前行动')
  $('who').textContent = profile
  $('where').textContent = city.selectedOptions[0].text + ' · ' + area(selected)
  $('exchange').replaceChildren()
  $('previous').disabled = $('next').disabled = visible.length < 2
  if (row) {
    exchange(t('They offer','对方愿意'), describe(row.direct[0]))
    if (row.back.length) exchange(t('You can offer','你能回馈'), describe(row.back[0]))
    else exchange(t('They need','对方需要'), describe(selected.needs[0]))
    $('explain').textContent = t('Why this link works →','查看连接理由 →')
  } else {
    alternative = Array.from(task.options).find(option =>
      matches(self,[selected],selected.city,{keys:branches[option.value]}).length)
    exchange(t('They offer','对方愿意'), describe(selected.offers[0]))
    exchange(t('This task','当前行动'), t('Outside their listed offers','不在对方愿意提供的帮助里'))
    $('explain').textContent = t('Try “'+alternative.text+'” →','改选「' + alternative.text + '」→')
  }
  draw(visible.map(p=>({id:p.id,name:name(p)})),selected.id,valid.map(r=>r.person.id))
  updateLinks()
}

function stepBy(delta) {
  const candidates = valid.length > 1 ? valid.map(row=>row.person) : visible
  const i = candidates.findIndex(p => p.id === selected.id)
  const idx = i < 0 ? (delta > 0 ? 0 : candidates.length - 1) : (i+delta+candidates.length)%candidates.length
  showMember(candidates[idx].id)
}
$('previous').onclick = () => stepBy(-1)
$('next').onclick = () => stepBy(1)
document.querySelector('.origin').onclick = () => $('profile').showModal()
city.onchange = task.onchange = () => findMatches()
function note(container,title,value) {
  const box = document.createElement('div')
  box.className = 'note'
  const label = document.createElement('b')
  label.textContent = title
  const text = document.createElement('p')
  text.textContent = value
  box.append(label,text)
  container.append(box)
}
$('explain').onclick = () => {
  const row = selectedMatch()
  if (!row) {
    task.value = alternative.value
    findMatches(selected.id)
    return
  }
  const person = name(selected)
  const role = people[selected.id]
  $('detail-title').textContent = t('You and ' + person,'你和' + person)
  const box = $('rationale')
  box.replaceChildren()
  note(box,t('Same meeting city','见面城市一致'),
    t(person+' is open to meeting in ' + area(selected) + ', ' + city.selectedOptions[0].text + '.',person + '愿意在' + selected.city + selected.place+'见面。'))
  note(box,t('What they can do','这一步为什么合适'), t(role[2],role[3]))
  note(box,t('What you could exchange','双方能交换什么'),row.back.length ?
    t('They can help with “'+describe(row.direct[0])+'”. Your offer, “'+describe(row.back[0])+'”, also fits a need they listed.',
    '对方愿意「'+describe(row.direct[0])+'」，也正需要你能提供的「'+describe(row.back[0])+'」。') :
    t('They need “'+describe(selected.needs[0])+'”. Your sample profile does not offer that yet. Ask what else would help before you meet.',
    '对方需要「'+describe(selected.needs[0])+'」，你的示例名片还没列出这项能力。约见前，可以先问还有什么能帮到对方。'))
  $('details').showModal()
}
findMatches(url.searchParams.get('person'))

// Each starter asks for one action that the other person has actually offered.
const requests = {
  budget: ['Could you walk me through a purchase and who signed it off?', '可以一起复盘一次采购，看看谁提出需求、谁批准预算吗？'],
  field: ['Could you show me one step where mistakes keep happening?', '能带我走一遍现场，看看哪一步最容易出错吗？'],
  pilot: ['Could we try a prototype and agree on what would make a paid pilot worthwhile?', '能一起试一台样机，看看做到什么程度值得付费试点吗？'],
  build: ['Could we put together a small working prototype in an hour?', '我们能拿一个小时一起搭个能试用的小样吗？'],
  accept: ['Could we write one test that would tell us whether the device is ready?', '能一起写一条判断设备能否交付的验收标准吗？'],
  channel: ['Could we map out how to reach one potential customer?', '能一起梳理一条接触潜在客户的渠道吗？'],
  renew: ['Could we look at what made a customer order a second time?', '能一起复盘一笔续单，看看客户为什么愿意再买一次吗？'],
  terms: ['Could we map the costs and payment dates of one order?', '可以一起看一笔订单的垫资和回款节点吗？'],
  capital: ['Could we review what the project needs to fund next?', '能一起核对项目下一步的资金用途吗？'],
  teach: ['Could you explain the technique using something you have built?', '能用你亲手做过的东西讲讲这个原理吗？'],
  eval: ['Could we run two models on the same input and compare their errors?', '能用同一组输入跑两个模型，一起看看它们在哪里出错吗？'],
  feedback: ['Could you try my prototype and point out what needs to change?', '可以试一下我的原型，说说哪里还需要改吗？'],
  recruit: ['Could we find someone who has encountered this problem firsthand?', '能一起找一位亲身遇到过这个问题的人聊聊吗？']
}

invitation({t,note,defaults:()=>{
  const row = selectedMatch()
  const taskLabel = task.selectedOptions[0].text
  return {
    ask: row ? t(...requests[row.direct[0]]) :
      t('Could we meet to '+taskLabel.toLowerCase()+'?', '想约你一起'+taskLabel+'，你愿意吗？'),
    offer: row?.back.length ? row.back[0] === 'build'
      ? t('I can bring a first prototype for us to test.', '我可以带一版自己做的原型，现场一起测。')
      : t('I can try your prototype and write up my feedback.', '我可以试用你的原型，整理一份反馈。') : '',
    meet: city.selectedOptions[0].text
  }
}})

const sections = Array.from(document.querySelectorAll('nav a'))
function activeSection() {
  const visibleNav = sections.filter(link=>document.querySelector(link.hash).getBoundingClientRect().top <= innerHeight*.35)
  const current = innerHeight+scrollY >= document.documentElement.scrollHeight-4 ? sections.at(-1) : visibleNav.at(-1)||sections[0]
  sections.forEach(link=>{
    if (current===link) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll',activeSection,{passive:true})
window.addEventListener('hashchange',()=>{otherLocale.hash=location.hash;language.href=otherLocale.href})
activeSection()
