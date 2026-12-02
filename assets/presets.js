(function (root) {
  "use strict";
  const slideTypes = [
    ["cover", "开场封面"], ["kpis", "数字看板"], ["chart", "趋势图表"],
    ["compare", "双栏对比"], ["timeline", "里程碑"], ["showcase", "视觉展示"], ["cta", "合作收尾"]
  ];
  const empty = {
    cover: { signal: "KEYNOTE", image: "" },
    kpis: { metrics: [["核心指标", 100, "", "%", "统计口径"]] },
    chart: { chartType: "bar", points: [["Q1", 10], ["Q2", 20]], insight: "数据趋势", detail: "补充统计口径", unit: "" },
    compare: { leftTitle: "现状", rightTitle: "方案", rows: [["问题", "解决方案"]] },
    timeline: { milestones: [["Q1", "阶段标题", "阶段目标"]] },
    showcase: { image: "", imageAlt: "", tags: ["核心卖点"] },
    cta: { contact: "", qrImage: "", qrLabel: "合作二维码 / 微信号" }
  };
  function createSlide(type) {
    const label = slideTypes.find(([id]) => id === type)?.[1];
    return { type, title: label ?? "", subtitle: "", notes: "", ...JSON.parse(JSON.stringify(empty[type] ?? {})) };
  }
  function scenario(id, name, theme, description, brand, content) {
    return { id, name, theme, description, brand, slides: slideTypes.map(([type], index) => ({
      ...createSlide(type), ...content[index]
    })) };
  }
  const presets = [
    scenario("annual", "年终述职", "gala-2026", "业绩复盘、关键战役与新一年的路线图", "万物增长 · 年度经营会", [
      { title: "共赴新章", subtitle: "2026 年度复盘暨荣誉盛典", signal: "2026 AWARDS NIGHT", notes: "开场感谢各团队。用一句话回顾这一年最大的变化。"},
      { title: "我们交出的答卷", subtitle: "2026 全年业务核心指标", metrics: [["全年营收", 2860, "¥", "万", "同比增长 38%"], ["客户续约率", 92.6, "", "%", "较上年提高 7.6 个百分点"], ["交付项目", 86, "", "项", "覆盖三个业务线"], ["人均产出", 1.42, "", "×", "相对年初基线"]], notes: "营收为年度示例口径。先讲增长，再补充续约结构。"},
      { title: "增长在下半年提速", subtitle: "季度确认收入", unit: "万元", points: [["Q1", 440], ["Q2", 580], ["Q3", 780], ["Q4", 1060]], insight: "2.4×", detail: "Q4 收入达到 Q1 的 2.4 倍，重点客户扩单与复购贡献主要增量。", notes: "点出三季度大客户策略启动，四季度兑现。"},
      { title: "从机会驱动到能力驱动", subtitle: "把有效经验沉淀成团队能重复使用的能力", leftTitle: "年初的瓶颈", rightTitle: "年底的成果", rows: [["线索分散，机会判断依赖个人", "统一关键客户分层，跟进动作可追踪"], ["交付流程重复搭建", "三套标准方案覆盖主力项目"], ["复购集中在少数账户", "行业客户经营扩展为团队能力"]], notes: "以一个标准方案复用案例说明变化。"},
      { title: "值得记住的四个时刻", subtitle: "2026 年度里程碑", milestones: [["01—03", "战略聚焦", "完成业务盘点，锁定三条增长主线"], ["04—06", "流程成型", "第一套交付标准在重点项目上线"], ["07—09", "关键突破", "拿下年度标杆客户并完成区域拓展"], ["10—12", "兑现增长", "营收创历史季度新高"]], notes: "每一阶段点名一个团队。"},
      { title: "把掌声给他们", subtitle: "年度荣誉墙", tags: ["年度突破奖", "客户价值奖", "最佳协作团队"], imageAlt: "年度荣誉展示", notes: "替换为颁奖现场或集体合照。"},
      { title: "让今天的高光，成为明年的起点。", subtitle: "下一站，2027。", contact: "team@example.com", qrLabel: "扫码查看团队年报", notes: "感谢所有到场同事，邀请大家合影。"}
    ]),
    scenario("fundraising", "融资路演", "cinema-bp", "讲清需求、增长曲线、商业模式与融资用途", "Northstar AI", [
      { title: "把复杂，\n交给机器。", subtitle: "Northstar AI · 种子轮融资路演", signal: "SEED ROUND / 2026", notes: "说明团队从哪一类客户痛点起步。"},
      { title: "牵引力已经出现", subtitle: "过去 12 个月的业务数据", metrics: [["年度经常性收入", 420, "¥", "万", "按赛道客户合同年化"], ["付费组织", 38, "", "家", "制造、零售、专业服务"], ["净收入留存", 118, "", "%", "按同一客户群计算"], ["部署周期", 14, "", "天", "典型组织中位数"]], notes: "先讲收入质量，再讲部署效率。"},
      { title: "从试点到规模化", subtitle: "近六个月月度经常性收入", chartType: "line", unit: "万元", points: [["07", 12], ["08", 17], ["09", 16], ["10", 24], ["11", 29], ["12", 35]], insight: "2.9×", detail: "月度经常性收入从 12 万元增长至 35 万元，存量客户扩容与新增客户共同驱动。", notes: "解释 9 月波动及后续反弹。"},
      { title: "企业需要能交付的 AI", subtitle: "从单次问答跨越到业务执行", leftTitle: "现有工作流", rightTitle: "Northstar 工作流", rows: [["信息散落在多套系统", "连接内部知识与业务接口"], ["大量任务依赖人手转录", "自动执行可审核的跨系统任务"], ["成果缺乏稳定验收口径", "持续追踪完成率与人工复核结果"]], notes: "用同一订单的前后对照说明节省。"},
      { title: "融资后的十八个月", subtitle: "计划融资 2,000 万元，用于产品与市场扩张", milestones: [["M03", "模板上线", "发布三个行业自动化模板"], ["M06", "交付扩容", "上线组织权限与审核能力"], ["M12", "区域拓展", "落地两家生态伙伴"], ["M18", "增长验证", "验证可复制的获客与续约模型"]], notes: "说明每一阶段的关键验证条件。"},
      { title: "执行层的 AI 工作台", subtitle: "把业务步骤接在一起，每一步都可追踪。", tags: ["多系统连接", "人工复核", "执行记录"], imageAlt: "Northstar 系统视觉", notes: "替换为真实产品截图。"},
      { title: "一起建立企业的下一层生产力。", subtitle: "期待与你聊聊种子轮。", contact: "founders@example.com", qrLabel: "安排下一次会谈", notes: "给听众留出提问时间。"}
    ]),
    scenario("launch", "产品发布", "apple-obsidian", "产品亮相、关键参数、使用场景与预约入口", "FORM® 产品发布会", [
      { title: "灵感，\n即刻发生。", subtitle: "FORM One · 为创作者打造的新一代视觉工作台", signal: "FORM ONE / WORLD PREMIERE", notes: "停顿两秒，等主标题完全入场后介绍产品。"},
      { title: "速度，摸得着。", subtitle: "FORM One 产品参数", metrics: [["启动响应", 0.8, "", "秒", "本地工作区实测示例"], ["画布精度", 4, "", "K", "高精度演示级画布"], ["原型迭代", 3.2, "", "×", "相对旧工作流"], ["预设组合", 48, "", "组", "覆盖创作到交付"]], notes: "结合实际项目体感解释性能。"},
      { title: "创作时间，还给创作。", subtitle: "典型 60 分钟项目的时间组成", chartType: "bar", unit: "分钟", points: [["找灵感", 8], ["搭画布", 6], ["创作", 35], ["交付", 11]], insight: "35 分钟", detail: "在同一个工作区处理编排与交付，把过半时间留给创作本身。", notes: "说明统计来自示例任务。"},
      { title: "一个想法，直接走到成品。", subtitle: "让工作从创作者思路出发", leftTitle: "过去的流程", rightTitle: "FORM One", rows: [["在多种格式之间往返", "工作区内统一组织素材"], ["多个工具重复编辑", "拖拽、编辑、预览同步完成"], ["交付需要额外整理", "直接输出可分享的成果"]], notes: "为后面的演示留下悬念。"},
      { title: "从此刻开始", subtitle: "发布路线", milestones: [["今天", "正式亮相", "开放官网预约"], ["12 月", "创作者内测", "首批创作者加入试用"], ["Q1", "公开发布", "上线团队工作区"], ["Q2", "开放生态", "引入创作者模板市场"]], notes: "说清首批预约方式。"},
      { title: "FORM One", subtitle: "重新想象你的创作桌面。", tags: ["4K 画布", "实时检查", "一键交付"], imageAlt: "FORM One 产品主视觉", notes: "请放入发布会主 KV 或产品实拍。"},
      { title: "现在，开始你的下一件作品。", subtitle: "FORM One 首批预约开放。", contact: "hello@example.com", qrLabel: "扫码预约体验", notes: "为二维码留至少十秒。"}
    ]),
    scenario("agency", "方案提案", "swiss-kinetic", "工作室提案、目标拆解、服务边界与项目报价", "KONTRAST® 创意事务所", [
      { title: "设计，\n推动增长。", subtitle: "KONTRAST® · 品牌升级与数字增长提案", signal: "CLIENT PROJECT / PROPOSAL", notes: "用一句话复述客户此阶段的首要目标。"},
      { title: "把目标写进验收标准", subtitle: "项目计划与范围", metrics: [["项目周期", 6, "", "周", "按周同步客户进度"], ["交付模块", 4, "", "组", "策略、视觉、页面、交接"], ["页面规格", 3, "", "档", "桌面、平板、手机"], ["基础报价", 12.8, "¥", "万", "含约定范围内的设计与制作"]], notes: "明确哪些费用包含在基础报价。"},
      { title: "前置策略，集中制作", subtitle: "按项目阶段分配工作量", unit: "人天", points: [["策略", 8], ["设计", 16], ["制作", 13], ["验收", 5]], insight: "42 人天", detail: "关键设计评审安排在制作前，降低后段反复调整的成本。", notes: "解释评审节点对工期的影响。"},
      { title: "建立能沿用的品牌系统", subtitle: "视觉升级同时解决经营痛点", leftTitle: "客户现状", rightTitle: "提案结果", rows: [["对外触点的视觉不一致", "建立跨媒介视觉规范"], ["页面同时承载多条主线", "围绕主要受众梳理阅读路径"], ["每次活动从头做素材", "交付可复用活动模板"]], notes: "展示一处渠道触点改版预期。"},
      { title: "六周推进路径", subtitle: "每个阶段均有可检查的阶段成果", milestones: [["W01", "策略定位", "访谈、对标与策略评审"], ["W02–03", "视觉系统", "核心方向、组件与关键界面"], ["W04–05", "页面制作", "响应式制作与内容走查"], ["W06", "验收交接", "修改确认、源文件与操作说明"]], notes: "确认客户侧审批负责人与日程。"},
      { title: "方向预演", subtitle: "一套能覆盖对外触点的视觉语言", tags: ["品牌主视觉", "数字界面", "运营模板"], imageAlt: "提案视觉方向概念图", notes: "放实际方案关键画面。"},
      { title: "把下一步定下来。", subtitle: "确认项目范围与启动档期。", contact: "studio@example.com", qrLabel: "添加项目联系人", notes: "确认客户反馈和下一次会议时间。"}
    ])
  ];
  const api = { presets, slideTypes, createSlide };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.DECKBLAST_PRESETS = api;
})(typeof window === "undefined" ? null : window);
