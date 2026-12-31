export const regular =
  "Fruits and vegetables|Milk, eggs and dairy|Meat, seafood and protein|Rice, grains and pantry staples|Bread and bakery essentials|Cooking oils and ingredients|Regular groceries|Frozen food essentials|Cleaning supplies|Laundry products|Paper towels and toilet paper|Personal hygiene products|Regular health and wellness essentials|Other recurring household essentials".split(
    "|",
  );
export const extra =
  "Snacks and sweets|Desserts and treats|Specialty beverages|Impulse purchases|Prepared meals and convenience foods|Electronics and gadgets|Clothing and accessories|Furniture and home decorations|Kitchen gadgets and appliances|Seasonal and holiday purchases|Entertainment|Gifts|New products purchased to try|Bulk purchases beyond normal needs|Other miscellaneous purchases".split(
    "|",
  );
export const initial = () => ({
  receipts: [],
  offers: [],
  actions: {},
  reports: [],
  logs: [],
  sent: [],
  custom: {},
  rules: {},
  limits: {
    Monthly: 400,
    Weekly: 92.31,
    Regular: 0,
    Extra: 0,
    Stretch: 500,
    "Monthly savings": 0,
    "Annual savings": 0,
  },
  prefs: {
    start: 1,
    alerts: true,
    weekly: false,
    monthly: false,
    75: true,
    90: true,
    100: true,
    closed: "",
  },
});
export const today = () =>
    new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Phoenix" }).format(
      new Date(),
    ),
  add = (d, n) =>
    new Date(Date.parse(d) + 86400000 * n).toISOString().slice(0, 10),
  days = (d, b) => (Date.parse(d) - Date.parse(b)) / 86400000,
  month = (d) => d.slice(0, 7) + "-01",
  week = (d, s = 1) => add(d, -((new Date(d).getUTCDay() - s + 7) % 7)),
  year = (d) => d.slice(0, 4) + "-01-01",
  money = (n) =>
    Number(n).toLocaleString("en-US", { style: "currency", currency: "USD" }),
  round = (n) => Math.round((+n + 1e-9) * 100) / 100,
  sum = (a, f = (x) => x) =>
    round(a.reduce((s, x) => s + Number(f(x) || 0), 0)),
  groups = (a, f) => Object.entries(Object.groupBy(a, f)),
  rank = (a, f, g = (x) => x.cost) =>
    groups(a, f)
      .map(([k, v]) => [k, sum(v, g)])
      .sort((a, b) => b[1] - a[1]),
  valid = (d) =>
    typeof d === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(d) &&
    isFinite(Date.parse(d)) &&
    add(d, 0) === d,
  net = (i) => round(i.amount - i.discount - i.promo),
  norm = (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, ""),
  key = (s) => String(s).replace(/^0+/, "");
