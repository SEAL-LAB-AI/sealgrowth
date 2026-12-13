// Each point locates a representative site within the district.
function district(id, name, point, focus, resource, action, source) {
  return {id, name, point, focus, resource, action, source}
}

export const cities = [
  {
    id:'beijing', code:'CN', name:['Beijing','北京'], focus:['Software and public funding','软件与政策资金'],
    guide:['Find a software partner or a pilot site. For public funding, check the applicant, eligible costs and deadline in the current notice. Track application, approval and payment separately.',
      '先找软件伙伴或试点场景。申请政策资金时，用当期通知核对申报主体、支持费用和截止日期，分别记录申报、获批和到账。'],
    extra:['Beijing policy and funding notices','北京市政策兑现专区','https://zhengce.beijing.gov.cn/'],
    districts:[
      district('haidian',['Haidian','海淀区'],[116.29,40.04],['Software R&D','软件研发'],
        ['Zhongguancun Software Park brings software teams together in Haidian.','中关村软件园位于海淀，是接触软件研发团队的入口。'],
        ['Ask a software team to test one integration. Identify who owns the interface and who can approve a pilot.','约一家软件团队测试一个接口，确认接口负责人和能决定试点的人。'],
        ['Zhongguancun Software Park','中关村软件园介绍','https://open.beijing.gov.cn/html/haidian/tsyq/2026/8/1785998955373.html']),
      district('chaoyang',['Chaoyang','朝阳区'],[116.49,39.99],['Software industry funding','软件产业资金'],
        ['Chaoyang reported disbursing industry support in 2024, including support for software and IT service companies. Electronic City is one of its technology clusters.','朝阳区在 2024 年披露过科技产业资金兑现情况，涉及软件和信息技术服务企业。电子城是当地的科技园区之一。'],
        ['Find a current funding notice and ask the district service desk whether your software project, registration and costs qualify.','在政策兑现专区找到当期通知，向区级服务窗口核对软件项目、注册主体和费用是否符合条件。'],
        ['Invest Beijing · 2024 disbursements','北京市投资促进服务局 · 2024 年兑现记录','https://invest.beijing.gov.cn/zwgk/sqgzdt/202412/t20241219_3969167.html']),
      district('shijingshan',['Shijingshan','石景山区'],[116.16,39.91],['Pilot sites','场景试点'],
        ['The Future Digital Block at Shougang Park showcases new technology and provides space to test products.','首钢园的未来数字街区展示新技术，并提供新产品试验场景。'],
        ['Pick one demonstration and ask its operator what data, site access and acceptance criteria a pilot would need.','挑一个展示场景，向运营方确认试点需要的数据、场地和验收条件。'],
        ['Beijing · Shougang Park scenarios','北京市政府 · 首钢园场景','https://www.beijing.gov.cn/fuwu/lqfw/gggs/202603/t20260330_4568993.html'])
    ]
  },
  {
    id:'shanghai', code:'CN', name:['Shanghai','上海'], focus:['East China manufacturing · chips and vehicles','华东中高端制造 · 芯片与汽车'],
    guide:['Start with the person accountable for a production line. Agree on an inspection or downtime metric before scoping a paid trial.',
      '从对产线负责的人切入，先量清楚漏检、停机或节拍，再谈付费试点的范围。'],
    districts:[
      district('pudong',['Pudong','浦东新区'],[121.60,31.20],['Semiconductor equipment','半导体设备'],
        ['Zhangjiang’s integrated-circuit industry links chipmakers, equipment suppliers and materials companies.','张江的集成电路产业连接芯片制造、设备与材料企业。'],
        ['Ask an equipment supplier for a sample fault log and agree how its engineers would verify a diagnosis.','向设备商要一份获准使用的故障日志，和工程师约定如何验证诊断结果。'],
        ['Pudong · integrated circuits','浦东新区政府 · 集成电路产业','https://www.pudong.gov.cn/zwgk/ghjh-qzf/2026/250/359548.html']),
      district('jiading',['Jiading','嘉定区'],[121.16,31.30],['Automotive supply chain','汽车供应链'],
        ['Anting and Shanghai International Automobile City concentrate vehicle and component suppliers in Jiading.','安亭和上海国际汽车城集聚整车与零部件企业。'],
        ['Find a component quality lead and request a sample batch with a known defect and acceptance criteria.','找一家零部件厂的质量负责人，拿一批已知缺陷样件和验收标准。'],
        ['Shanghai · Anting automotive industry','上海市政府 · 安亭汽车产业','https://english.shanghai.gov.cn/en-BusinessEnvironmentJiading/20260427/1cd6988e25db466099e6454a54d3ccb1.html']),
      district('minhang',['Minhang','闵行区'],[121.38,31.00],['Factory automation','工厂自动化'],
        ['Minhang hosts an intelligent manufacturing equipment industry base.','闵行有智能制造装备产业基地，可从设备企业接触产线改造需求。'],
        ['Ask an integrator to demonstrate one changeover and record its current setup time.','请集成商带看一次产线换型，记录调机时间和现场负责人。'],
        ['Shanghai · equipment industry base','上海市政府 · 智能制造装备产业基地','https://english.shanghai.gov.cn/en-SpecialIndustrialParks/20240204/107afef8a5ff4d75baea12ea200f2501.html'])
    ]
  },
  {
    id:'suzhou', code:'CN', name:['Suzhou','苏州'], focus:['East China manufacturing · robotics and equipment','华东中高端制造 · 机器人与装备'],
    guide:['Use a local equipment maker or a specialist factory to test one workstation. Record the buyer, the baseline and who can sign off.',
      '从本地设备商或专业工厂找一个工位，记录买方、现状数据以及有权签收的人。'],
    districts:[
      district('wuzhong',['Wuzhong','吴中区'],[120.63,31.23],['Industrial robotics','工业机器人'],
        ['Wuzhong’s robotics cluster includes robot manufacturers and component suppliers.','吴中机器人产业集群涵盖整机与零部件厂商。'],
        ['Ask a robot integrator to nominate a workstation and provide its cycle time and failure cases.','请机器人集成商指定一个工位，提供节拍和失败样本。'],
        ['Suzhou · Wuzhong robotics','苏州市政府 · 吴中机器人产业','https://www.suzhou.gov.cn/szsrmzf/szyw/202508/20a202a8d4c744cb9e1426b24a786f90.shtml']),
      district('wujiang',['Wujiang','吴江区'],[120.67,30.90],['Advanced textiles','高端纺织'],
        ['Shengze’s textile manufacturers are upgrading weaving and production equipment.','盛泽的纺织企业正在更新织造与生产设备。'],
        ['Ask a mill to mark defects on one roll of fabric and compare the results with its manual inspection.','请织厂在一卷布上标记疵点，与现有人工验布结果对照。'],
        ['Suzhou · Shengze textile equipment','苏州市政府 · 盛泽纺织设备更新','https://www.suzhou.gov.cn/szsrmzf/szyw/202512/920dd1843d8a438ca23678e4aeaa139f.shtml']),
      district('huqiu',['Huqiu','虎丘区'],[120.40,31.33],['Medical device manufacturing','医疗器械制造'],
        ['Suzhou New District in Huqiu has a cluster of medical device manufacturers.','苏州高新区（虎丘区）集聚医疗器械制造企业。'],
        ['Ask a production engineer to demonstrate an assembly or traceability check on a sample unit.','找生产工程师，用一个样件走查装配或追溯环节。'],
        ['Suzhou New District · medical devices','苏州高新区 · 医疗器械产业','https://www.suzhou.gov.cn/szsrmzf/qxkx/202605/39e01291e9544f6880be32dc7a343d1b.shtml'])
    ]
  },
  {
    id:'hangzhou', code:'CN', name:['Hangzhou','杭州'], focus:['Cross-border e-commerce','跨境电商'],
    guide:['Follow one product from seller to warehouse to overseas customer. Use one order to compare fulfilment time, fees and returns.',
      '沿一个商品从卖家走到仓库和海外客户，用一笔订单核对履约时间、费用和退货。'],
    districts:[
      district('qiantang',['Qiantang','钱塘区'],[120.37,30.32],['Bonded fulfilment','保税仓配'],
        ['The Xiasha bonded zone is part of Hangzhou’s free trade area in Qiantang.','钱塘的下沙综合保税区是杭州自贸片区的组成部分。'],
        ['Ask a warehouse operator to trace one SKU from entry to dispatch and quote the handling fees.','请仓配商用一个 SKU 走一遍入仓到发货，逐项报价。'],
        ['Hangzhou · free trade area plan','杭州市政府 · 杭州自贸片区建设方案','https://zfgb.hangzhou.gov.cn/10/105220253/t116220253054/518019.shtml']),
      district('xiaoshan',['Xiaoshan','萧山区'],[120.43,30.23],['Air cargo','航空货运'],
        ['Hangzhou’s airport in Xiaoshan provides an air freight route for cross-border orders.','萧山的杭州机场为跨境订单提供航空货运通道。'],
        ['Give a forwarder one parcel’s weight and destination. Compare its door-to-door quote and promised transit time.','给货代一份包裹重量和目的地，核对门到门报价与承诺时效。'],
        ['Hangzhou · cross-border commerce plan','杭州市政府 · 跨境电商行动计划','https://zfgb.hangzhou.gov.cn/10/105220253/t117220253054/518597.shtml']),
      district('xihu',['Xihu','西湖区'],[120.08,30.30],['Overseas storefronts','品牌出海'],
        ['The Hangzhou cross-border e-commerce pilot area lists a Xihu park for merchants and service providers.','杭州跨境电商综试区设有西湖园区，可据此寻找商家和服务商。'],
        ['Ask a merchant for one product listing and the metric it uses to judge overseas conversion.','找一位卖家，选一个海外商品页，确认用哪个指标评估转化。'],
        ['Hangzhou pilot area · Xihu Park','杭州跨境电商综试区 · 西湖园区','https://www.china-hzgec.gov.cn/m/areaintroduction/xihupark'])
    ]
  },
  {
    id:'hongkong', code:'HK', name:['Hong Kong','香港'], focus:['Capital markets and investor networks','资本市场与投资人网络'],
    guide:['Match the project’s stage and funding need to an appropriate investor. Record an introduction, a written commitment and funds received as separate events.',
      '先按项目阶段和资金用途匹配投资人，把引荐、书面承诺、实际到账分别记录。'],
    districts:[
      district('central',['Central and Western','中西区'],[114.158,22.284],['Capital markets','资本市场'],
        ['HKEX has offices at Exchange Square in Central. This is a reference point for the city’s public capital markets.','港交所在中环交易广场设有办公室，是了解香港公开资本市场的入口。'],
        ['Ask a corporate finance adviser which funding instruments fit the company’s stage and what evidence each requires.','找一位企业融资顾问，按公司阶段列出适用工具和所需材料。'],
        ['HKEX · offices','香港交易所 · 办事处','https://www.hkex.com.hk/Global/Exchange/Contact?sc_lang=en']),
      district('wanchai',['Wan Chai','湾仔区'],[114.173,22.283],['Investor introductions','投资人对接'],
        ['The Asian Financial Forum at the Hong Kong Convention and Exhibition Centre offers investor and project matching.','在湾仔会展中心举办的亚洲金融论坛设有投资人与项目对接。'],
        ['Prepare a one-page use-of-funds summary and ask for a meeting with an investor who covers the sector.','准备一页资金用途，向关注该行业的投资人约一次会谈。'],
        ['Hong Kong Government · Asian Financial Forum','香港特区政府 · 亚洲金融论坛','https://www.info.gov.hk/gia/general/202601/26/P2026012600630.htm']),
      district('southern',['Southern','南区'],[114.130,22.261],['Technology investors','科技投资网络'],
        ['Cyberport in Pok Fu Lam operates the Cyberport Investors Network for the technology ecosystem.','薄扶林数码港设有投资者网络，连接科技企业与投资机构。'],
        ['Check the network’s participation criteria and prepare a product demo for a relevant investor introduction.','核对网络的参与条件，准备产品演示，再申请合适的引荐。'],
        ['Hong Kong Government · Cyberport Investors Network','香港特区政府 · 数码港投资者网络','https://www.info.gov.hk/gia/general/202410/24/P2024102400221.htm'])
    ]
  },
  {
    id:'shenzhen', code:'CN', name:['Shenzhen','深圳'], focus:['Prototyping and hardware delivery','硬件打样与交付'],
    guide:['Move from an engineering drawing to parts, assembly and one accepted sample. Identify who owns each handoff.',
      '从设计图走到备料、装配和样件验收，每一步记录实际对接人。'],
    districts:[
      district('nanshan',['Nanshan','南山区'],[113.95,22.54],['Hardware and software R&D','软硬件研发'],
        ['Nanshan’s technology cluster includes software and hardware R&D teams.','南山的科技产业集群集聚软硬件研发团队。'],
        ['Ask a systems engineer to review one interface and identify what the prototype must demonstrate.','约系统工程师评审一个接口，明确样机必须证明什么。'],
        ['Nanshan · district government report','南山区政府 · 政府工作报告','https://www.szns.gov.cn/xxgk/qzfxxgkml/gzbg/content/post_12654278.html']),
      district('baoan',["Bao’an",'宝安区'],[113.81,22.69],['Manufacturing and assembly','制造与装配'],
        ['Bao’an’s industrial base includes advanced manufacturing and equipment suppliers.','宝安的产业基础覆盖先进制造与装备供应商。'],
        ['Send an assembly drawing to a contract manufacturer and request a quote, lead time and test procedure for one sample.','把装配图交给代工厂，索取一个样件的报价、交期和检测流程。'],
        ['Shenzhen · Bao’an manufacturing','深圳市政府 · 宝安制造业','https://www.sz.gov.cn/szzt2010/sarczdnl/hyys/content/post_12254620.html']),
      district('futian',['Futian','福田区'],[114.086,22.54],['Electronic components','电子元器件'],
        ['Huaqiangbei in Futian is a trading hub for electronic components.','福田华强北聚集电子元器件交易商。'],
        ['Take a short bill of materials to Huaqiangbei. Compare two suppliers’ part numbers, stock and sample prices.','带一份精简物料清单去华强北，比对两家供应商的料号、现货和样品价。'],
        ['Shenzhen · Huaqiangbei','深圳市政府 · 华强北','https://www.sz.gov.cn/cn/xxgk/zfxxgj/gqdt/content/post_10395903.html'])
    ]
  }
]

export function districtSelection(cityId, districtId) {
  const city = cities.find(item => item.id === cityId) || cities[0]
  const district = city.districts.find(item => item.id === districtId) || city.districts[0]
  return {city, district}
}
