(() => {
  "use strict";

  const yuan = cents => "¥" + (Math.abs(cents) / 100).toFixed(2);
  const rate = cents => (cents / 100).toFixed(2);
  const result = cents => cents === 0 ? "打平" : (cents > 0 ? "净赚 " : "净亏 ") + yuan(cents);
  const choice = (id, label) => ({ id, label });
  const outcome = (delta, details, tip) => ({ delta, why: details + "，" + result(delta) + "。", tip });

  const deals = [
    {
      speaker: "安娜 · 杂货行收货员",
      offer: open => {
        const cost = open.bid * 100 - 4_900;
        return {
          pitch: "这一箱样品备货 " + yuan(cost) + "。老客户付 " + yuan(cost + 4_500) +
            " 人民币，海外客户付 100 美元（按开盘约 " + yuan(open.bid * 100) + "），要等收盘才能换回人民币。",
          help: "把两个报价都换成人民币再减成本。你手里收到的是美元，卖给银行用它的买入价。想保住 ¥45 选本币。美元买入价若高过 " + rate((cost + 4_500) / 100) + "，美元单更赚。",
          choices: [choice("cny-client", "给老客户供货，人民币结算"), choice("usd-client", "给海外客户供货，收 100 美元")]
        };
      },
      resolve: (id, open, close) => {
        const cost = open.bid * 100 - 4_900;
        const revenue = id === "cny-client" ? cost + 4_500 : close.bid * 100;
        const detail = id === "cny-client" ? "客户按合同付 " + yuan(revenue) :
          "把 100 美元按银行收盘买入价 " + rate(close.bid) + " 卖出，拿回 " + yuan(revenue);
        return outcome(revenue - cost, detail + "，扣备货 " + yuan(cost),
          "比两张订单时用同一币种算利润。收外币要比较可能成交的银行买入价。");
      }
    },
    {
      speaker: "周账房 · 银行换汇柜台",
      offer: open => {
        const firm = Math.round(open.ask / 7.76 * 100 + 80);
        return {
          pitch: "从柜台买 100 美元要 " + yuan(open.ask * 100) + "。稳价线路换 776 港元，当场按 " + (firm / 10000).toFixed(4) +
            " 元／港元锁回款（费 ¥3）。候价线路换 782 港元，晚些按收盘美元买入价除以 7.80 结算（费 ¥4）。",
          help: "人民币→美元→港元→人民币，先用银行卖出价买美元，再按路径报价计算每一笔。锁住三段才能把价差当作已知。候价路线虽然多拿港元，最后一段仍会涨跌。",
          choices: [choice("triangle-firm", "锁定三段，走 776 港元线路"), choice("triangle-close", "最后一段浮动，走 782 港元线路")]
        };
      },
      resolve: (id, open, close) => {
        const firm = id === "triangle-firm";
        const cost = open.ask * 100;
        const hkd = firm ? 776 : 782;
        const hkdRate = firm ? Math.round(open.ask / 7.76 * 100 + 80) / 10000 : close.bid / 780;
        const back = Math.round(hkd * hkdRate * 100);
        const fee = firm ? 300 : 400;
        return outcome(back - cost - fee, yuan(cost) + " 买 100 美元再换成 " + hkd + " 港元，按 " +
          hkdRate.toFixed(6) + " 元／港元收回 " + yuan(back) + "，扣手续费 " + yuan(fee),
        "看闭环最后有多少钱，再扣每一段的费用。最后一段未锁价就得留出亏损余地。");
      }
    },
    {
      speaker: "许师傅 · 货代期货台",
      offer: open => ({
        pitch: "补发样品成本 " + yuan(open.bid * 200 - 5_600) + "，晚上收 200 美元。现在可按 " +
          rate(open.bid - 4) + " 做空 1 张或 2 张模拟期货（每张 100 美元、每张费 ¥2），合约按收盘买价加 0.02 平仓。",
        help: "收美元怕跌，所以先卖期货。空头赚的是开仓价减平仓价。两张覆盖全部，一张只覆盖一半。剩下一半能享受美元上涨，也承担下跌损失。",
        choices: [choice("futures-half", "卖出 1 张，保护一半回款"), choice("futures-full", "卖出 2 张，保护全部回款")]
      }),
      resolve: (id, open, close) => {
        const lots = id === "futures-half" ? 1 : 2;
        const cost = open.bid * 200 - 5_600;
        const spot = close.bid * 200 - cost;
        const settlement = close.bid + 2;
        const futures = (open.bid - 4 - settlement) * lots * 100;
        return outcome(spot + futures - 200 * lots, "现货回款 " + yuan(close.bid * 200) + " 减备货 " + yuan(cost) +
          "，期货空头从 " + rate(open.bid - 4) + " 平在 " + rate(settlement) + "，合约" + result(futures) + "（未扣费），手续费 " + yuan(200 * lots),
        "用应收外币除以每张金额决定张数。合约和现货的报价有区别，全额也可能留下一点成本。");
      }
    },
    {
      speaker: "杜掌柜 · 投标代办",
      offer: open => ({
        pitch: "修船厂要一批进口螺栓，船期正常就成交，收 " + yuan(open.ask * 100 + 3_000) + "，要付 100 美元。大雾取消采购。可花 ¥12 买每美元 " +
          rate(open.ask + 5) + " 的差额结算看涨期权，没成交期权也有效。",
        help: "买看涨相当于给美元涨价上保险。收盘卖价高过执行价才有赔付，保费始终扣。如果怕成交时美元涨价，先算自己愿意花多少买保护。",
        choices: [choice("tender-uncovered", "参加投标，外币付款随行就市"), choice("tender-call", "参加投标，买 100 美元看涨保护")]
      }),
      resolve: (id, open, close, market) => {
        const insured = id === "tender-call";
        const strike = open.ask + 5;
        const won = !market?.delay;
        const sale = open.ask * 100 + 3_000;
        const supplier = close.ask * 100;
        const payout = insured ? Math.max(close.ask - strike, 0) * 100 : 0;
        const premium = insured ? 1_200 : 0;
        const detail = won ? "船期正常成交，收 " + yuan(sale) + "，按收盘卖出价 " + rate(close.ask) +
          " 付给供货商 " + yuan(supplier) : "大雾取消采购，没有货款收付";
        return outcome((won ? sale - supplier : 0) + payout - premium, detail +
          (insured ? "。看涨期权差额收 " + yuan(payout) + "，扣权利金 " + yuan(premium) : ""),
        "先看执行价判断行权，再扣权利金算盈利。收盘只略高于执行价时，行权仍可能没赚回保费。");
      }
    },
    {
      speaker: "黎姐 · 跨境周转台",
      offer: open => ({
        pitch: "帮邻店备一笔相当于 160 美元的周转金，资金原额当日退回，服务费 ¥32。可付 ¥16 走人民币委托结算，或按 " +
          rate(open.ask) + " 买美元借给对方，收回后按收盘买入价兑换。",
        help: "合同写人民币是计价，用人民币实际付款是结算。金本位的铸币平价按含金量定。牙买加体系容许多种汇率安排。市场资金快速流出时，保留美元周转会让你的人民币回收额跟着变。",
        choices: [choice("reserve-cny", "付 ¥16，委托人民币结算"), choice("reserve-usd", "自行买入 160 美元，承担汇率变化")]
      }),
      resolve: (id, open, close) => {
        if (id === "reserve-cny") return outcome(1_600, "人民币周转本金原额退回，收服务费 ¥32.00，再扣代结费 ¥16.00",
          "原额用本币退回能把汇率风险留在这笔周转之外。");
        const paid = open.ask * 160;
        const recovered = close.bid * 160;
        return outcome(3_200 + recovered - paid, "服务费 ¥32.00，按 " + rate(open.ask) + " 买美元付 " +
          yuan(paid) + "，按 " + rate(close.bid) + " 卖回收 " + yuan(recovered),
        "短期资金会对消息迅速反应。周转项目的服务费要盖过不利汇率和点差。");
      }
    },
    {
      speaker: "麦先生 · 码头小卖部",
      offer: open => {
        const domestic = open.ask * 140 + 600;
        return {
          pitch: "两地卖同一篮应急物资，本地成交价固定 " + yuan(domestic + 2_400) + "。可在本地用 " +
            yuan(domestic) + " 拿货，或从境外用 140 美元订货，收盘购汇并付 ¥9 清关。",
          help: "相同商品篮子的本地价÷外国价，得到购买力平价的参照 " + rate(domestic / 140) +
            " 元／美元。能不能赚钱还要扣清关费。看宏观时，吸收法用产出减国内总支出。斯旺图把总支出与实际汇率分开看。",
          choices: [choice("basket-local", "锁定本地进货价"), choice("basket-import", "向海外订货，收盘用美元付款")]
        };
      },
      resolve: (id, open, close) => {
        const domestic = open.ask * 140 + 600;
        const sale = domestic + 2_400;
        const importing = id === "basket-import";
        const cost = importing ? close.ask * 140 + 900 : domestic;
        return outcome(sale - cost, "同篮物资卖出 " + yuan(sale) + (importing ? "，按收盘卖出价 " + rate(close.ask) +
          " 买 140 美元并加 ¥9.00 清关，共花 " + yuan(cost) : "，本地进货花 " + yuan(cost)),
        "商品比价给的是参照，实际成本还要加运费、税费和买卖价差。");
      }
    },
    {
      speaker: "沈叔 · 双港采购经理",
      offer: open => ({
        pitch: "配件卖给本地维修厂，收 " + yuan(open.ask * 180 + 3_000) + "，进货价 180 美元。固定汇价供货港给按 " +
          rate(open.ask + 12) + " 折成人民币的票（含保价费），浮动汇价港用今晚的银行卖出价。",
        help: "固定汇率下，央行为守住报价会干预。资本完全流动时，固定汇率下货币扩张容易被抵消，财政扩张可提高收入。浮动汇率下，货币扩张可能经本币贬值推升净出口。采购时比较固定报价的确定性和浮动报价的成本区间。",
        choices: [choice("policy-fixed", "走固定汇价港，锁定本币货款"), choice("policy-float", "走浮动汇价港，接受收盘报价")]
      }),
      resolve: (id, open, close) => {
        const fixed = id === "policy-fixed";
        const sale = open.ask * 180 + 3_000;
        const price = fixed ? open.ask + 12 : close.ask;
        const cost = price * 180;
        return outcome(sale - cost, "本地销售收 " + yuan(sale) + "，180 美元货款按 " +
          (fixed ? "含保价费的固定报价 " : "银行收盘卖出价 ") + rate(price) + " 折算，付 " + yuan(cost),
        "如果上涨就会吃掉全部利润，可先锁住本币成本。如果付得起波动的代价，再比较浮动报价。");
      }
    }
  ];

  function offer(run, opening) {
    const deal = deals[run.day - 1];
    return deal ? { speaker: deal.speaker, ...deal.offer(opening) } : null;
  }

  function resolve(day, id, opening, closing, market) {
    const deal = deals[day - 1];
    if (!deal || !deal.offer(opening).choices.some(option => option.id === id)) return null;
    return deal.resolve(id, opening, closing, market);
  }

  window.TideDeals = { offer, resolve };
})();