export function classify(s, i) {
  const rule = s.rules[key(i.sku)] || s.rules["n" + norm(i.name)];
  if (rule) return rule;
  const j = [
    /cookie|cake|dessert|ice cream|brownie|muffin/,
    /chips|candy|snack|chocol|crackers|popcorn|pretzel/,
    /soda|coke|energy drink|wine|beer|kombucha|pepsi/,
    /rotiss|pizza|prepared|lasagna|ravioli/,
    /laptop|tv\b|airpod|samsung|ipad|usb/,
    /shirt|socks|jeans|pants|shoes|jacket/,
    /chair|sofa|rug|decor/,
    /blender|air fryer|toaster/,
    /christmas|halloween/,
    /gift/,
    /frozen|frzn/,
    /apple|banana|grape|berries|berry|avocado|spinach|onion|potato|pepper|tomato|broccoli|carrot|lettuce|mango|cucumber|salad/,
    /milk|eggs?|yog|butter|cheese|paneer|dairy/,
    /beef|chicken|salmon|shrimp|fish|turkey|pork|protein|whey|tofu|tuna/,
    /rice|pasta|oats|grain|lentil|beans|quinoa/,
    /bread|bagel|tortilla/,
    /oil|salt|flour|sugar|spice/,
    /detergent|tide\b|laundry/,
    /paper towel|bath tissue|toilet paper|bounty/,
    /cleaner|clorox|disinfect|dish soap/,
    /shampoo|tooth|deodorant|body wash/,
    /vitamin|ibuprofen|allergy/,
  ].findIndex((r) => r.test(i.name.toLowerCase()));
  return (
    [...regular, ...extra][
      [
        15, 14, 16, 18, 19, 20, 21, 22, 23, 25, 7, 0, 1, 2, 3, 4, 5, 9, 10, 8,
        11, 12,
      ][j]
    ] || ""
  );
}
export const blank = () => ({
  sku: "",
  name: "",
  qty: 1,
  amount: "",
  discount: 0,
  promo: 0,
  pack: "",
  cat: "",
  intent: "Unspecified",
  returns: [],
});
export function parse(t, s) {
  let items = [],
    warnings = [],
    date = "",
    store = "",
    number = "",
    tax = "",
    total = "",
    q = 1,
    discounts = [];
  for (let line of t
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean)) {
    let m = line.match(/\b(\d\d?)\/(\d\d?)\/(\d{4}|\d\d)\b/);
    if (m)
      date =
        m[3].padStart(4, "20") +
        "-" +
        m[1].padStart(2, "0") +
        "-" +
        m[2].padStart(2, "0");
    if (
      (m = line.match(
        /(?:warehouse|whse|store|costco|[A-Za-z ]{3,})\s*#\s*(\d{1,5})\b/i,
      )) &&
      !/receipt|trans|order/i.test(line)
    )
      store = "#" + m[1];
    if (
      (m = line.match(
        /(?:receipt|transaction|order|trans)\s*(?:number|no\.?)?\s*[#: ]+\s*([\w-]{3,})/i,
      ))
    )
      number = m[1];
    if (/void/i.test(line)) {
      let v = line
        .replace(/void/gi, "")
        .trim()
        .match(/^[EF ]*(\d{3,})\s+.*?([\d,]+\.\d\d)\s*-?\s*[A-Z]*$/i);
      let j = v
        ? items.findLastIndex(
            (i) =>
              i.sku === key(v[1]) && i.amount === +v[2].replaceAll(",", ""),
          )
        : -1;
      if (j >= 0) items.splice(j, 1);
      warnings.push(
        (j >= 0 ? "Removed void pair: " : "Check void against earlier rows: ") +
          line,
      );
      continue;
    }
    if (
      /^(sub\s*total|total number|change|cash|visa|payment|member|debit|credit|mastercard|total savings|balance|amount tendered)/i.test(
        line,
      )
    )
      continue;
    if (
      (m = line.match(
        /^[* ]*(tax|total|grand total)\s*[:$* ]+(\d[\d,]*\.\d\d)/i,
      ))
    ) {
      if (/^tax/i.test(m[1])) tax = +m[2].replaceAll(",", "");
      else total = +m[2].replaceAll(",", "");
      continue;
    }
    if ((m = line.match(/^\d+\s*\/\s*(\d+)\s+\$?(\d+\.\d\d)\s*-/))) {
      discounts.push([key(m[1]), +m[2], line]);
      continue;
    }
    if ((m = line.match(/^(\d+)\s*@\s*\$?\d+\.\d\d/))) {
      q = +m[1];
      continue;
    }
    if (
      (m = line.match(/^[EF ]*(\d{3,})\s+(.+?)\s+\$?([\d,]+\.\d\d)\s*[A-Z]*$/i))
    ) {
      let i = {
        ...blank(),
        sku: key(m[1]),
        name: m[2],
        qty: q,
        amount: +m[3].replaceAll(",", ""),
      };
      q = 1;
      i.cat = classify(s, i);
      items.push(i);
    } else if (/\d[.,]\d\d/.test(line)) warnings.push(line);
  }
  for (let [sku, v, l] of discounts) {
    let a = items.filter((x) => x.sku === sku);
    if (a.length === 1) a[0].discount = round(a[0].discount + v);
    else warnings.push(l);
  }
  return {
    date,
    store,
    number,
    tax,
    total,
    items,
    warnings,
    channel: "Warehouse",
  };
}
export function validate(s, r) {
  if (
    !valid(r.date) ||
    r.date > today() ||
    !r.number?.trim() ||
    !r.store?.trim() ||
    !["Warehouse", "Online", "Fuel", "Refund"].includes(r.channel) ||
    !r.items.length
  )
    throw Error("Check date, receipt number, location and products.");
  if (
    s.receipts.some(
      (x) =>
        x.id !== r.id &&
        norm(x.number) === norm(r.number) &&
        x.channel === r.channel,
    )
  )
    throw Error("Duplicate receipt number. Check history.");
  let cash = (x) =>
    typeof x === "number" && isFinite(x) && x >= 0 && round(x) === x;
  if (
    !cash(r.tax) ||
    !cash(r.total) ||
    round(sum(r.items, net) + r.tax) !== r.total
  )
    throw Error("Enter tax and reconcile the total to the cent.");
  for (let i of r.items) {
    if (
      (r.channel !== "Fuel" && (!/^\d+$/.test(i.sku) || !key(i.sku))) ||
      !i.name.trim() ||
      !Number.isInteger(i.qty) ||
      i.qty < 1 ||
      ![i.amount, i.discount, i.promo].every(cash) ||
      net(i) < 0 ||
      ![...regular, ...extra, ...Object.keys(s.custom)].includes(i.cat)
    )
      throw Error(
        "Check every item number, name, whole package quantity, price and category.",
      );
    if (
      !Array.isArray(i.returns) ||
      i.returns.some(
        (x) =>
          !valid(x.date) ||
          x.date < r.date ||
          x.date > today() ||
          !cash(x.value) ||
          !Number.isInteger(x.qty) ||
          x.qty < 0,
      ) ||
      sum(i.returns, (x) => x.qty) > i.qty
    )
      throw Error("Invalid refund or returned quantity.");
  }
}
export function records(s) {
  return s.receipts
    .flatMap((r) => {
      let acc = 0,
        allocated = 0;
      return r.items.map((i, j) => {
        acc += net(i);
        let through =
            j === r.items.length - 1
              ? r.tax
              : round((r.tax * acc) / (r.total - r.tax || 1)),
          tax = round(through - allocated);
        allocated = through;
        let returned = sum(
          s.receipts
            .filter((c) => c.channel === "Refund")
            .flatMap((c) =>
              c.items.filter((x) => x.original === r.number && x.sku === i.sku),
            ),
          (x) => x.qty,
        );
        return {
          ...i,
          exclude: i.exclude || r.channel === "Fuel" || r.channel === "Refund",
          sku: key(i.sku),
          date: r.date,
          store: r.store,
          number: r.number,
          channel: r.channel,
          rid: r.id,
          id: i.id,
          tax,
          cost: round(net(i) + tax),
          paid: net(i) / i.qty,
          left: i.qty - returned - sum(i.returns, (x) => x.qty),
          kind:
            regular.includes(i.cat) || s.custom[i.cat] === "Regular"
              ? "Regular"
              : "Extra",
        };
      });
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}
export function lines(s) {
  return records(s).filter((i) => i.channel !== "Refund");
}
export function closed(d, s) {
  let y = +d.slice(0, 4),
    a = y % 19,
    b = Math.floor(y / 100),
    c = y % 100,
    h =
      (19 * a +
        b -
        Math.floor(b / 4) -
        Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) +
        15) %
      30,
    l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7,
    n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  let w = new Date(d).getUTCDay(),
    m = d.slice(5, 7),
    v = +d.slice(8);
  return (
    s.prefs.closed.includes(d) ||
    ["01-01", "07-04", "12-25"].includes(d.slice(5)) ||
    d ===
      new Date(Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1))
        .toISOString()
        .slice(0, 10) ||
    (w === 1 && ((m === "05" && v >= 25) || (m === "09" && v <= 7))) ||
    (w === 4 && m === "11" && v >= 22 && v <= 28)
  );
}
export function due(i, s, end = "9999-12-31") {
  let d = [add(i.date, 30), end].sort()[0];
  while (i.channel === "Warehouse" && closed(d, s)) d = add(d, -1);
  return d;
}
export const claims = (s) =>
  Object.values(s.actions).filter((a) => a.status === "Claimed");
