(() => {
  "use strict";

  const key = "tide-trade-game.v1" + (window.COURSE?.photoStatus ? ".demo" : "");
  const initialCash = 1_020_000;
  const capitalFloor = initialCash;
  const days = 7;
  const dailyFee = 22_000;
  const orders = [
    { id: "ceramic", name: "瓷杯补货", client: "海湾杂货行", cargo: "120 箱瓷杯", kind: "export", usd: 720, margin: 430,
      icon: "cup", risk: "低波动", description: "你将收到 720 美元。美元每跌 0.10 元，货款就少换 72 元。要不要提前锁住价格？" },
    { id: "tea", name: "赶潮茶箱", client: "东岸茶叶商", cargo: "200 箱红茶", kind: "export", usd: 1450, margin: 1150,
      icon: "crate", risk: "高敞口", description: "美元应收较大，汇价每变动一角就差 ¥145。若遇滞港，这批加急货会额外支出 ¥460。" },
    { id: "tools", name: "进口维修零件", client: "六码头维修厂", cargo: "80 箱零件", kind: "import", usd: 850, margin: 860,
      icon: "gear", risk: "美元应付", description: "先付人民币清关费，今晚用美元付货款，再收本地买家的人民币。提前持有美元可以减少当天购汇。" }
  ];
  const markets = [
    { shift: -52, spread: 6, name: "美元急跌", line: "海外买家集中换出美元，收盘美元价格急跌。" },
    { shift: 47, spread: 6, name: "美元跳涨", line: "进口企业集中补美元头寸，美元在尾盘大涨。" },
    { shift: -30, spread: 4, name: "海外淡季", line: "境外订单偏淡，市场美元买价回落。" },
    { shift: 31, spread: 4, name: "外币需求升温", line: "其他进口商入场购汇，美元兑人民币走高。" },
    { shift: 4, spread: 12, name: "银行点差扩大", line: "银行报价一买一卖拉开，临时换汇的成本上升。" },
    { shift: -18, spread: 8, name: "大雾滞港", line: "大雾拖慢装卸，加急茶箱产生 ¥460 滞港费。", delay: true },
    { shift: 2, spread: 4, name: "行情平稳", line: "银行订单大致平衡，美元收盘变化不大。" },
    { shift: 20, spread: 10, name: "港口抢购美元", line: "船期集中，货代临时换汇。美元上涨，点差也拉宽。" }
  ];
  const demand = [
    { title: "常规补货", margins: [450, 610, 550], reasons: ["老客户按原价补货，备货成本可控。", "茶商愿付加急价，但要占用整票舱位。", "维修厂有一笔常规采购。"] },
    { title: "节前茶市", margins: [140, 1450, 310], reasons: ["杂货行晚些才开始节前备货。", "茶商为抢节前货期愿意加价。", "维修厂把大修推迟，零件报价偏低。"] },
    { title: "码头大修", margins: [510, -130, 1180], reasons: ["餐饮区补一批瓷杯，收入略升。", "茶商货架积压，只按清仓价收货。", "码头要赶在检修日前收零件，愿付溢价。"] },
    { title: "杯具换季", margins: [1040, 360, -120], reasons: ["餐饮区换新杯具，杂货行提高了收货价。", "茶商压缩加急预算。", "上游零件断供，临时采购成本偏高。"] },
    { title: "冷清的周中", margins: [110, 730, 490], reasons: ["杯具需求很淡，预计毛利难填固定费。", "茶商突然补一批畅销品。", "零件售价够用，但买方没有加价。"] },
    { title: "船期缩紧", margins: [530, 900, 1050], reasons: ["瓷杯照常回款，出货压力较小。", "茶价不错，但加急位依旧有限。", "维修不能再等，买家愿承担一部分运费。"] },
    { title: "竞价压单", margins: [790, 1200, 90], reasons: ["邻港瓷杯交期延误，杂货行转单。", "境外茶叶库存告急，客户主动加价。", "维修厂比了三家，给出了低价。"] },
    { title: "仓库清理", margins: [260, 350, 940], reasons: ["杂货行清仓，补货利润变薄。", "茶商只想填少数空货架。", "国外配件商愿降价腾空库位。"] }
  ];
  const drawings = {
    anchor: "M10 2h4v2h-4zM9 4h2v3H9zm4 0h2v3h-2zM7 8h10v2H7zM11 6h2v13h-2zM3 13h2v4h3v2h8v-2h3v-4h2v5h-2v2h-4v2H9v-2H5v-2H3z",
    book: "M3 4h8v2h2V4h8v15h-8v2h-2v-2H3zm2 2v11h6V8H9V6zm10 0v2h-2v9h6V6z",
    menu: "M4 5h16v2H4zm0 6h16v2H4zm0 6h16v2H4z",
    bank: "M12 2h2v2h3v2h3v2H4V6h3V4h3V2zM3 9h18v2H3zm2 3h3v6H5zm6 0h2v6h-2zm5 0h3v6h-3zM3 19h18v2H3z",
    cargo: "M3 6h18v13H3zm2 2v9h14V8zm2 2h2v5H7zm4 0h2v5h-2zm4 0h2v5h-2z",
    contract: "M5 3h12v2h2v16H5zm2 2v14h10V5zm2 3h6v2H9zm0 4h6v2H9zm0 4h4v1H9z",
    cup: "M4 3h13v2h4v7h-2v2h-3v3h-2v3H7v-3H5v-3H4zm2 2v9h2v3h5v-3h2V5zm11 2v5h2V7zM3 21h18v2H3z",
    crate: "M4 4h16v16H4zm2 2v12h12V6zm1 1h3v3H7zm7 0h3v3h-3zm-4 3h4v4h-4zm-3 4h3v3H7zm7 0h3v3h-3z",
    gear: "M10 2h4v3h3V4h2v3h-1v3h4v4h-4v3h1v3h-2v-1h-3v3h-4v-3H7v1H5v-3h1v-3H2v-4h4V7H5V4h2v1h3zm0 7v2H8v2h2v2h4v-2h2v-2h-2V9z",
    ship: "M4 15h17l-4 6H7zm4-9h3v8H5zm4-4h2l6 12h-8zM2 22h20v1H2z",
    arrow: "M4 11h13v-2h-2V7h-2V5h2v2h2v2h2v2h2v2h-2v2h-2v2h-2v2h-2v-2h2v-2h2v-2H4z",
    close: "M5 5h3v3h3v3h2V8h3V5h3v3h-3v3h-3v2h3v3h3v3h-3v-3h-3v-3h-2v3H8v3H5v-3h3v-3h3v-2H8V8H5z"
  };
  const currency = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 });
  const money = cents => "¥" + currency.format(cents / 100);
  const signed = cents => (cents > 0 ? "+" : cents < 0 ? "−" : "") + money(Math.abs(cents));
  const dollars = amount => "$" + currency.format(amount);
  const rate = cents => (cents / 100).toFixed(2);
  const floor = (min, value, max) => Math.max(min, Math.min(value, max));

  function drawDemand() {
    const remaining = demand.slice(1).map((_, index) => index + 1);
    return [0, ...Array.from({ length: days - 1 }, () => remaining.splice(Math.floor(Math.random() * remaining.length), 1)[0])];
  }

  function createRun() {
    // 新局第一天安排能从港口消息预判的下跌，旧存档沿用原行情。
    const forecast = [0];
    for (let day = 1; day < days; day++) {
      let event = Math.floor(Math.random() * markets.length);
      if (event === forecast.at(-1)) event = (event + 1) % markets.length;
      forecast.push(event);
    }
    return {
      version: 1, day: 1, phase: "trading", cash: initialCash, usd: 0, mid: 710, spread: 4, movement: 0,
      forecast, demand: drawDemand(), history: [], order: null, hedge: null, bought: 0, sold: 0
    };
  }

  function loadRun() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.version === 1 && saved.day >= 1 && saved.day <= days && Array.isArray(saved.history) &&
          Array.isArray(saved.forecast) && saved.forecast.length === days && Number.isInteger(saved.cash) &&
          Number.isInteger(saved.usd) && ["trading", "settled", "complete"].includes(saved.phase)) {
        if (!Array.isArray(saved.demand) || saved.demand.length !== days) saved.demand = drawDemand();
        return saved;
      }
    } catch {}
    return createRun();
  }

  function quote(mid, spread) {
    return { bid: mid - spread / 2, ask: mid + spread / 2 };
  }

  function orderTerms(data, mid, margin, reason) {
    const expected = data.usd * mid;
    return { ...data,
      reason,
      upfront: data.kind === "export" ? Math.round((expected - margin * 100) / 100) * 100 : 38_000,
      revenue: data.kind === "import" ? Math.round((expected + margin * 100) / 100) * 100 : 0
    };
  }

  function projected(order, opening) {
    return (order.kind === "export" ? order.usd * opening.bid : order.revenue - order.usd * opening.ask) - order.upfront - dailyFee;
  }

  function hedgeLimit(run) {
    if (!run.order) return 0;
    return run.order.kind === "import" ? Math.max(0, run.order.usd - run.usd) : run.order.usd;
  }

  function buyLimit(run, ask) {
    const affordable = Math.floor(run.cash / ask);
    if (run.order?.kind !== "import" || !run.hedge) return affordable;
    return Math.min(affordable, Math.max(0, hedgeLimit(run) - run.hedge.amount));
  }

  function closeBooks(run) {
    const opening = quote(run.mid, run.spread);
    const market = markets[run.forecast[run.day - 1]];
    const mid = floor(590, run.mid + market.shift, 840);
    const closing = quote(mid, market.spread);
    const order = run.order;
    const hedge = run.hedge;
    const premium = hedge?.premium || 0;
    const usdBefore = run.usd;
    let effect = 0;
    let base = 0;
    let used = 0;
    let cashTrade = 0;
    let unhedged = 0;
    let netOrder = 0;
    const extra = order?.id === "tea" && market.delay ? 46_000 : 0;
    if (order) {
      const covered = hedge?.amount || 0;
      if (order.kind === "export") {
        base = order.usd * closing.bid;
        const protectedRate = hedge?.kind === "forward" ? hedge.strike : Math.max(hedge?.strike || 0, closing.bid);
        effect = covered * (protectedRate - closing.bid);
        cashTrade = base + effect;
        unhedged = base - order.upfront - extra;
        netOrder = unhedged + effect - premium;
      } else {
        base = order.revenue - order.usd * closing.ask;
        const protectedRate = hedge?.kind === "forward" ? hedge.strike : Math.min(hedge?.strike || closing.ask, closing.ask);
        effect = covered * (closing.ask - protectedRate);
        used = Math.min(usdBefore, order.usd - covered);
        cashTrade = base + effect + used * closing.ask;
        unhedged = base + Math.min(usdBefore, order.usd) * (closing.ask - closing.bid) - order.upfront;
        netOrder = base + effect + used * (closing.ask - closing.bid) - premium - order.upfront;
      }
    }
    run.usd -= used;
    const deal = run.deal && run.deal.day === run.day ? {
      ...run.deal, ...window.TideDeals.resolve(run.day, run.deal.id, opening, closing, market)
    } : null;
    let balance = run.cash + cashTrade - dailyFee - extra + (deal?.delta || 0);
    const liquidated = balance < 0 ? Math.min(run.usd, Math.ceil(-balance / closing.bid)) : 0;
    balance += liquidated * closing.bid;
    run.usd -= liquidated;
    run.cash = Math.max(0, balance);
    run.movement = mid - run.mid;
    run.mid = mid;
    run.spread = market.spread;
    const debt = Math.max(0, -balance);
    const report = { day: run.day, name: market.name, line: market.line, opening, closing, cash: run.cash, usd: run.usd,
      equity: run.cash + run.usd * closing.bid - debt, order, hedge, base, effect, premium, used, liquidated, extra,
      unhedged, netOrder, debt, deal, bought: run.bought, sold: run.sold };
    run.history.push(report);
    run.phase = "settled";
    return report;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function glyph(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const path = document.createElementNS(svg.namespaceURI, "path");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "tide-glyph");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("shape-rendering", "crispEdges");
    path.setAttribute("d", drawings[name]);
    svg.append(path);
    return svg;
  }

  function control(label, handler, tone = "", symbol) {
    const node = el("button", "tide-button " + tone);
    node.type = "button";
    if (symbol) node.append(glyph(symbol));
    node.append(document.createTextNode(label));
    node.addEventListener("click", handler);
    return node;
  }

  function link(label, href, symbol, tone = "") {
    const node = el("a", "tide-button " + tone);
    node.href = href;
    if (symbol) node.append(glyph(symbol));
    node.append(document.createTextNode(label));
    return node;
  }

  function facts(rows, className = "tide-facts") {
    const table = el("dl", className);
    rows.forEach(([name, value]) => {
      const row = el("div");
      row.append(el("dt", "", name), el("dd", "", value));
      table.append(row);
    });
    return table;
  }

  function amountField(max, initial, step, display) {
    const field = el("div", "tide-amount");
    const row = el("div", "tide-stepper");
    const range = el("input");
    range.type = "range";
    range.min = 0;
    range.max = max;
    range.value = initial;
    range.setAttribute("aria-label", "美元金额滑块");
    const number = el("input");
    number.type = "number";
    number.min = 0;
    number.max = max;
    number.value = initial;
    number.inputMode = "numeric";
    number.setAttribute("aria-label", "美元金额");
    const output = el("output", "tide-conversion");
    const down = control("−", () => set(Number(number.value) - step), "tide-compact");
    down.setAttribute("aria-label", "减少美元金额");
    const up = control("+", () => set(Number(number.value) + step), "tide-compact");
    up.setAttribute("aria-label", "增加美元金额");
    const listeners = [];
    const value = () => floor(0, Math.trunc(Number(number.value) || 0), max);
    function refresh() {
      const amount = value();
      range.value = amount;
      down.disabled = amount <= 0;
      up.disabled = amount >= max;
      output.textContent = display(amount);
      listeners.forEach(listener => listener(amount));
    }
    function set(amount) {
      number.value = floor(0, Math.trunc(amount), max);
      refresh();
    }
    if (!max) number.disabled = range.disabled = true;
    range.addEventListener("input", () => set(Number(range.value)));
    number.addEventListener("input", refresh);
    number.addEventListener("change", () => set(value()));
    row.append(down, number, up, control("最大", () => set(max), "tide-compact"));
    field.append(row, range, output);
    refresh();
    return { field, value, onChange: listener => { listeners.push(listener); listener(value()); } };
  }

  function mount(root) {
    document.title = "潮汐商会 · 外贸生存记";
    let run = loadRun();
    let panel = run.phase === "trading" ? run.order ? "dock" : "contracts" : "dock";
    let selected = 0;
    let bankTab = "buy";
    let message = "", speaker = "", reply = "";
    let saved = true;
    let shipSailed = false;
    let menu = false;
    let confirmReset = false;
    const missions = window.HuiluMissions?.attach(root, { day: () => run.day, order: () => run.phase==="trading"?run.order:null,
      ask(id){ speaker="banker"; reply="learn:"+id; message=""; },
      update() {
        render();
        if(reply.startsWith("learn:")) root.querySelector(".tide-radio")?.scrollIntoView({block:"nearest"});
      } });

    function save() {
      try { localStorage.setItem(key, JSON.stringify(run)); }
      catch { saved = false; }
    }

    function change(to) {
      if (panel === to && !menu) return;
      panel = to;
      menu = false;
      speaker = reply = message = "";
      render(true);
    }

    function speak(line) {
      speaker = reply = "";
      message = line;
      render(true);
    }

    function accept(data) {
      if (run.phase !== "trading" || run.order || restriction(data)) return;
      run.cash -= data.upfront;
      run.order = data;
      window.TideSound?.order();
      save();
      panel = "dock";
      speak(data.kind === "export" ? "货已备好。直接发船，或到银行锁住一部分美元回款。" : "清关费已付。先看账上有多少美元，再决定怎么付货款。");
    }

    function restriction(order) {
      if (order.id === "tea" && run.history.filter(report => report.order?.id === "tea").length >= 3) return "本轮三票加急舱位已用完。";
      if (run.cash < order.upfront) return "人民币现金不足。可换一单、卖出美元或休整一天。";
      if (order.id === "tea" && run.cash - order.upfront < 65_000) return "加急单要求备货后至少留 ¥650 现金。";
      return "";
    }

    function exchange(amount) {
      if (run.phase !== "trading" || amount < 1) return;
      const { bid, ask } = quote(run.mid, run.spread);
      if (bankTab === "buy" && amount <= buyLimit(run, ask)) {
        run.cash -= amount * ask;
        run.usd += amount;
        run.bought += amount;
      } else if (bankTab === "sell" && amount <= run.usd) {
        run.usd -= amount;
        run.cash += amount * bid;
        run.sold += amount;
      } else return;
      save();
      speak(bankTab === "buy" ? "已买入 " + dollars(amount) + "。美元现在记在你的账户里。" : "已卖出 " + dollars(amount) + "。人民币已入账。");
    }

    function lock(kind, amount) {
      if (run.phase !== "trading" || !run.order || run.hedge || amount < 1 || amount > hedgeLimit(run)) return;
      const outbound = run.order.kind === "export";
      const opening = quote(run.mid, run.spread);
      const premium = kind === "option" ? amount * 12 : 0;
      if (premium > run.cash) return;
      const strike = outbound ? opening.bid - (kind === "forward" ? 3 : 0) : opening.ask + (kind === "forward" ? 3 : 0);
      run.cash -= premium;
      run.hedge = { kind, amount, strike, premium };
      save();
      speak(kind === "forward" ? "远期单签好了，这部分美元会按约定价交割。" : "权利金已付。到期只在执行价更划算时行权。");
    }

    function settle() {
      if (run.phase !== "trading") return;
      shipSailed = Boolean(run.order);
      closeBooks(run);
      window.TideSound?.close(Boolean(run.order));
      save();
      panel = "dock";
      speak("");
    }

    function next() {
      if (run.phase !== "settled") return;
      if (run.day === days || run.history.at(-1).debt) {
        run.phase = "complete";
      } else {
        run.day++;
        run.phase = "trading";
        run.declined = false; run.deal = run.order = run.hedge = null;
        run.bought = run.sold = 0;
        selected = 0;
        panel = "contracts";
      }
      shipSailed = false;
      save();
      speak("");
    }

    function restart() {
      run = createRun();
      selected = 0;
      bankTab = "buy";
      confirmReset = false;
      menu = false;
      shipSailed = false;
      panel = "contracts";
      save();
      speak("");
    }

    function hud() {
      const bar = el("header", "tide-hud");
      const brand = el("div", "tide-brand");
      const mark = el("span", "tide-coin");
      mark.append(glyph("anchor"));
      const name = el("div");
      name.append(el("h1", "", "潮汐商会"), el("p", "", "外贸生存记"));
      brand.append(mark, name);
      const opening = quote(run.mid, run.spread);
      const indicators = facts([
        ["航程", "第 " + run.day + " / " + days + " 天"],
        ["人民币现金", money(run.cash)],
        ["美元余额", dollars(run.usd)]
      ], "tide-meters");
      const market = el("div", "tide-market");
      const movement = run.movement;
      market.append(el("span", "", run.phase === "trading" ? "银行买入 / 卖出美元" : "收盘买入 / 卖出"),
        el("strong", "", rate(opening.bid) + " / " + rate(opening.ask)),
        el("small", movement > 0 ? "tide-up" : movement < 0 ? "tide-down" : "",
          movement ? (movement > 0 ? "▲ +" : "▼ −") + rate(Math.abs(movement)) : "—"));
      const tools = el("div", "tide-tools");
      const study = missions ? control("知识图",missions.map,"tide-tool","book") : link("复习", "index.html?mode=study", "book", "tide-tool");
      study.setAttribute("aria-label", missions ? "打开商会知识图" : "回到复习台");
      const settings = control("菜单", () => { menu = !menu; confirmReset = false; render(true); }, "tide-tool", menu ? "close" : "menu");
      settings.setAttribute("aria-expanded", String(menu));
      settings.setAttribute("aria-controls", "tide-menu");
      tools.append(study, settings);
      const sound = window.TideSound?.control();
      if (sound) tools.prepend(sound);
      bar.append(brand, indicators, market, tools);
      return bar;
    }

    function stage() {
      const scene = el("section", "tide-scene");
      scene.setAttribute("aria-label", "港口");
      const image = el("img", "tide-art");
      image.src = "art/port.png";
      image.alt = "像素港口，左侧银行、中央商会、右侧货运码头";
      image.width = 1536;
      image.height = 1024;
      const pins = el("div", "tide-pins");
      [["bank", "银行", "bank"], ["contracts", "商会", "contract"], ["dock", "码头", "cargo"]].forEach(([id, name, symbol]) => {
        const pin = control(name, () => change(id), "tide-pin tide-pin-" + id, symbol);
        pin.setAttribute("aria-pressed", String(panel === id && !menu));
        const suggested = run.phase === "trading" && !run.order ? "contracts" : "dock";
        if (suggested === id) pin.classList.add("is-suggested");
        pins.append(pin);
      });
      scene.classList.toggle("is-evening", run.phase !== "trading");
      scene.append(image, pins);
      const delivered = run.history.filter(report => report.order).length;
      const objective = el("p", "tide-objective", "交付 " + delivered + " / 4 · 期末资产 ≥ " + money(capitalFloor));
      scene.append(objective);
      if (run.phase === "trading") {
        const event = markets[run.forecast[run.day-1]];
        const clue = event.delay ? "港区起雾，加急红茶可能滞港" : event.shift > 10 ? "码头排起了买美元的长队" : event.shift < -10 ? "好几家出口商正排队卖美元" : event.spread > 6 ? "银行可能拉大买卖价差" : "美元供求大致平衡";
        scene.append(el("div","tide-intel","港口风声  ·  "+clue));
      }
      const signals = el("span", "tide-sparkles");
      signals.setAttribute("aria-hidden", "true");
      signals.append(el("i"), el("i"), el("i"), el("i"));
      scene.append(signals);
      if (shipSailed) {
        const ship = el("span", "tide-depart");
        ship.append(glyph("ship"));
        scene.append(ship);
      }
      return scene;
    }

    function currentOrders() {
      const profile = demand[run.demand[run.day - 1]] || demand[0];
      return orders.map((order, i) => orderTerms(order, run.mid, profile.margins[i], profile.reasons[i]));
    }

    function contracts() {
      if (run.phase !== "trading") return summary();
      const paper = el("div", "tide-sheet");
      const profile = demand[run.demand[run.day - 1]] || demand[0];
      const dailyOrders = currentOrders();
      const current = run.order || dailyOrders[selected];
      const isExport = current.kind === "export";
      if (!run.order) {
        const tabs = el("div", "tide-order-tabs");
        tabs.setAttribute("role", "group");
        tabs.setAttribute("aria-label", "可接委托");
        dailyOrders.forEach((order, index) => {
          const tab = control(["瓷杯", "红茶", "零件"][index], () => { selected = index; speaker = reply = message = ""; render(true); }, "tide-tab");
          tab.setAttribute("aria-pressed", String(selected === index));
          const estimate = projected(order, quote(run.mid, run.spread));
          tab.append(el("small", estimate < 0 ? "tide-negative" : "", signed(estimate)));
          tabs.append(tab);
        });
        paper.append(el("p", "tide-label", profile.title + " · 三单净利预估"), tabs);
      }
      const clip = el("div", "tide-order-head");
      const cargo = el("span", "tide-cargo");
      cargo.append(glyph(current.icon));
      const title = el("div");
      title.append(el("p", "tide-label", current.client + " · " + (isExport ? "出口" : "进口")),
        el("h2", "", current.name), el("span", "tide-cargo-count", current.cargo));
      const portrait = el("span", "tide-avatar tide-client is-merchant");
      portrait.setAttribute("aria-hidden", "true");
      clip.append(cargo, title, portrait);
      paper.append(clip, facts([
        [isExport ? "备货成本" : "清关费", money(current.upfront)],
        [isExport ? "发船后收款" : "到港需付款", dollars(current.usd)],
        [isExport ? "估算利润（含日费）" : "到港后的本币收入", isExport ? signed(projected(current, quote(run.mid, run.spread))) : money(current.revenue)],
        ["汇率风险", isExport ? "美元下跌少收钱" : "美元上涨多付钱"]
      ]), el("p", "tide-note", current.reason), el("p", "tide-note", current.description));
      if (run.order) {
        paper.append(control("去码头准备出货", () => change("dock"), "tide-primary", "arrow"));
      } else {
        const choose = control("接单并支付 " + money(current.upfront), () => accept(current), "tide-primary", "contract");
        const blocked = restriction(current);
        choose.disabled = Boolean(blocked);
        paper.append(choose);
        if (blocked) paper.append(el("p", "tide-alert", blocked));
      }
      return paper;
    }

    function bank() {
      if (run.phase !== "trading") return summary();
      const paper = el("div", "tide-sheet");
      const opening = quote(run.mid, run.spread);
      paper.append(el("p", "tide-label", "外汇柜台"), el("h2", "", "换汇与避险"));
      const tabs = el("div", "tide-order-tabs");
      tabs.setAttribute("role", "group");
      tabs.setAttribute("aria-label", "银行业务");
      [["buy", "买美元"], ["sell", "卖美元"], ["hedge", "锁汇保护"]].forEach(([id, text]) => {
        const tab = control(text, () => { bankTab = id; speaker = reply = message = ""; render(true); }, "tide-tab");
        tab.setAttribute("aria-pressed", String(bankTab === id));
        tabs.append(tab);
      });
      paper.append(tabs, facts([["银行买入美元", rate(opening.bid)], ["银行卖出美元", rate(opening.ask)]]));
      if (bankTab === "hedge") {
        paper.append(hedgeForm(opening));
        return paper;
      }
      const buying = bankTab === "buy";
      const price = buying ? opening.ask : opening.bid;
      const max = buying ? buyLimit(run, price) : run.usd;
      const amount = amountField(max, Math.min(max, 100), 50,
        count => (buying ? "需支付 " : "将收到 ") + money(count * price));
      const submit = control(buying ? "确认买入美元" : "确认卖出美元", () => exchange(amount.value()), "tide-primary");
      amount.onChange(count => { submit.disabled = count === 0; });
      const exchangeNote = buying && run.order?.kind === "import" && run.hedge ?
        "按银行卖出价买入。购汇上限为进口货款扣除锁汇和库存后的缺口。" :
        buying ? "你买美元，按银行卖出价付款。" : "你卖美元，按银行买入价收人民币。";
      paper.append(el("p", "tide-note", exchangeNote),
        amount.field, submit);
      return paper;
    }

    function hedgeForm(opening) {
      const form = el("div", "tide-hedge");
      const order = run.order;
      if (!order) {
        form.append(el("p", "tide-note", "先接单。锁汇金额不得超过这笔订单的美元应收或应付。"), control("去商会接单", () => change("contracts"), "tide-secondary"));
        return form;
      }
      if (run.hedge) {
        const hedge = run.hedge;
        const remaining = order.usd - hedge.amount;
        const held = order.kind === "import" ? Math.min(run.usd, remaining) : 0;
        form.append(facts([[hedge.kind === "forward" ? "已签远期" : "已买保护", dollars(hedge.amount)],
          ["约定或执行价", rate(hedge.strike)], ["已付权利金", money(hedge.premium)]]),
          el("p", "tide-note", order.kind === "import" ? "库存抵付 " + dollars(held) + "，剩余 " + dollars(remaining - held) + " 按收盘卖出价购汇。" :
            "剩余 " + dollars(remaining) + " 按收盘买入价结汇。"),
          control("回码头", () => change("dock"), "tide-secondary"));
        return form;
      }
      const isExport = order.kind === "export";
      const limit = hedgeLimit(run);
      if (!limit) {
        form.append(el("p", "tide-note", "现有美元足以支付本单货款，不用再锁汇。"),
          control("回码头", () => change("dock"), "tide-secondary"));
        return form;
      }
      const optionStrike = isExport ? opening.bid : opening.ask;
      const forward = optionStrike + (isExport ? -3 : 3);
      const amount = amountField(limit, limit, 100, count => dollars(count) + " / " + dollars(limit));
      const forwardButton = control("签远期 " + rate(forward), () => lock("forward", amount.value()), "tide-secondary");
      const optionButton = control("买期权保护", () => lock("option", amount.value()), "tide-primary");
      const premium = el("p", "tide-note");
      const preview = el("div","tide-preview");
      amount.onChange(value => {
        premium.textContent = "期权执行价 " + rate(optionStrike) + "，权利金 " + money(value * 12) + "。";
        const loss = 30 * limit;
        const floorGain = 30 * value;
        preview.replaceChildren(el("p","tide-label","若美元"+(isExport?"跌":"涨")+" 0.30 元 · 对比开盘"),
          facts([["不保护",signed(-loss)],["签远期",signed(-loss+floorGain-value*3)],["买期权（扣费后）",signed(-loss+floorGain-value*12)]]));
        forwardButton.disabled = value < 1;
        optionButton.disabled = value < 1 || value * 12 > run.cash;
      });
      if (!isExport) form.append(el("p", "tide-note", "扣除美元库存后，最多可锁汇 " + dollars(limit) + "。"));
      form.append(el("p", "tide-note", "远期必须交割，期权可以放弃行权。只保护你选中的金额。"),
        amount.field, premium, forwardButton, optionButton, preview,control("先不签，回码头",()=>change("dock"),"tide-secondary"));
      return form;
    }

    function dock() {
      if (run.phase !== "trading") return summary();
      const paper = el("div", "tide-sheet");
      const order = run.order;
      paper.append(el("p", "tide-label", "港务处"), el("h2", "", order ? "检查货单" : "今日待发船"));
      if (order) {
        const hedge = run.hedge;
        const held = order.kind === "import" ? Math.min(run.usd, order.usd - (hedge?.amount || 0)) : 0;
        paper.append(facts([["货物", order.cargo], [order.kind === "export" ? "发船应收" : "到港应付", dollars(order.usd)],
          ["已避险金额", hedge ? dollars(hedge.amount) + " × " + rate(hedge.strike) : "未锁汇"],
          ...(order.kind === "import" ? [["用美元库存支付", dollars(held)], ["需按收盘价买入", dollars(order.usd - (hedge?.amount || 0) - held)]] : []),
          ["今日固定费用", money(dailyFee)]]),
          el("p", "tide-note", order.kind === "export" ? "发船后会揭晓今日收盘价，按你的合同和银行买入价结汇。" :
            "到港后，未锁汇金额先用现有美元支付，其余按收盘银行卖出价购买。"),
          control("发船并结算", settle, "tide-primary", "ship"),
          control(hedge ? "查看银行合同" : "先去银行避险", () => { bankTab = "hedge"; change("bank"); }, "tide-secondary", "bank"));
      } else {
        paper.append(el("p", "tide-note", "今天可以接单，也可以暂不营业。休整仍需支付 " + money(dailyFee) + " 的码头和人工费用。"),
          control("去商会接单", () => change("contracts"), "tide-primary", "contract"),
          control("休整并结算", settle, "tide-secondary"));
      }
      return paper;
    }

    function summary() {
      if (run.phase === "complete") return ending();
      const report = run.history.at(-1);
      const paper = el("div", "tide-sheet");
      paper.append(el("p", "tide-label", "第 " + report.day + " 天收盘"), el("h2", "", report.name),
        el("p", "tide-note", report.line));
      const priorEquity = run.history.at(-2)?.equity ?? initialCash;
      const netChange = report.equity - priorEquity;
      const rows = [["主单扣日费后",signed(report.netOrder-dailyFee)]];
      const inventory = netChange - report.netOrder + dailyFee - (report.deal?.delta || 0);
      if(inventory || report.bought || report.sold) rows.push(["换汇及美元持仓变动", signed(inventory)]);
      if(report.deal) rows.push(["港口生意 · "+report.deal.speaker.split("·")[0],signed(report.deal.delta)]);
      rows.push(["今日净资产变化",signed(netChange)]);
      if(report.debt) rows.push(["未付款项",money(report.debt)]);
      paper.append(facts(rows, "tide-facts tide-results"));
      const recap = el("div","tide-recap");
      recap.append(el("strong","",netChange<0 ? "阿岚 · 今天为什么亏了" : "阿岚 · 今天的钱从哪来"),
        el("p","",trace(report,netChange)),el("p","tide-next","下次  "+advice(report,netChange)));
      paper.append(recap);
      if(report.deal) paper.append(dealReview(report.deal));
      const details=el("details","tide-audit");
      const lines=[["银行买入 / 卖出",rate(report.closing.bid)+" / "+rate(report.closing.ask)]];
      if(report.order){
        const exporting=report.order.kind==="export";
        lines.push([exporting?"按收盘价折算货款":"本币收入减全额购汇", signed(report.base)],
          [exporting?"备货成本":"清关费",signed(-report.order.upfront)]);
        if(report.hedge) lines.push(["避险毛收益",signed(report.effect)],["权利金",signed(-report.premium)]);
        if(report.used) lines.push(["库存抵付 "+dollars(report.used)+" 节省点差",signed(report.used*(report.closing.ask-report.closing.bid))]);
        if(report.extra) lines.push(["滞港费",signed(-report.extra)]);
        lines.push(["订单损益",signed(report.netOrder)]);
      }
      lines.push(["固定经营费",signed(-dailyFee)], ["收盘现金",money(report.cash)],["收盘净资产",money(report.equity)]);
      if(report.liquidated) lines.push(["为结算卖出美元",dollars(report.liquidated)]);
      details.append(el("summary","","展开逐笔账单"), facts(lines),el("p","tide-note","美元余额按银行收盘买入价估值。净资产变化包含换汇、持仓、港口生意和欠款。"));
      const old=report.order && report.opening && report.order.usd>report.used;
      if(old) paper.append(comparePanel(report,netChange));
      paper.append(details,control(report.debt || run.day===days?"查看经营结果":"进入第 "+(run.day+1)+" 天",next,"tide-primary","arrow"));
      return paper;
    }

    function achievements() {
      const reports = run.history;
      const items = [];
      if (reports.some(report => report.order)) items.push("第一票交割");
      if (reports.some(report => report.hedge)) items.push("第一次避险");
      if (reports.some(report => report.used)) items.push("用库存付美元");
      const profitable = reports.filter(report => report.order && report.netOrder > 0).length;
      if (profitable >= 3) items.push("三单盈利");
      return items;
    }

    function ending() {
      const paper = el("div", "tide-sheet");
      const final = run.history.at(-1);
      const shipped = run.history.filter(report => report.order).length;
      const success = !final.debt && shipped >= 4 && final.equity >= capitalFloor;
      const grade = success && final.equity >= 1_360_000 && shipped >= 6 ? "稳健掌柜" : success ? "守住商会" : "本轮停业";
      paper.append(el("p", "tide-label", final.debt ? "资金链断裂" : "七日结算"), el("h2", "", grade),
        el("p", "tide-note", success ? "经营目标达成。余额包含收盘时仍持有的美元。" :
          final.debt ? "你没能结清当天的款项和费用。减少备货支出或为美元付款预留现金，再试一局。" :
            "营业要求是交付至少 4 单，并在第 7 天保留至少 " + money(capitalFloor) + " 净资产。"),
        facts([["已交订单", shipped + " 单"], ["期末净资产", money(final.equity)],
          ["较开局变化", signed(final.equity - initialCash)]]));
      const earned = achievements();
      if (earned.length) paper.append(el("p", "tide-badge-list", "成就 · " + earned.join("、")));
      if (missions) paper.append(control("查看商会知识图",missions.map,"tide-secondary","book"));
      paper.append(journal());
      paper.append(control("再开一局", () => { menu = true; confirmReset = true; render(true); }, "tide-primary", "arrow"));
      return paper;
    }

    function gameMenu() {
      const paper = el("div", "tide-sheet");
      paper.id = "tide-menu";
      paper.append(el("p", "tide-label", "航运日志"), el("h2", "", confirmReset ? "重新开业？" : "商会经营日志"));
      if (confirmReset) {
        paper.append(el("p", "tide-note", "重开会清空这局现金、订单和航运日志，复习记录会保留。"),
          control("确认重新开局", restart, "tide-primary"),
          control("取消", () => { confirmReset = false; menu = false; render(true); }, "tide-secondary"));
        return paper;
      }
      const shipped = run.history.filter(report => report.order).length;
      paper.append(facts([["已结算天数", run.history.length + " / " + days],
        ["已交付订单", shipped + " / 4"],
        ["生存目标", "期末 ≥ " + money(capitalFloor)],
        ["存档", saved ? "保存在本机" : "此浏览器仅临时保存"]]));
      paper.append(journal());
      if (missions) paper.append(control("自选练习 · 考点委托", () => missions.notebook(), "tide-mission-entry", "book"));
      paper.append(link("打开复习台", "index.html?mode=study", "book", "tide-secondary"));
      const earned = achievements();
      if (earned.length) paper.append(el("p", "tide-badge-list", "成就 · " + earned.join("、")));
      paper.append(control("回港继续", () => { menu = false; render(true); }, "tide-primary"),
        control("重新开局", () => { confirmReset = true; render(true); }, "tide-secondary"));
      return paper;
    }

    function dealReview(deal) {
      const note=el("div","tide-deal-review");
      note.append(el("strong","",deal.speaker+" · "+signed(deal.delta)),el("p","",deal.why),el("p","","下次  "+deal.tip));
      return note;
    }

    // Same inventory and other trades. Change only the hedge on the outstanding order.
    function alternatives(r, change) {
      const sell=r.order.kind==="export";
      const amount=r.order.usd-r.used;
      const start=sell?r.opening.bid:r.opening.ask;
      const end=sell?r.closing.bid:r.closing.ask;
      const adverse=sell?start-end:end-start;
      const bare=change-r.effect+r.premium;
      return [
        ["不锁汇",bare,"按收盘价 "+rate(end)+" "+(sell?"卖出":"买入")+"剩余 "+dollars(amount)+"。"],
        ["全额远期",bare+(adverse-3)*amount,"锁定 "+dollars(amount)+" × "+rate(start+(sell?-3:3))+"，涨跌都要履约。"],
        ["全额期权",bare+amount*(Math.max(adverse,0)-12),"支付 "+money(12*amount)+" 权利金，"+(adverse>0?"按 "+rate(start)+" 行权。":"放弃行权，按市价成交。")]
      ];
    }

    function comparePanel(r,change) {
      const panel=el("div","tide-compare");
      const choices=el("div","tide-order-tabs");
      const readout=el("p","tide-note");
      const scenarios=alternatives(r,change);
      function pick(index){
        const [,total,explanation]=scenarios[index];
        const gap=total-change;
        readout.textContent=explanation+" 比实际"+(!gap?"结果相同。":gap>0?"多 "+money(gap)+"。":"少 "+money(-gap)+"。");
        [...choices.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(index===i)));
      }
      scenarios.forEach(([name,total],i)=>{
        const b=control(name,()=>pick(i),"tide-tab");
        b.append(el("small",total<0?"tide-negative":"",signed(total)));
        choices.append(b);
      });
      pick(r.hedge?0:1);
      panel.append(el("p","tide-label","换个做法 · 当天净资产变化试算"),choices,readout);
      return panel;
    }

    function trace(r,change){
      const o=r.order;
      const other=change-(r.netOrder-dailyFee)-(r.deal?.delta||0);
      const extras=(other?" 换汇和持仓另计 "+signed(other)+"。":"")+(r.deal?" 港口生意 "+signed(r.deal.delta)+"。":"");
      if(!o)return "今天没出货，场租和人工照付 "+money(dailyFee)+"。"+extras;
      const exp=o.kind==="export";
      const start=exp?r.opening?.bid:r.opening?.ask;
      const end=exp?r.closing.bid:r.closing.ask;
      const changeFx=(o.usd-r.used)*(exp?start-end:end-start);
      let line=start ? (exp?"银行买价":"银行卖价")+"从 "+rate(start)+" 到 "+rate(end)+"。":o.name+"。";
      if(changeFx) line+=(exp?(changeFx>0?"货款少换":"货款多换"):(changeFx>0?"买美元多花":"买美元少花"))+" "+money(Math.abs(changeFx))+"。";
      if(r.used)line+=" 库存抵付 "+dollars(r.used)+"。";
      if(r.hedge)line+=r.hedge.kind==="option"?(r.effect?" 行权收回 "+money(r.effect):" 没有行权")+"，扣掉保费 "+money(r.premium)+"。":(r.effect>=0?" 远期比市价多保住 ":" 远期比市价少赚 ")+money(Math.abs(r.effect))+"。";
      if(r.extra)line+=" 滞港另扣 "+money(r.extra)+"。";
      return line+" 扣除日费 "+money(dailyFee)+" 后，主单 "+signed(r.netOrder-dailyFee)+"。"+extras;
    }

    function advice(r,change){
      const o=r.order,carry=change-(r.netOrder-dailyFee)-(r.deal?.delta||0);
      if(r.deal?.delta<0 && r.netOrder>=dailyFee && carry>=0) return r.deal.tip;
      if(carry<0 && -carry>Math.max(0,dailyFee-r.netOrder))return "买入再卖出要付点差。先留够要支付的美元，别为了试价格来回换。";
      if(!o)return "休整也要付日费。比较接单毛利和可能的滞港费，再决定要不要开船。";
      if(r.extra)return "雾天把 460 元滞港费算进去再挑红茶，锁汇保不了船期。";
      if(r.opening && projected(o,r.opening)<0)return "这单按开盘价已经不够付成本和日费。先谈高售价或挑别的单，锁汇救不了低毛利。";
      if(r.hedge?.kind==="option")return "行权只看市价和执行价。想让保护本身回本，每美元还要赚回 0.12 元权利金。";
      if(r.hedge && r.hedge.amount<o.usd-r.used && change<0)return "只锁了一部分，余下 "+dollars(o.usd-r.used-r.hedge.amount)+" 还跟着市价走。下次先估能承担的亏损，再选保护金额。";
      if(r.hedge)return "远期保住了约定价格。想保留一部分有利行情，可以只锁一半。";
      return o.kind==="export"?"收美元怕美元跌。发船前可卖出远期，先锁住够付成本的那部分回款。":
        r.used===o.usd?"库存已够付货款，不必再买美元。":"付美元怕美元涨。先扣掉库存，再按缺口买入远期或看涨期权。";
    }

    function journal(){
      const box=el("details","tide-audit");
      box.append(el("summary","","航海日志 · 回看 "+run.history.length+" 天的得失"));
      run.history.slice().reverse().forEach(r=>{
        const change=r.equity-(run.history[r.day-2]?.equity??initialCash);
        const day=el("details","tide-log-day");
        day.append(el("summary","","第 "+r.day+" 天 · "+(r.order?.name||"休整")+"　"+signed(change)),
          el("p","tide-note",trace(r,change)),el("p","tide-next","下次  "+advice(r,change)));
        if(r.deal)day.append(dealReview(r.deal));
        if(r.order && r.opening && r.order.usd>r.used)day.append(comparePanel(r,change));
        box.append(day);
      });
      return box;
    }

    function radio() {
      const row=el("section","tide-radio");
      row.setAttribute("aria-label","码头对话");
      const trading=run.phase==="trading";
      const last=run.history.at(-1);
      const role=speaker || (trading?(panel==="bank"?"banker":panel==="dock"?"captain":"dispatch"):"dispatch");
      const open=trading?quote(run.mid,run.spread):last.opening||last.closing;
      const o=trading?(run.order||currentOrders()[selected]):last.order;
      const exp=o?.kind==="export";
      const amount=o?(exp?o.usd:Math.max(0,o.usd-(trading?run.usd:last.used))):0;
      const fx=exp?open.bid:open.ask;
      const offer=window.TideDeals.offer(run,open);
      const deal=trading?run.deal:last.deal;
      const cast=[["dispatch","阿岚","掌柜助理"],["banker","周衡","银行经理"],["captain","老罗","船长"],["merchant", "来信",offer.speaker]];
      const roster=el("div","tide-roster");
      const copy=el("div","tide-talk");
      const lines=el("p");
      lines.setAttribute("aria-live","polite");
      const buttons=el("div","tide-answers");
      function talk(id,answer=""){
        speaker=id;reply=answer;message="";
        const next=radio();
        row.replaceWith(next);
        next.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
      }
      const say=(label,text)=>buttons.append(control(label,()=>talk(role,typeof text==="function"?text():text),"tide-say"));
      cast.forEach(([id,name,job])=>{
        const person=control(name,()=>talk(id),"tide-person");
        person.prepend(el("span","tide-avatar is-"+id));
        person.setAttribute("aria-label",id==="merchant"?"港口来信 · "+job:"找"+name+"聊聊");
        person.setAttribute("aria-pressed",String(id===role));
        if(id==="merchant" && trading && !deal && !run.declined)person.classList.add("has-letter");
        roster.append(person);
      });
      const [,name,job]=cast.find(c=>c[0]===role);
      copy.append(el("strong","",role==="merchant"?job:name+"　·　"+job),lines,buttons);
      row.append(roster,copy);
      const delta=trading?0:last.equity-(run.history.at(-2)?.equity??initialCash);
      const shipment=trading?run.hedge:last.hedge;
      const remaining=Math.max(0,amount-(shipment?.amount||0));
      let intro="";
      if(role==="merchant"){
        if(!trading){
          intro=deal?deal.why:"今天没有签港口生意，不影响主单结算。"+offer.pitch;
          say("下次你会怎么做？",deal?.tip||offer.help);
          say("再看当时的报价",offer.pitch);
        } else if(deal){
          intro="我们说好了，"+deal.label+"。收盘按约结算，和主单分别记账。";
          say("再讲讲这笔生意",offer.help);
          say("回看报价",offer.pitch);
        } else {
          intro=offer.pitch+" 这笔单独在收盘结净额。";
          if(!run.declined) {
            for (const choice of offer.choices) {
              const acceptDeal=control(choice.label,()=>{
                if(run.phase!=="trading" || run.deal)return;
                run.deal={day:run.day,id:choice.id,label:choice.label,speaker:offer.speaker};
                save();window.TideSound?.order();talk("merchant");
              },"tide-say tide-offer");
              buttons.append(acceptDeal);
            }
            buttons.append(control("不了，谢谢",()=>{run.declined=true;save();talk("dispatch");},"tide-say"));
          }else buttons.append(control("重新谈",()=>{run.declined=false;save();talk(role);},"tide-say"));
          say(reply?"再看报价":"讲讲风险",reply?"":offer.help);
        }
      } else if(role==="dispatch"){
        if(trading){
          const projectedToday=projected(o,open);
          intro=o.client+"想做这笔"+(exp?"出口":"进口")+"。按现在的牌价，扣完日费估计"+(projectedToday<0?"亏":"赚")+money(Math.abs(projectedToday))+"。"+(exp?"他们收货才付美元。等船靠岸，美元还值这个价吗？":"要付美元给供应商，别把人民币全拿去备货。");
          say("你怎么算的？",exp?"按银行买价，"+dollars(o.usd)+" × "+rate(fx)+" 得 "+money(o.usd*fx)+"。减去备货 "+money(o.upfront)+"，再扣 "+money(dailyFee)+" 日费。未算避险、库存和滞港。":
            "本地卖 "+money(o.revenue)+"，减掉 "+dollars(o.usd)+" × "+rate(fx)+" 的购汇成本、清关费 "+money(o.upfront)+" 和日费 "+money(dailyFee)+"。先按没有库存和避险算。");
          say("这一单怎么记账？",exp?"你把货卖到境外，国际收支表的货物出口记贷方。假如货款先存境外银行，对外存款增加，记借方。两边都记 "+dollars(o.usd)+"。":"进口货物 "+dollars(o.usd)+" 记借方。假如从境外存款付款，对外资产减少，同额记贷方。两边金额相等。");
          if(last)say("昨天的教训",advice(last,last.equity-(run.history.at(-2)?.equity??initialCash)));
        } else {
          intro=delta<0?"今天净资产少了 "+money(-delta)+"。咱们把钱的去向一笔笔找出来。":"今天净资产变化 "+signed(delta)+"。趁账还热乎，看看哪些是行情帮忙，哪些是咱们做的决定。";
          say(delta<0?"钱亏在哪儿？":"拆开算给我看",trace(last,delta));
          say("明天怎么办？",advice(last,delta));
          if(deal)say("来信那笔呢？",deal.why+" "+deal.tip);
        }
      } else if(role==="banker"){
        intro=o?(exp?"收美元就怕它跌，你把美元卖给我。":"付美元就怕它涨，你得从我这儿买。")+"开盘看"+(exp?"左边买入价 ":"右边卖出价 ")+rate(fx)+"。"+(remaining?"还有 "+dollars(remaining)+" 没保护，汇价每动一角就差 "+money(remaining*10)+"。":"这笔货款已有安排。"):"今天没有主单。银行按 "+rate(open.bid)+" 收美元，按 "+rate(open.ask)+" 卖美元，来回换一趟就有成本。";
        if(trading) {
          const event=markets[run.forecast[run.day-1]];
          say("港口风声怎么看？",event.delay?"雾天先看滞港费。红茶单会多一笔 460 元的风险，期权只能保汇价。":event.shift < -10?"大家都在卖美元，银行可能压低买价。出口收款会缩水，进口付美元反倒可能省钱。去柜台看看锁一半是否合适。":event.shift > 10?"买美元的人多，银行可能抬高卖价。进口要多花钱，出口换回的人民币反倒可能增加。":"留意银行买卖价之间的差距。即使中间价不变，点差扩大也会让收美元和付美元的人都吃亏。");
        }
        if(!trading&&o&&last.opening&&amount){
          const a=alternatives(last,delta);
          say("当时签远期呢？",a[1][2]+" 当天净资产会变动 "+signed(a[1][1])+"，比实际差额 "+signed(a[1][1]-delta)+"。");
          say("看期权的账",a[2][2]+" 当天净资产会变动 "+signed(a[2][1])+"。执行价决定要不要行权，能否赚回来还得扣权利金。");
        }else if(o){
          say("远期跟期权差在哪？","远期今天谈好价，到期必须换。期权先花每美元 0.12 元，"+(exp?"买看跌，跌了能按约定价卖，涨了可按市场价卖。":"买看涨，涨了能按约定价买，跌了可按市场价买。"));
          if(trading&&run.order&&panel!=="bank")buttons.append(control("带我去柜台",()=>{bankTab="hedge";change("bank");},"tide-say tide-offer"));
        }
        say("我买了又卖呢？","开盘买 100 美元付 "+money(open.ask*100)+"，立刻卖回来拿到 "+money(open.bid*100)+"。这一来一回少了 "+money((open.ask-open.bid)*100)+"，叫买卖点差。");
      }else{
        intro=trading?(o.id==="tea"?"加急茶箱得抢潮水。起雾就多付 460 元，银行也管不了这笔。":exp?"柜子装船后才收款。报价和到账之间这段时间，汇率是会动的。":"先付清关费，靠岸付美元，再收本地货款。查查仓里有多少美元能抵货款。"):last.extra?"今天雾锁航道，额外花了 "+money(last.extra)+"。":"这趟没有滞港费。日费每天都收，歇业也一样。";
        say("雾天有多贵？","红茶单的开盘净利估算要再减 460 元。"+(trading?"今天这单起雾后约 "+signed(projected(currentOrders()[1],open)-46000)+"，还没算汇率变动。":"下次起雾，先对比瓷杯和零件的利润。"));
        say("歇一天呢？","一天要付 "+money(dailyFee)+" 场租和人工。七天至少发四船，还要保住 "+money(capitalFloor)+"。利润低也要和空船成本比较。");
      }
      if(role!=="merchant" && missions) {
        const topics=missions.topics(run.day);
        if(reply==="topics"){
          buttons.replaceChildren();
          lines.textContent="今天想聊哪笔生意？";
          for(const topic of topics) say((topic.heard?"✓ ":"")+topic.label,"learn:"+topic.id);
          say("聊回这单","");
          return row;
        }
        if(reply.startsWith("learn:")){
          const [,id,more]=reply.split(":");
          const topic=missions.explain(id);
          lines.textContent=more?topic.more:topic.text;
          copy.firstElementChild.textContent=name+" · "+topic.label;
          if(topic.figure&&!more)copy.insertBefore(topic.figure,buttons);
          buttons.replaceChildren();
          say(more?"回到刚才的例子":"再讲细一点","learn:"+id+(more?"":":more"));
          say("换个话题","topics");
          say("聊回这单","");
          return row;
        }
        say("今日闲聊 · "+topics.filter(t=>t.heard).length+"/"+topics.length,"topics");
      }
      lines.textContent=reply||message||intro;
      return row;
    }

    function render(focus = false) {
      const game = el("div", "tide-game");
      const grid = el("div", "tide-board");
      const ledger = el("section", "tide-ledger");
      const top = el("div", "tide-ledger-top");
      const labels = { contracts: ["商会委托单", "contract"], bank: ["银行账本", "bank"], dock: ["码头交割单", "ship"] };
      const [label, symbol] = menu ? ["商会管理", "menu"] : labels[panel];
      top.append(glyph(symbol), el("span", "", label), el("span", "tide-ledger-day", "第 " + run.day + " 日"));
      ledger.append(top, menu ? gameMenu() : run.phase === "complete" ? ending() : panel === "bank" ? bank() : panel === "dock" ? dock() : contracts());
      ledger.tabIndex = -1;
      grid.append(stage(), ledger);
      game.append(hud(), grid, radio());
      root.replaceChildren(game);
      if (focus) ledger.focus({ preventScroll: true });
    }

    save();
    render();
  }

  window.HuiluGame = { mount };
})();
