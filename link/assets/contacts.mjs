import { cards, actions, matches, branches } from './matching.mjs?v=3'

export function contacts(t, zh) {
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

  const self = cards.find(p => p.id === 'self')
  const members = cards.filter(p => p.id !== self.id && p.active && p.meet >= 0)
  function find(city, step) {
    const place = cityNames[city][1]
    const hits = matches(self, members, place, {keys:branches[step]})
    const rest = members.filter(p => p.city === place && !hits.some(h => h.person === p))
    return hits.concat(rest.map(person => ({person, direct:[], back:[]})))
  }
  return {self,cityNames,tasks,people,describe,name,area,find}
}