export function watch(s, t = today()) {
  let all = lines(s),
    watched = all.filter(
      (i) =>
        i.left &&
        due(i, s) >= t &&
        !i.exclude &&
        !/gold bar|silver bar|precious metal|gold coin/i.test(i.name) &&
        !claims(s).some((a) => a.item === i.id),
    ),
    matches = [];
  for (let i of all) {
    if (
      i.exclude ||
      !i.left ||
      /gold bar|silver bar|precious metal|gold coin/i.test(i.name)
    )
      continue;
    let offers = [
      ...s.offers,
      ...all
        .filter(
          (j) =>
            j.sku === i.sku &&
            j.date > i.date &&
            j.channel === i.channel &&
            norm(j.store) === norm(i.store) &&
            !j.exclude &&
            j.paid < i.paid &&
            !/leg.*thigh|per lb|variable weight/i.test(j.name),
        )
        .map((j) => ({
          sku: j.sku,
          price: j.paid,
          start: j.date,
          end: add(i.date, 30),
          store: j.store,
          channel: j.channel,
          name: j.name,
          pack: j.pack,
          limit: j.qty,
          source: "Receipt " + j.number + " · observed " + j.date + " only",
          verified:
            j.date === t && norm(i.name) === norm(j.name) && j.qty === i.qty,
          receipt: true,
        })),
    ];
    for (let o of offers) {
      if (
        key(o.sku) !== i.sku ||
        o.channel !== i.channel ||
        o.start <= i.date ||
        o.start > add(i.date, 30) ||
        o.price >= i.paid ||
        o.end < o.start
      )
        continue;
      let deadline = due(i, s, o.end),
        id = [i.id, o.start, o.price, o.channel, norm(o.store)].join(":"),
        act = s.actions[id],
        qty = Math.min(i.left, o.limit || i.left);
      let verified =
        o.verified === true &&
        !!norm(i.pack) &&
        o.pack?.toLowerCase().replace(/\s/g, "") ===
          i.pack.toLowerCase().replace(/\s/g, "") &&
        norm(i.store) === norm(o.store) &&
        o.limit > 0 &&
        o.source;
      if (deadline < o.start) continue;
      let status =
        act?.status ||
        (deadline < t
          ? "Expired"
          : o.start > t
            ? "Upcoming"
            : verified
              ? "Pending"
              : "Potential");
      if (claims(s).some((a) => a.item === i.id) && status !== "Claimed")
        continue;
      let m = {
        ...o,
        id,
        item: i.id,
        product: i.name,
        number: i.number,
        date: i.date,
        original: i.paid,
        qty,
        deadline,
        value: round((i.paid - o.price) * qty),
        status,
      };
      let old = matches.find((x) => x.id === id);
      if (!old) matches.push(m);
      else if (status === "Pending") Object.assign(old, m);
    }
  }
  for (let a of claims(s))
    if (a.snapshot && !matches.some((m) => m.id === a.snapshot.id))
      matches.push({ ...a.snapshot, status: "Claimed" });
  let ready = [];
  for (let m of matches
    .filter((x) => x.status === "Pending")
    .sort((a, b) => b.value - a.value)) {
    if (!ready.some((x) => x.item === m.item)) {
      let used = sum(
        ready.filter(
          (x) =>
            x.sku === m.sku &&
            x.start === m.start &&
            x.store === m.store &&
            x.price === m.price &&
            x.channel === m.channel,
        ),
        (x) => x.qty,
      );
      used += sum(
        claims(s)
          .map((x) => x.snapshot)
          .filter(
            (x) =>
              x &&
              x.sku === m.sku &&
              x.start === m.start &&
              x.store === m.store &&
              x.price === m.price &&
              x.channel === m.channel,
          ),
        (x) => x.qty,
      );
      if (used >= m.limit) m.status = "Potential";
      else {
        m.qty = Math.min(m.qty, m.limit - used);
        m.value = round((m.original - m.price) * m.qty);
        ready.push(m);
      }
    } else m.status = "Alternative";
  }
  return { watched, matches, ready };
}

