(() => {
  "use strict";

  const key = "tide-trade-missions.v1" + (window.COURSE?.photoStatus ? ".demo" : "");
  const n = (label, answer) => ({ label, answer, type: "number" });
  const c = (label, answer, ...choices) => ({ label, answer, choices });
  const dates = [
    [
      ["quote", "accept", "银行柜台 · 这笔钱怎么换", [43, 41], "美元标价以美元为基准货币。USD/CNY 表示 1 美元值多少人民币。向银行卖美元看左边的买入价，买美元看右边的卖出价。",
        v => ["港口银行报 USD/CNY 7.08 / 7.12。你收到 " + (100 + 25 * v) + " 美元，要全部卖给银行。",
          [c("把哪一档写上兑换单？", "7.08", "7.08", "7.12"), n("人民币实收（元）", (100 + 25 * v) * 7.08),
            c("站在中国境内看，USD/CNY 属于", "直接标价", "直接标价", "间接标价"),
            c("换成 EUR/USD 属于", "非美元标价", "美元标价", "非美元标价")]],
        "银行买入你的美元，取左边 7.08。用美元数量乘 7.08 得到人民币。固定外币数量、用本币表示价格，叫直接标价。EUR/USD 固定 1 欧元，美元在后，属于非美元标价。"],
      ["annual", "prepare", "财务台 · 给远期汇价验单位", [41, 43], "基础汇率通常是本币对关键货币的报价。美元在前时，远期价高于即期价，美元远期升水。把这段变动按月数折成年率。",
        v => ["即期 7.00 元／美元，" + (v % 2 ? "6 个月远期 7.14" : "3 个月远期 7.07") + " 元／美元。用简单年化，填百分数的数字。",
          [c("给美元贴什么标签？", "升水", "升水", "贴水", "平价"), n("升水年率（%）", 4)]],
        "先算（远期价 − 即期价）÷ 即期价，再乘 12 ÷ 月数。"],
      ["ledger", "close", "财务台 · 排好两笔分录", [38, 34], "同一笔国际交易写一借一贷，金额相同。出口是贷方。钱进境外银行，对外资产增加，放借方。",
        v => [v % 2 ? "公司为海外客户做远程检验，收 480 美元并存入境外账户。" : "公司出口瓷杯，收 600 美元并存入境外账户。",
          [c("贷方科目", v % 2 ? "服务出口" : "货物出口", "货物出口", "服务出口", "境外银行存款增加"),
            c("借方科目", "境外银行存款增加", "货物出口", "服务出口", "境外银行存款增加"), n("两边各记多少美元？", v % 2 ? 480 : 600)]],
        "出口进入经常账户，境外银行存款进入金融账户。账表的借贷相等，单个账户仍可能有顺差。"]
    ],
    [
      ["triangle", "accept", "银行柜台 · 比三条成交报价", [17, 18], "先用银行可成交的买卖价，再检查能不能换回原币。客户卖基准币用买入价，客户买基准币用卖出价。",
        v => [v % 2 ? "你有 $1,200。EUR/USD＝1.18／1.20，EUR/HKD＝10.00／10.10，USD/HKD＝7.76／8.00。比较从美元出发的闭环。" :
          "你有 $960。EUR/USD＝1.18／1.20，EUR/HKD＝10.00／10.10，USD/HKD＝7.76／8.00。比较从美元出发的闭环。",
          [c("第一笔买哪种货币？", "欧元", "欧元", "港元"), c("第二笔换哪种货币？", "港元", "美元", "港元"),
            n("最后回到多少美元？", v % 2 ? 1250 : 1000)]],
        "美元 ÷ 1.20 买欧元，欧元 × 10.00 卖成港元，港元 ÷ 8.00 买回美元。试算反向：美元 × 7.76 ÷ 10.10 × 1.18，换回更少。"],
      ["offshore", "prepare", "融资台 · 给短期借款分档", [27], "离岸美元是在美元发行地之外融通的美元。离岸市场方便国际融资，也会传递资金短缺和风险。",
        v => [v % 2 ? "船期缺 90 天周转金，准备向伦敦银行借美元。" : "货款下个月才到，准备向新加坡银行借 60 天美元。",
          [c("这笔资金贴什么标签？", "离岸美元", "离岸美元", "发行地本土美元", "欧元"),
            c("这笔借款按期限进哪个市场？", "货币市场", "资本市场", "货币市场", "黄金市场")]],
        "看币种的发行地和资金的融通地点。期限短，按教材框架划入货币市场。"],
      ["spread-round", "close", "收盘账本 · 比价差和实际支出", [17, 18, 27], "往返兑换时，同一家银行会按高价卖给你、低价买回来。只有净额增加的闭环才值得做。",
        v => ["离岸银行代换报 7.82／7.86 港元兑 1 美元。先买再卖同样的 " + (200 + 50 * v) + " 美元，忽略其他费用。",
          [n("往返兑换的价差成本（港元）", (200 + 50 * v) * .04)]],
        "实际成本＝美元数量 ×（卖出价 − 买入价）。两端报价都有价差，顺向亏损不能直接推出反向一定盈利。"]
    ],
    [
      ["futures-size", "accept", "货运部 · 建立期货头寸", [14], "未来要卖外币怕跌，先卖期货。未来要买外币怕涨，先买期货。合约张数＝外币敞口 ÷ 每张名义额。",
        v => ["仓里已有货，" + (v % 2 ? "到期需付 " : "出货后会收 ") + [600, 900, 1200][v % 3] + " 美元。每张期货 300 美元。",
          [c("给交易员什么指令？", v % 2 ? "买入（多头）" : "卖出（空头）", "买入（多头）", "卖出（空头）"),
            n("需要几张合约？", [2, 3, 4][v % 3])]],
        "选期货方向时，先问现货业务怕涨还是怕跌，再算需要多少张。"],
      ["bid-option", "prepare", "采购台 · 投标押哪种保护", [8], "结果未知的外币付款可以用看涨期权保护。付权利金换选择权，中了标又遇涨价才需要为这笔货行权。",
        v => ["商会投标，若中标要买 " + (400 + 100 * v) + " 美元。每美元期权费 0.10 元。要求防涨并保留放弃权。",
          [c("签哪份合同？", "买入美元看涨期权", "卖出美元期货", "签必须买美元的远期", "买入美元看涨期权"),
            n("现在付多少权利金（元）？", (400 + 100 * v) / 10)]],
        "买看涨得到买入美元的权利，权利金无论是否中标都先付。远期要求履约。"],
      ["futures-pnl", "close", "收盘账本 · 合并期货和现货", [14], "空头开仓卖出、平仓买回。期货盈亏以高卖低买计算，现货收入变化再与它相加。",
        v => ["商会收 " + (600 + 300 * v) + " 美元，做等额空头。现货从 7.10 跌至 6.80，期货从 7.08 跌至 6.82。",
          [n("期货盈利（元）", (600 + 300 * v) * .26), n("合计收入变化（元，少收填负数）", (600 + 300 * v) * -.04)]],
        "期货赚每美元 0.26 元，现货少收 0.30 元，合计每美元仍少收 0.04 元。基差变化会留下风险。"]
    ],
    [
      ["call", "accept", "票据台 · 画看涨买方", [12, 13], "横轴画到期汇价 S，纵轴画净损益。K 左侧水平在 −p，K 右侧向上；平衡点在 K＋p。",
        v => ["商会买入 1,000 美元看涨保护。K＝7.00，p＝0.10，到期 S＝" + ([7.05, 7.15, 6.95][v % 3]).toFixed(2) + "。先布置图形，再算账。",
          [c("拐点放在哪？", "7.00", "6.90", "7.00", "7.10"), c("斜线上升段放在哪？", "右侧", "左侧", "右侧"),
            n("盈亏平衡价", 7.1), n("到期总净损益（元）", [-50, 50, -100][v % 3])], "call"],
        "执行价决定是否行权，平衡点决定净盈亏。净损益＝[max(S − K, 0) − p] × 1,000。"],
      ["put", "prepare", "票据台 · 画看跌买方", [19, 12], "看跌买方在 K 左侧向右下降，在 K 右侧水平于 −p。平衡点在 K−p；卖方曲线和买方关于零轴镜像。",
        v => ["商会买入 1,000 美元看跌保护。K＝7.00，p＝0.10，到期 S＝" + ([6.95, 6.85, 7.05][v % 3]).toFixed(2) + "。",
          [c("拐点放在哪？", "7.00", "6.90", "7.00", "7.10"), c("向右下降段放在哪？", "左侧", "左侧", "右侧"),
            n("盈亏平衡价", 6.9), n("到期总净损益（元）", [-50, 50, -100][v % 3])], "put"],
        "看跌净损益＝[max(K − S, 0) − p] × 1,000。原图的看跌左侧向上，但按汇率从左到右读，曲线是下降的。"],
      ["exercise", "close", "交割台 · 行权和盈利分开记", [12, 13, 19], "价内表示行权有价值，净盈利还要把权利金赚回来。忽略交易费用时，买卖双方净损益合计为零。",
        v => [v % 2 ? "看跌买方执行价 7.00，期权费 0.10，收盘 6.95，名义额 1,000 美元。" : "看涨买方执行价 7.00，期权费 0.10，收盘 7.05，名义额 1,000 美元。",
          [c("期权是否行权？", "行权", "行权", "放弃"), n("卖方净损益（元）", 50)]],
        "行权回收每美元 0.05 元，未补回 0.10 元权利金，买方净亏 50 元，卖方净赚 50 元。"]
    ],
    [
      ["systems", "accept", "港史柜 · 整理两套兑换规则", [33, 32], "金本位按单位货币的含金量定铸币平价。牙买加体系允许不同汇率安排，储备来源更分散。",
        v => ["旧票据写着 1 A 币含金 " + (12 + 3 * v) + " 克，1 B 币含金 3 克。随后切换到牙买加体系档案。",
          [n("1 A 币的铸币平价是多少 B 币？", 4 + v),
            c("牙买加体系接受何种汇率安排？", "固定与浮动可并存", "只能固定", "只能浮动", "固定与浮动可并存")]],
        "含金量比决定铸币平价，运金费用围绕平价形成上下限。牙买加体系的储备、汇率安排和国际收支调节渠道更加多样。"],
      ["rmb", "prepare", "结算台 · 给人民币用途盖章", [40], "合同写什么币是计价，实际用什么币清偿是结算。外国货币当局持有的官方资产还可以是储备。",
        v => [v % 2 ? "海外客户的发票以美元计价、实际付人民币，另一家外国央行也持有人民币债券作储备。" :
          "海外订单用人民币标价、最后用美元支付，另一家外国央行也持有人民币债券作储备。",
          [c("订单中人民币发挥什么用途？", v % 2 ? "跨境结算" : "跨境计价", "跨境计价", "跨境结算", "官方储备"),
            c("央行持有这批债券属于什么用途？", "官方储备", "跨境计价", "跨境结算", "官方储备")]],
        "识别三个动作：写合同、付货款、持有官方资产。人民币国际化可以分别体现在这三种用途。"],
      ["capital", "close", "行情台 · 资本撤离时盘点", [1], "短期资本流动快，对风险敏感，流出时可能同时冲击本币、资产价格和流动性。",
        v => ["风险偏好转冷，市场多卖 " + (180 + 30 * v) + " 万元的本币，银行今天只吸收 120 万元。",
          [n("仍待市场承接多少万元？", 60 + 30 * v), c("哪类更容易出现当日大幅撤离？", "短期证券资金", "需要长期处置的固定资产", "短期证券资金")]],
        "卖出减承接是待消化的压力。短期可交易资产反应往往较快，不能把所有跨境投资看成同一速度。"]
    ],
    [
      ["absorb", "accept", "经济组 · 拆开贸易差额", [23], "产出为 Y，国内消费、投资和政府支出合称吸收 A，贸易差额 B＝Y−A。",
        v => ["收入为 " + (1000 + 20 * v) + "，国内吸收为 1,040。措施让收入增加 30、吸收增加 10。",
          [n("调整前贸易差额", -40 + 20 * v), n("贸易差额改善多少？", 20)]],
        "原差额等于收入减吸收。变化只看新增产出减新增吸收，两次计算不能混用。"],
      ["mm", "prepare", "行情组 · 分模型并移动 MM", [28, 24], "资产市场说看资产存量供需。资产是否可完全替代区分货币论与资产组合平衡论。画 MM 时横轴本国利率，纵轴直接标价汇率。",
        v => ["分析师认为国内外资产不能完全替代。若央行" + (v % 2 ? "减少" : "增加") + "货币供给，重画 MM。",
          [c("归到哪个模型？", "资产组合平衡论", "汇率货币论", "资产组合平衡论"),
            c("MM 朝哪边整体移动？", v % 2 ? "右移" : "左移", "左移", "右移")], "mm"],
        "MM 在此坐标系向右上倾斜。给定汇率时，货币供给增加可在更低利率下出清，MM 左移，减少则右移。货币论再按价格调整速度区分弹性与黏性版本。"],
      ["swan", "close", "政策组 · 找到斯旺图 B 点", [7], "横轴国内支出 A，纵轴直接标价实际汇率 R。IB 向右下，EB 向右上；向右更容易通胀或赤字，向上是实际贬值。",
        v => [v % 2 ? "先分别看两条线。现在经济在两条均衡线正左侧，定位后判断是否应扩内需来缓解失业。" :
          "经济在教材 B 点：通胀、赤字。把支出和实际汇率移向两条线交点。",
          v % 2 ? [c("在两条线左侧是什么组合？", "失业、盈余", "失业、盈余", "通胀、赤字"),
            c("缓解失业，支出往哪边？", "向右", "向左", "向右")] :
            [c("国内支出 A", "向左", "向左", "向右"), c("实际汇率 R", "向上", "向上", "向下")], "swan"],
        "同一 R 下，IB 右边通胀、左边失业；EB 右边赤字、左边盈余。B 点向左收紧支出、向上实际贬值，两个目标需要两个可用工具。"]
    ],
    [
      ["trinity", "accept", "政策会 · 给三元悖论留一条边", [2], "固定汇率、资本自由流动、独立货币政策，最多同时完全实现两个。画三角时，一条边连接能同时选的两个目标。",
        v => [v % 2 ? "商会所在经济体坚持资金自由进出和独立调利率。" : "商会所在经济体坚持固定汇率和资本自由流动。",
          [c("留下哪一项无法兼顾？", v % 2 ? "固定汇率" : "独立货币政策", "固定汇率", "独立货币政策", "资本自由流动")], "triangle"],
        "固定汇率下，央行须干预以抵消资本流动，国内利率难以持久独立。若要保留独立货币政策和自由流动，则要让汇率调整。"],
      ["bp-fiscal", "prepare", "政策会 · 固定汇率下扩张财政", [5], "三张 BP 图都先画横轴收入 Y、纵轴利率 r、水平 BP。资本完全流动时，最终利率回到世界利率。",
        v => ["政府" + (v % 2 ? "减税" : "增加支出") + "。固定汇率、资本完全流动，央行干预不冲销，依次移动曲线。",
          [c("第一条曲线怎样动？", "IS 右移", "IS 右移", "LM 右移"),
            c("维持汇率的干预", "买外汇卖本币", "卖外汇买本币", "买外汇卖本币", "不干预"),
            c("第二条曲线怎样动？", "LM 右移", "LM 右移", "LM 复位"), c("最终收入", "提高", "提高", "不变")], "fiscal"],
        "IS 右移，利率暂升，资本流入。央行买外汇投放本币，LM 右移，最终 Y 增加、利率仍在 BP。看红线正文引用的图 9-9；照片上方是别的资本流动条件。"],
      ["bp-fixed", "close", "政策会 · 固定汇率下扩张货币", [4], "资本完全流动，画水平 BP。固定汇率遭遇贬值压力时，央行卖外汇、收回本币。",
        v => ["本国央行" + (v % 2 ? "降低政策利率，投放本币" : "先增加货币供给") + "。固定汇率、完全资本流动。",
          [c("第一条曲线怎样动？", "LM 右移", "IS 右移", "LM 右移"),
            c("维持汇率的干预", "卖外汇买本币", "卖外汇买本币", "买外汇卖本币", "不干预"),
            c("第二步曲线怎样动？", "LM 复位", "LM 复位", "IS 右移"), c("最终收入", "不变", "提高", "不变")], "fixed"],
        "LM 右移导致利率暂降、资本外流。央行卖外汇买本币，货币扩张被抵消，LM 回原位，Y 不变。红线引用图 9-12，上方图不适合完全流动题。"],
      ["bp-float", "close", "政策会 · 浮动汇率下扩张货币", [3], "仍先画水平 BP。浮动汇率可以调整，央行没有维持固定价的义务。",
        v => ["央行" + (v % 2 ? "降低政策利率，并增加流动性" : "增加货币供给") + "。浮动汇率、完全资本流动。",
          [c("第一条曲线怎样动？", "LM 右移", "IS 右移", "LM 右移"),
            c("资本外流后汇率如何反应？", "本币贬值", "央行卖外汇保汇率", "本币贬值", "本币升值"),
            c("第二条曲线怎样动？", "IS 右移", "IS 右移", "LM 复位"), c("最终收入", "提高", "提高", "不变")], "floating"],
        "LM 右移，利率暂降引发资本外流。本币贬值使模型中的净出口增加，IS 右移；最终 Y 增加、利率回到 BP。红线引用图 9-20，照片上方的非完全流动图不能照搬。"]
    ]
  ];
  const tasks = dates.flatMap((day, index) => day.map(([id, phase, title, pages, lesson, exercise, explanation]) =>
    ({ id, day: index + 1, phase, title, pages, lesson, exercise, explanation })));


  const supplements = [
    { id: "supp-account", day: 1, title: "补充 · 认币种与记外部资产", pages: [42, 35, 36, 37, 39],
      lesson: "交易记一段时期的流量。居民按经济利益中心认定。储备资产增加按传统分录记借，减少记贷；债务豁免通常属于资本转移。",
      exercise: v => ["本周居民企业收到 " + (v % 2 ? "日本" : "欧元区") + " 客户以当地货币给出的报价。央行同时从非居民买入储备资产，另有政府对外债务豁免。",
        [c("报价币种代码", v % 2 ? "JPY" : "EUR", "JPY", "EUR", "CNY"),
          c("本周交易额", "时期流量", "时点存量", "时期流量"), c("储备增加", "借方", "借方", "贷方"),
          c("储备减少", "贷方", "借方", "贷方"), c("债务豁免", "资本转移", "初次收入", "资本转移")]],
      explanation: "EUR 是欧元，JPY 是日元。居民以主要经济利益中心认定。传统借贷下，储备增加记借，减少记贷，债务豁免归资本转移。" },
    { id: "supp-markets", day: 2, title: "补充 · 报远期价、选交易市场", pages: [20, 25, 21, 22, 26],
      lesson: "固定远期指定日期，择期远期可在窗口内交割且仍须履约。按题设无符号点数前小后大时，两边分别加；不同期限和业务用不同市场。",
      exercise: v => ["即期 7.1000／7.1200，无符号远期点数 " + (v % 2 ? "20 / 40" : "30 / 50") + "，每点 0.0001。到账确定但具体日子浮动，周转金借 90 天。另有一笔一年期报价，即期 7.00 元／美元，人民币与美元年利率分别为 5% 和 2%。忽略交易成本。",
        [n("远期银行买入价", v % 2 ? 7.102 : 7.103), n("远期银行卖出价", v % 2 ? 7.124 : 7.125),
          c("交割日未定用什么？", "择期远期", "固定日远期", "择期远期"), c("90 天融资去哪？", "货币市场", "资本市场", "货币市场"),
          c("五年境外债券融资去哪？", "资本市场", "资本市场", "外汇市场"),
          n("按抵补利率平价计算一年期远期汇率（保留两位小数）",7.21)]],
      explanation: "把远期点数换成小数再加到即期价两边。一年期平价为 7 × 1.05 ÷ 1.02 ≈ 7.21。择期窗口如用两个代表报价，银行买价取较低、卖价取较高。工具各司其职：即期换货币，远期定未来汇价，掉期将不同日期的反向交易组合。" },
    { id: "supp-risk", day: 3, title: "补充 · 识别风险与核对期货保证金", pages: [9, 10, 11, 15, 16],
      lesson: "具体应收应付受汇率影响是交易风险，报表换算是折算风险，长期竞争力是经济风险。期货逐日结算，亏损会影响保证金。",
      exercise: v => ["进口商未来要付款，今日先做等额期货，覆盖 " + (500 + 100 * v) + " 美元。期货结算价从 7.10 到 7.18。财务另外合并海外子公司报表。",
        [c("未来买美元应先怎么做？", "做多期货", "做空期货", "做多期货"), n("今天期货结算盈亏（元）", (500 + 100 * v) * .08),
          c("合并报表中币值变动属于", "折算风险", "交易风险", "折算风险", "经济风险"),
          c("汇率持续变动导致海外竞争力下降属于", "经济风险", "交易风险", "折算风险", "经济风险")]],
      explanation: "多头随期货价上涨获利，差额每日计入保证金账。实际应付款价值发生变化属于交易风险，报表折算和长期经营风险须分开识别。" },
    { id: "supp-ppp", day: 6, title: "补充 · 用同篮商品估算购买力平价", pages: [29, 30, 31],
      lesson: "绝对购买力平价用国内同篮价格除以国外价格。相对平价用通胀因子修正原有汇率。",
      exercise: v => ["相同商品篮子在国内 " + (350 + 50 * v) + " 元、国外 50 美元。国内价格涨 10%，国外不变。",
        [n("原先绝对平价（元／美元）", 7 + v), n("按相对购买力平价的新报价", (7 + v) * 1.1)]],
      explanation: "原比价是国内价格除以国外价格。再乘 1.10 ÷ 1.00。运输、关税和非贸易品会让实际汇率偏离这个模型。" },
    { id: "supp-mix", day: 7, title: "补充 · 给政策目标搭配工具", pages: [6],
      lesson: "支出增减工具改变总需求，支出转换工具改变对国内外商品的相对需求。内外两个独立目标需要足够多的独立工具。",
      exercise: v => [v % 2 ? "直接标价的实际汇率下降，同时财政支出减少。确认政策含义。" : "直接标价的实际汇率上升，同时财政支出减少。确认政策含义。",
        [c("汇率动作", v % 2 ? "本币实际升值" : "本币实际贬值", "本币实际升值", "本币实际贬值"),
          c("财政支出减少属于", "支出增减", "支出增减", "支出转换"), n("两个独立目标需要至少几个独立有效工具？", 2),
          c("蒙代尔经典政策指派中，固定汇率下如何分工？","财政管内部，货币管外部","财政管外部，货币管内部","财政管内部，货币管外部")]],
      explanation: "按直接标价读升降方向。财政变化改变支出总量，汇价改变相对价格和需求方向。蒙代尔经典指派中，财政侧重就业和物价，货币侧重国际收支。" }
  ];

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(text, click, secondary = false) {
    const node = el("button", text, secondary ? "mission-button is-secondary" : "mission-button");
    node.type = "button";
    node.addEventListener("click", click);
    return node;
  }

  function svgNode(tag, attrs, text) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([name, value]) => node.setAttribute(name, value));
    if (text) node.textContent = text;
    return node;
  }

  function chart(kind, values, v) {
    const svg = svgNode("svg", { viewBox: "0 0 480 250", role: "img", "aria-label": "随业务操作变化的教学示意图", class: "mission-chart" });
    const line = (d, cls = "axis") => svg.append(svgNode("path", { d, class: cls }));
    const text = (x, y, label) => svg.append(svgNode("text", { x, y }, label));
    const point = (cx, cy) => svg.append(svgNode("circle", { cx, cy, r: 5, class: "dot" }));
    const arrow = ([x, y], [toX, toY]) => {
      const distance = Math.hypot(toX - x, toY - y);
      if (distance < 1) return;
      const dx = (toX - x) / distance;
      const dy = (toY - y) / distance;
      line("M" + x + " " + y + "L" + toX + " " + toY + "m" + (-8 * dx - 4 * dy) + " " + (-8 * dy + 4 * dx) +
        "l" + (8 * dx + 4 * dy) + " " + (8 * dy - 4 * dx) + "l" + (-8 * dx + 4 * dy) + " " + (-8 * dy - 4 * dx), "line-c");
    };
    if (kind === "triangle") {
      line("M243 46L96 195H392Z", "line-a");
      text(195, 29, "独立货币政策"); text(25, 221, "固定汇率"); text(338, 221, "资本自由流动");
      const excluded = { "固定汇率": [96, 195], "独立货币政策": [243, 46], "资本自由流动": [392, 195] }[values[0]];
      if (excluded) point(...excluded);
      return svg;
    }
    line("M53 24V216H439");
    if (kind === "call" || kind === "put") {
      line("M53 114H436", "guide");
      text(56, 24, "净损益"); text(406, 236, "到期价 S"); text(55, 109, "0"); text(56, 167, "−期权费");
      const strike = values[0] ? 229 + (Number(values[0]) - 7) * 500 : 229;
      const left = values[1] ? values[1] === "左侧" : kind === "put";
      const slope = left ? "M76 " + (162 - (strike - 76) * .96) + "L" + strike + " 162H411" :
        "M76 162H" + strike + "L411 " + (162 - (411 - strike) * .96);
      line(slope, values[0] || values[1] ? "line-a" : "guide");
      line("M" + strike + " 162V216", "guide");
      text(strike - 23, 234, "拐点 K");
      const even = String(values[2] || "").trim();
      if (even && Number.isFinite(Number(even))) {
        const x = Math.max(55, Math.min(434, 229 + (Number(even) - 7) * 500));
        line("M" + x + " 114V216", "guide");
        point(x, 114); text(x - 21, 101, "平衡价");
      }
      return svg;
    }
    if (kind === "mm") {
      text(52, 24, "直接标价汇率"); text(389, 237, "本国利率");
      line("M105 188L352 54", "guide");
      const shift = values[1] === "左移" ? -46 : values[1] === "右移" ? 46 : 0;
      line("M" + (105 + shift) + " 188L" + (352 + shift) + " 54", "line-a");
      text(359 + shift, 54, "MM");
      return svg;
    }
    if (kind === "swan") {
      text(53, 24, "实际汇率 R"); text(370, 237, "国内支出 A");
      line("M102 48L390 192", "line-a"); line("M102 192L390 48", "line-b");
      text(393, 197, "IB"); text(393, 48, "EB");
      const start = v % 2 ? [166, 120] : [326, 151];
      const horizontal = v % 2 ? values[1] : values[0];
      const x = start[0] + (horizontal === "向左" ? -80 : horizontal === "向右" ? 80 : 0);
      const y = start[1] + (! (v % 2) && values[1] === "向上" ? -31 : ! (v % 2) && values[1] === "向下" ? 31 : 0);
      arrow(start, [x, start[1]]);
      arrow([x, start[1]], [x, y]);
      point(...start); text(start[0] + 8, start[1] + 15, "B");
      point(246, 120); text(252, 111, "E");
      if (x !== start[0] || y !== start[1]) point(x, y);
      return svg;
    }
    text(53, 24, "利率 r"); text(401, 237, "收入 Y");
    line("M57 125H431", "line-b"); text(367, 116, "BP = r*");
    const first = values[0] || "";
    const second = values[2] || "";
    const isShift = first === "IS 右移" || second === "IS 右移" ? 46 : 0;
    const lmShift = second === "LM 复位" ? 0 : first === "LM 右移" || second === "LM 右移" ? 46 : 0;
    if (isShift) line("M100 45L364 205", "guide");
    if (lmShift) line("M100 205L364 45", "guide");
    if (second === "LM 复位" && first === "LM 右移") line("M146 205L410 45", "guide");
    line("M" + (100 + isShift) + " 45L" + (364 + isShift) + " 205", "line-a");
    line("M" + (100 + lmShift) + " 205L" + (364 + lmShift) + " 45", "line-c");
    text(367 + isShift, 211, "IS"); text(367 + lmShift, 49, "LM");
    const start = [232, 125];
    const middle = [255, first === "IS 右移" ? 111 : 139];
    const end = [232 + (isShift + lmShift) / 2, 125 + (lmShift - isShift) * 80 / 264];
    point(...start); text(201, 117, second === "LM 复位" && !isShift ? "E₀＝E₂" : "E₀");
    if (first) {
      arrow(start, middle); point(...middle);
      text(256, middle[1] + (middle[1] > 125 ? 15 : -8), "E₁");
    }
    if (second) {
      arrow(first ? middle : start, end); point(...end);
      if (end[0] !== start[0] || end[1] !== start[1]) text(end[0] + 8, end[1] + 14, "E₂");
    }
    return svg;
  }

  function load() {
    try {
      const state = JSON.parse(localStorage.getItem(key));
      if (state?.version === 1 && state.records && typeof state.records === "object") return state;
    } catch {}
    return { version: 1, mode: "learn", records: {} };
  }

  function attach(root, context) {
    const state = load();
    let current = null;
    let opener = null;

    function save() {
      try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
    }

    const record = task => state.records[task.id];
    const done = task => Boolean(record(task)?.passed);
    const all = [...tasks, ...supplements];
    const due = day => all.filter(task => task.day === day);
    const totals = (items = all) => ({
      total: items.length,
      done: items.filter(done).length,
      first: items.filter(task => record(task)?.firstCorrect === true).length,
      review: items.filter(task => record(task) && !record(task).lastCorrect).length
    });

    function openDialog() {
      if (current?.open) return current;
      const dialog = el("dialog", undefined, "tide-mission");
      const body = el("div", undefined, "mission-dialog-content");
      current = dialog;
      opener = document.activeElement;
      dialog.append(body);
      dialog.addEventListener("close", () => {
        dialog.remove();
        current = null;
        context.update();
        if (opener?.isConnected) opener.focus();
        else root.querySelector(".tide-mission-entry")?.focus({ preventScroll: true });
      }, { once: true });
      root.append(dialog);
      dialog.showModal();
      return dialog;
    }

    function screen(title, label) {
      const dialog = openDialog();
      const body = dialog.firstElementChild;
      const header = el("header", undefined, "mission-header");
      const copy = el("div");
      copy.append(el("p", label), el("h2", title));
      copy.lastChild.id = "mission-title";
      copy.lastChild.tabIndex = -1;
      dialog.setAttribute("aria-labelledby", "mission-title");
      header.append(copy);
      if (window.TideSound) header.append(window.TideSound.mini());
      header.append(button("返回港口", () => dialog.close(), true));
      const content = el("div", undefined, "mission-body");
      body.replaceChildren(header, content);
      copy.lastChild.focus({ preventScroll: true });
      dialog.scrollTop = 0;
      return content;
    }

    function references(task) {
      const details = el("details", undefined, "mission-reference");
      details.append(el("summary", "来源页 · PDF " + task.pages.map(page => String(page).padStart(2, "0")).join("、")));
      const photos = Array.isArray(window.COURSE?.photos) ? window.COURSE.photos : [];
      const links = task.pages.map(page => photos.find(item => item.pdfPage === page || item.id === "pdf-" + String(page).padStart(2, "0")))
        .filter(item => item && /^materials\/[0-9]{2}\.jpg$/.test(item.src));
      if (!links.length) details.append(el("p", "当前版本未附原图，可在游戏内完成这条委托。"));
      links.forEach(photo => {
        const figure = el("figure", undefined, "mission-photo");
        const img = el("img");
        img.alt = photo.title;
        img.loading = "lazy";
        img.src = photo.src;
        const caption = el("figcaption");
        caption.append(el("span", (photo.bookPage ? "书页 " + photo.bookPage + " · " : "") + photo.title),
          button("放大／复原", () => figure.classList.toggle("is-zoomed"), true));
        const scroll = el("div", undefined, "mission-photo-viewport");
        scroll.append(img);
        figure.append(caption, scroll);
        details.append(figure);
      });
      return details;
    }

    function play(task) {
      const previous = record(task);
      const variant = (previous?.attempts || 0) % 3;
      const [prompt, slots, diagram] = task.exercise(variant);
      const real = task.id==="quote" && !previous && context.order?.();
      const actual=real && context.day()===1;
      const body = screen(task.title, "第 " + task.day + " 天 · " + (task.id.startsWith("supp-") ? "补充实操" : "考点委托"));
      current.dataset.task = task.id;
      const progress = totals(due(task.day));
      body.append(el("div","本组已盖章 " + progress.done + " / " + progress.total + " · 自选练习","mission-count"));
      const lesson = el("div", undefined, "mission-lesson");
      lesson.append(el("strong", "角色提示"), el("p", task.lesson));
      body.append(lesson);
      window.TideCoach?.mount(body, task);
      if (actual) {
        if (real.kind==="import") {
          slots[0].answer="7.12";
          slots[1]=n("需备人民币（元）",real.usd*7.12);
          body.append(el("p","你要付 "+real.usd+" 美元。假设全额在银行购汇，当前 USD/CNY 为 7.08 / 7.12，你要准备多少人民币？","mission-prompt"));
        } else {
          slots[1].answer=real.usd*7.08;
          body.append(el("p","这单将收到 "+real.usd+" 美元。银行此刻报 USD/CNY 7.08 / 7.12，如果按现在的价格全换回人民币，你能拿到多少？收盘后才实际结汇。","mission-prompt"));
        }
      } else body.append(el("p", prompt, "mission-prompt"));
      const form = el("form", undefined, "mission-form");
      const figure = el("div", undefined, "mission-diagram");
      if (diagram) form.append(figure);
      const controls = slots.map((slot, index) => {
        const label = el("label");
        const input = el(slot.type === "number" ? "input" : "select");
        input.name = "step-" + (index + 1);
        input.required = true;
        if (slot.type === "number") {
          input.type = "number";
          input.step = "any";
          input.inputMode = "decimal";
        } else {
          const placeholder = el("option", "选一项");
          placeholder.value = "";
          input.append(placeholder, ...slot.choices.map(choice => el("option", choice)));
        }
        label.append(el("span", (index + 1) + ". " + slot.label), input);
        form.append(label);
        return input;
      });
      if (diagram) {
        const draw = () => figure.replaceChildren(chart(diagram, controls.map(input => input.value), variant));
        controls.forEach(input => input.addEventListener("input", draw));
        draw();
      }
      const actions = el("div", undefined, "mission-actions");
      const submit = el("button", "提交业务单", "mission-button");
      submit.type = "submit";
      actions.append(submit, button("稍后处理", () => current.close(), true));
      form.append(actions);
      form.addEventListener("submit", event => {
        event.preventDefault();
        if (submit.disabled) return;
        submit.disabled = true;
        const misses = slots.flatMap((slot, index) => {
          const input = controls[index].value;
          const success = slot.type === "number" ? input !== "" && Math.abs(Number(input) - slot.answer) < .00005 : input === slot.answer;
          return success ? [] : [index];
        });
        const correct = misses.length === 0;
        const old = record(task) || {};
        state.records[task.id] = {
          attempts: (old.attempts || 0) + 1, firstCorrect: old.firstCorrect ?? correct, passed: Boolean(old.passed || correct),
          lastCorrect: correct, correctCount: (old.correctCount || 0) + Number(correct)
        };
        save();
        const feedback = el("div", undefined, "mission-feedback " + (correct ? "is-right" : "is-wrong"));
        feedback.setAttribute("role", "status");
        feedback.tabIndex = -1;
        feedback.append(el("strong", correct ? old.passed ? "业务单核对通过" : "业务单通过 · +1 知识印章" :
          "需要调整第 " + misses.map(index => index + 1).join("、") + " 步"),
          el("p", actual && real.kind==="import" ? "你要买美元，银行卖出美元，用右边的 7.12 乘以美元数量。USD/CNY 在中国是直接标价，EUR/USD 以欧元为基准，是非美元标价。":task.explanation));
        const expected = slots.map(slot => String(Number.isFinite(slot.answer) ? Number(slot.answer.toFixed(4)) : slot.answer));
        feedback.append(el("p", "核对结果 · " + expected.join(" → ")));
        if (correct && due(task.day).every(done)) {
          feedback.append(el("strong","第 "+task.day+" 天的自选练习已全部盖章。"));
        }
        const next = !correct ? button("再试一笔", () => play(task)) :
          button("回到原业务", () => current.close());
        actions.replaceChildren(next, button("委托簿", () => notebook(task.day), true));
        const link=sectionFor(task);
        if(correct && link) actions.append(button("换个情境抽查",()=>check(choose(pool.filter(q=>q.node===link))),true));
        controls.forEach(control => { control.disabled = true; });
        if (diagram && !correct) {
          figure.prepend(el("strong","你的图"));
          figure.append(el("strong","核对图"),chart(diagram, expected, variant));
        }
        form.insertBefore(feedback, actions);
        feedback.focus();
      });
      body.append(form);
      const topic=sectionFor(task)?.lesson;
      if(topic) {
        const lessonNotes=el("details",undefined,"mission-review");
        lessonNotes.append(el("summary","想弄懂原理 · "+topic.title),el("p",topic.concept),el("p",topic.example));
        if(task.id==="supp-markets") lessonNotes.append(el("p",lessons.find(l=>l.id==="exchange-theories")?.concept));
        body.append(lessonNotes);
      }
      body.append(references(task));
    }

    // 先在业务里学，抽查时收起提示。抽查记录独立于经营和印章。
    const branches = [
      ["接单与记账", [["外汇标价","fx-quotes","quote annual"],["国际收支","bop-ledger","ledger supp-account"]]],
      ["银行与融资", [["离岸市场","financial-markets","offshore spread-round"],["远期与套汇","spot-forward-arbitrage","triangle supp-markets"]]],
      ["避险与损益", [["期货套保","futures-hedge","futures-size futures-pnl"],["外汇期权","currency-options","call put exercise"],["风险管理","corporate-fx-risk","bid-option supp-risk"]]],
      ["市场与政策", [["货币体系","monetary-systems","systems rmb capital"],["汇率决定","exchange-theories","mm supp-ppp"],["吸收分析","bop-theories","absorb"],["斯旺图","swan-policy","swan supp-mix"],["三元悖论与 BP","mundell-fleming","trinity bp-fixed bp-float bp-fiscal"]]]
    ];
    const lessons = window.COURSE?.lessons || [];
    const nodes = branches.flatMap(([,list])=>list.map(([label,id,ids])=>({
      label, lesson:lessons.find(l=>l.id===id), items:all.filter(t=>ids.split(" ").includes(t.id))
    }))).filter(n=>n.lesson);
    const sectionFor = task => nodes.find(n=>n.items.includes(task));
    state.checks ||= {};
    const pool = nodes.flatMap(node=>node.lesson.questions.map((question,index)=>({
      node, question, index, key:node.lesson.id+"-"+index
    })));
    const result = q => state.checks[q.key];
    const choose = list => list.find(q=>result(q)?.ok===false) || list.find(q=>!result(q)) || list.slice().sort((a,b)=>result(a).at-result(b).at)[0];

    // 追问放在同一对话栏里。听过和答对分别记录。
    const questions={
      quote:"为什么卖美元看左边？", annual:"远期贵一点，换成年率呢？", ledger:"一笔回款为什么记两次？",
      "supp-account":"货款、存款和储备有什么不同？",
      triangle:"绕道港元能多换钱吗？", offshore:"为什么去新加坡借美元？",
      "spread-round":"来回换一次损失多少？","supp-markets":"船期没定怎么锁价？",
      "futures-size":"几张合约才够？","bid-option":"没中标怎么办？","futures-pnl":"做了期货还会亏吗？",
      "supp-risk":"保证金为什么不够了？",call:"付美元，怎么防涨？",put:"收美元，怎么防跌？",
      exercise:"行权了为什么还亏？", systems:"以前怎么靠黄金定汇率？",rmb:"人民币报价和结算一样吗？",
      capital:"钱为什么突然流走？",absorb:"产量增加就有顺差吗？", mm:"放出更多货币会怎样？",
      swan:"物价涨又有赤字怎么办？","supp-ppp":"两地商品能比出汇率吗？",
      trinity:"稳汇率还能自由降息吗？","bp-fiscal":"固定汇率下政府多花钱呢？",
      "bp-fixed":"固定汇率下央行放钱呢？","bp-float":"换成浮动汇率会怎样？","supp-mix":"谁管物价，谁管外汇？"
    };
    state.heard ||= {};
    function topics(day) {
      return due(day).map(t=>({id:t.id,label:questions[t.id],heard:!!state.heard[t.id]}));
    }
    function explain(id) {
      const task=all.find(t=>t.id===id);
      const [,fields,diagram]=task.exercise(0);
      state.heard[id]=true;
      save();
      const examples={
        call:"拿付 1,000 美元的进口单举例。执行价 7 元，每美元保费 0.10 元。到期 7.05 元时行权省了 50 元，保费却付了 100 元，保护本身还亏 50 元。到 7.10 才回本。",
        put:"出口要收美元，买看跌能保住卖价。执行价 7 元，每美元保费 0.10 元。收到 1,000 美元时市价跌到 6.95，行权多得 50 元，扣保费仍亏 50 元。跌到 6.90 才回本。",
        trinity:"如果既要钉住汇率，又允许资金自由进出，央行就很难独自调利率。红点表示放弃的目标。要保留独立调息的能力，就得让汇率浮动或限制资本流动。",
        'bp-fiscal':"假定小国、资本完全流动。政府多采购，商品需求增加，IS 右移。利率上升吸引资本流入，央行为守住汇率买外汇、投放本币，LM 也右移。收入增加，利率回到世界水平。",
        'bp-fixed':"小国资本完全流动时，央行先投放本币，LM 右移。利率下降，资金外流。为了守住固定汇率，央行卖外汇收回本币，LM 又回原地。最后收入不变。",
        'bp-float':"同样是小国、资本完全流动。LM 右移后，利率暂降，资金外流。这次央行让本币贬值，净出口增加，IS 右移，最终收入提高。"
      };
      return {label:questions[id], text:examples[id]||task.lesson,
        more:(window.TideCoach?.tips[id]||[task.explanation]).join(" "),
        figure:diagram?chart(diagram,fields.map(f=>String(f.answer)),0):null};
    }

    function branch(node) {
      const body=screen(node.lesson.title,"掌柜笔记 · 选择想聊的话题");
      delete current.dataset.task;
      for(const task of node.items) {
        body.append(button((state.heard[task.id]?"再听一次　":"问周衡　")+questions[task.id],()=>{
          context.ask(task.id);
          current.close();
        },true));
      }
      const actions=el("div",undefined,"mission-actions");
      actions.append(button("返回知识图",map,true),button("自选抽查",()=>check(choose(pool.filter(t=>t.node===node)))));
      body.append(actions);
    }

    function map() {
      const body=screen("商会知识图","国际金融 · 掌柜的航海笔记");
      delete current.dataset.task;
      const missed=pool.filter(q=>result(q)?.ok===false);
      body.append(el("p","聊过的话题 "+all.filter(t=>state.heard[t.id]).length+" / "+all.length+"　抽查最近答对 "+pool.filter(q=>result(q)?.ok).length+" / "+pool.length+"　待纠正 "+missed.length,"mission-count"),
        el("p","点开分支，让银行经理在港口讲给你听。亮起代表已经聊过。抽查和练习由你自己选择。"));
      const tree=el("div",undefined,"mission-tree");
      branches.forEach(([name,list])=>{
        const group=el("section");
        group.append(el("strong",name));
        list.forEach(([,id])=>{
          const node=nodes.find(n=>n.lesson.id===id);
          if(!node) return;
          const count={done:node.items.filter(t=>state.heard[t.id]).length,total:node.items.length};
          const items=pool.filter(q=>q.node===node);
          const btn=button(node.label+"　"+count.done+"/"+count.total,()=>branch(node),true);
          if(count.done===count.total)btn.classList.add("lit");
          const failed=items.filter(q=>result(q)?.ok===false).length;
          btn.append(el("small","抽查 "+items.filter(q=>result(q)?.ok).length+" / "+items.length+(failed?" · 错 "+failed:"")));
          group.append(btn);
        });
        tree.append(group);
      });
      const actions=el("div",undefined,"mission-actions");
      actions.append(button(missed.length?"先纠正错题":"抽查一题",()=>check(choose(pool))),button("全部七天委托",()=>notebook(),true));
      body.append(actions,tree);
    }

    function check(item) {
      const {node,question:q,index}=item;
      const lesson=node.lesson;
      const body=screen(lesson.title,"商会抽查 · 第 "+(index+1)+" / "+lesson.questions.length+" 题");
      delete current.dataset.task;
      const prompt=q.q.replace("用上面算例的三地报价","1 英镑兑 1.25 美元，1 英镑兑 10 港元，1 美元兑 7.80 港元，忽略成本");
      const choices=el("div",undefined,"mission-check");
      const feedback=el("div");
      feedback.setAttribute("role","status");
      const actions=el("div",undefined,"mission-actions");
      const part=pool.filter(t=>t.node===node);
      q.options.forEach((option,i)=>{
        const choice=button("ABCD"[i]+"　"+option,()=>{
          const ok=i===q.answer;
          state.checks[item.key]={ok,at:Date.now()};
          save();
          for(const b of choices.children)b.disabled=true;
          choices.children[q.answer].classList.add("lit");
          if(!ok)choice.classList.add("miss");
          feedback.className="mission-feedback "+(ok?"is-right":"is-wrong");
          feedback.append(el("strong",ok?"核对通过":"正确选项是 "+"ABCD"[q.answer]),el("p",q.why));
          const rest=part.filter(t=>t!==item&&!result(t)?.ok);
          if(rest.length)actions.prepend(button("同专题下一题",()=>check(choose(rest))));
          if(!ok)actions.prepend(button("再试这题",()=>check(item)));
          if(!rest.length && ok)feedback.append(el("strong","这个专题的抽查已全部答对。"));
          feedback.scrollIntoView({block:"nearest"});
        },true);
        choices.append(choice);
      });
      const notes=el("details",undefined,"mission-coach");
      notes.append(el("summary","需要帮助 · 看原理和算例"),el("p",lesson.concept),el("p",lesson.example));
      actions.append(button("返回知识图",map,true),button("回到业务练习",()=>play(node.items.find(t=>!done(t))||node.items[0]),true));
      body.append(el("p",prompt,"mission-prompt"),choices,feedback,actions,notes);
    }

    function notebook(day = 0) {
      const body = screen("考点委托簿", "潮汐商会 · 课堂重点与补充实操");
      delete current.dataset.task;
      const summary = totals();
      const choices = el("div", undefined, "mission-actions");
      choices.append(button("全部七天", () => notebook(), true), button("查看今天", () => notebook(context.day()), true));
      if(pool.length) choices.append(button("商会知识图",map,true));
      const missed=all.filter(t=>record(t) && !record(t).lastCorrect);
      if(missed.length) choices.append(button("先补错单 · "+missed.length,()=>play(missed[0])));
      const firstPending=all.filter(t=>!done(t)).sort((a,b)=>a.day-b.day)[0];
      if(firstPending) choices.append(button("继续未完成的委托",()=>play(firstPending)));
      const mapped = new Set(all.filter(done).flatMap(t=>t.pages));
      body.append(el("p","涉及的教材照片 " + mapped.size + " / 43 · 以通过的委托去重统计","mission-count"));
      body.append(el("p", "已通过 " + summary.done + " / " + summary.total + " · 首答通过 " + summary.first + " · 近期需复练 " + summary.review, "mission-stat"),
        el("p", "这里的练习随时可做，不影响经营、行情或现金。"), choices);
      const groups = day ? [day] : dates.map((_, index) => index + 1);
      groups.forEach(group => {
        const section = el("section", undefined, "mission-list");
        const counts = totals(due(group));
        section.append(el("h3", "第 " + group + " 天 · " + counts.done + " / " + counts.total));
        due(group).forEach(task => {
          const status = record(task)?.lastCorrect ? "已通过" : record(task) ? "需复练" : "待处理";
          const row = el("div", undefined, "mission-list-row");
          const text = el("div");
          text.append(el("strong", task.title), el("small", (task.id.startsWith("supp-") ? "补充 · " : "") + status + " · PDF " + task.pages.join("、")));
          row.append(text, button(done(task) ? "复练" : "处理", () => play(task), true));
          const review = el("details", undefined, "mission-review");
          review.append(el("summary", "看提示与批注"), el("p", task.lesson));
          if (record(task)) review.append(el("p", task.explanation));
          review.append(references(task));
          section.append(row, review);
        });
        body.append(section);
      });
    }

    return { totals, notebook, map, topics, explain };
  }

  window.HuiluMissions = { attach, tasks, supplements };
})();