export const optional = (i) => i.kind === "Extra" && i.intent !== "Necessary",
  range = (a, b, e) => a.filter((i) => i.date >= b && i.date <= e),
  total = (a) => sum(a, (x) => x.cost);
export function stats(s, b, e, all = records(s)) {
  let credits = range(
    all.filter((i) => i.channel === "Refund"),
    b,
    e,
  );
  all = all.filter((i) => i.channel !== "Refund");
  let a = range(all, b, e),
    gross = total(a),
    reg = total(a.filter((x) => x.kind === "Regular")),
    extras = round(gross - reg),
    opt = total(a.filter(optional)),
    instant = sum(a, (i) => i.discount),
    promo = sum(a, (i) => i.promo),
    refund = round(
      total(credits) +
        sum(
          range(
            all.flatMap((i) => i.returns),
            b,
            e,
          ),
          (x) => x.value,
        ),
    ),
    claimed = sum(
      range(
        claims(s).filter((c) => all.some((i) => i.id === c.item)),
        b,
        e,
      ),
      (x) => x.value,
    ),
    trips = groups(a, (i) => i.rid).length;
  return {
    a,
    gross,
    reg,
    extras,
    opt,
    instant,
    promo,
    refund,
    claimed,
    trips,
    saved: round(instant + promo + claimed),
    net: round(gross - refund - claimed),
  };
}
export function insights(a, p) {
  if (!a.length) return [];
  let tips = [],
    top = rank(a.filter(optional), (i) => i.cat)[0],
    u = a.filter(
      (i) => optional(i) && ["Impulse", "Unplanned"].includes(i.intent),
    );
  if (top)
    tips.push(
      top[0] +
        " leads optional spending at " +
        money(top[1]) +
        ". A 20% cut would free " +
        money(top[1] * 0.2) +
        ".",
    );
  if (u.length)
    tips.push(
      u.length +
        " unplanned or impulse lines cost " +
        money(total(u)) +
        ". Put the biggest one, " +
        rank(u, (i) => i.name)[0][0] +
        ", on a 24-hour list.",
    );
  let price = 0,
    volume = 0,
    common = 0;
  for (let [sku, v] of groups(a, (x) => x.sku)) {
    let i = v.at(-1),
      old = p.filter((x) => x.sku === sku),
      prev = old.at(-1),
      trips = new Set(v.map((x) => x.rid)).size;
    if (trips > 1 && v.every(optional))
      tips.push(
        i.name +
          " appeared on " +
          trips +
          " trips (" +
          money(total(v)) +
          "). Check stock before buying again.",
      );
    if (!prev) continue;
    if (old.length >= 2 && i.qty > (1.5 * sum(old, (x) => x.qty)) / old.length)
      tips.push(
        i.name +
          ": " +
          i.qty +
          " packages vs a previous average of " +
          (sum(old, (x) => x.qty) / old.length).toFixed(1) +
          ". Check how long they last.",
      );
    if (trips > new Set(old.map((x) => x.rid)).size)
      tips.push(
        i.name +
          " appeared on " +
          trips +
          " trips, up from " +
          new Set(old.map((x) => x.rid)).size +
          ".",
      );
    if (
      i.channel === "Fuel" ||
      !i.pack ||
      ![...old, ...v].every((x) => norm(x.pack) === norm(i.pack))
    )
      continue;
    let q = sum(v, (x) => x.qty),
      z = sum(old, (x) => x.qty),
      before = sum(old, net) / z,
      now = sum(v, net) / q;
    common++;
    price += (now - before) * q;
    volume += (q - z) * before;
    if (now > before + 0.005)
      tips.push(
        i.name +
          " rose from " +
          money(before) +
          " to " +
          money(now) +
          " per package. Compare unit prices.",
      );
    if (
      optional(i) &&
      [...old, ...v].filter((x) => x.discount + x.promo > 0).length >= 2
    )
      tips.push(
        "Consider waiting for another discount on " +
          i.name +
          ". It was discounted at least twice.",
      );
  }
  if (common)
    tips.unshift(
      "For " +
        common +
        " matching pack sizes, price changes explain " +
        money(price) +
        " and quantity changes " +
        money(volume) +
        " of the pre-tax change.",
    );
  if (p.length)
    for (let [k, n] of rank(a, (i) => i.cat)) {
      let delta = n - total(p.filter((x) => x.cat === k));
      if (delta > 0.01)
        tips.push(
          k +
            " increased by " +
            money(delta) +
            " to " +
            money(n) +
            " versus the previous period.",
        );
    }
  return tips;
}
export function report(s, type, end = today()) {
  let weekly = type === "weekly",
    b = weekly ? week(end, s.prefs.start) : month(end),
    e = add(b, -1),
    start = weekly ? add(b, -7) : month(e),
    prev = weekly ? add(start, -7) : month(add(start, -1)),
    r = stats(s, start, e),
    p = stats(s, prev, add(start, -1)),
    y = stats(s, year(e), e),
    limit = s.limits[weekly ? "Weekly" : "Monthly"],
    w = watch(s),
    tips = insights(r.a, p.a);
  let fmt = (x) =>
    x.map(([k, v]) => k + " " + money(v)).join(", ") || "None recorded";
  let body = [
    start + " through " + e,
    r.a.length
      ? "Recorded spending " + money(r.gross)
      : "No purchases recorded. Coverage unknown.",
    "Regular " +
      money(r.reg) +
      " · Extra " +
      money(r.extras) +
      (r.gross
        ? " (" +
          Math.round((100 * r.reg) / r.gross) +
          "% regular / " +
          Math.round((100 * r.extras) / r.gross) +
          "% extra)"
        : ""),
    "Budget " +
      money(limit) +
      " · " +
      money(Math.abs(limit - r.gross)) +
      (limit >= r.gross ? " remaining" : " over"),
    p.a.length
      ? "Change vs previous period " + money(r.gross - p.gross)
      : "No comparison period recorded",
    "Categories · " + fmt(rank(r.a, (i) => i.cat)),
    "Largest items · " + fmt(rank(r.a, (i) => i.name).slice(0, 5)),
    "Optional · " + fmt(rank(r.a.filter(optional), (i) => i.name).slice(0, 5)),
    "Most frequent · " +
      groups(r.a, (i) => i.sku)
        .map(([, v]) => [v[0].name, new Set(v.map((x) => x.rid)).size])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([k, v]) => k + " × " + v)
        .join(", "),
    "Instant " +
      money(r.instant) +
      " · Promotions " +
      money(r.promo) +
      " · Claimed " +
      money(r.claimed) +
      " · Returns " +
      money(r.refund),
    "Net " +
      money(r.net) +
      " · Available at report time " +
      money(sum(w.ready, (x) => x.value)),
    "Year to date " + money(y.gross) + " · Saved " + money(y.saved),
    "Possible next-period savings at 10% less optional spending " +
      money(r.opt * 0.1),
    ...tips.slice(0, 4),
    "Next goals",
    ...[
      r.opt
        ? "Keep optional purchases under " + money(r.opt * 0.9)
        : "Tag discretionary items as planned or impulse.",
      w.ready.length
        ? "Review " + w.ready.length + " pending adjustments."
        : "Review price changes before each shopping trip.",
      "Check household supplies before restocking.",
    ],
  ].join("\n");
  return { type, start, e, body };
}
export function inbox(s) {
  let t = today(),
    out = [];
  if (s.prefs.alerts)
    for (let m of watch(s).ready) {
      let urgent = days(m.deadline, t) <= 3,
        id = m.id + (urgent ? "due" : "new");
      if (!s.sent.includes(id) && !(s.sent.includes(m.id + "due") && !urgent))
        out.push({
          id,
          body: [
            m.product + " #" + m.sku,
            m.store + " · " + m.channel,
            "Paid " +
              money(m.original) +
              " · Now " +
              money(m.price) +
              " × " +
              m.qty +
              " · Credit " +
              money(m.value),
            "Claim by " + m.deadline,
            m.source,
            m.start + " to " + m.end,
          ].join("\n"),
        });
    }
  for (let r of s.reports) {
    let id = r.type + r.start;
    if (s.prefs[r.type] && !s.sent.includes(id) && days(t, r.e) <= 3)
      out.push({ id, body: r.body });
  }
  return out;
}
