import React, { useState as use, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  ScanLine,
  ReceiptText,
  ChartColumn,
  ShoppingBasket,
  ShoppingBag,
  Tags,
  Package,
  Wallet,
  PiggyBank,
  Sparkles,
  FileText,
  Settings,
  Menu,
  Moon,
  Sun,
  CalendarDays,
  Camera,
  Upload,
  Trash2,
  Plus,
  ShieldCheck,
  Clock3,
  Eye,
  BadgeDollarSign,
  Bell,
  ChevronRight,
  X,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import {
  regular,
  extra,
  initial,
  today,
  add,
  days,
  month,
  week,
  year,
  money as $,
  round,
  sum,
  groups,
  rank,
  net,
  norm,
  key,
  valid,
  classify,
  blank,
  parse,
  validate,
  records,
  lines,
  due,
  claims,
  watch,
  optional,
  range,
  total,
  stats,
  insights,
  report,
} from "../lib/core.mjs";
const names = [
    "Dashboard",
    "Scan receipt",
    "Receipt history",
    "Expense tracker",
    "Regular purchases",
    "Extra purchases",
    "Price adjustments",
    "Product history",
    "Budget planner",
    "Savings center",
    "Spending insights",
    "Reports",
    "Settings",
  ],
  icons = [
    LayoutDashboard,
    ScanLine,
    ReceiptText,
    ChartColumn,
    ShoppingBasket,
    ShoppingBag,
    Tags,
    Package,
    Wallet,
    PiggyBank,
    Sparkles,
    FileText,
    Settings,
  ];
const uid = () => crypto.randomUUID(),
  fmt = (d, opt = { month: "short", day: "numeric" }) =>
    d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", opt) : "-",
  pct = (x, y) => (y ? Math.round((100 * x) / y) + "%" : "-"),
  uniq = (a) => [...new Set(a)],
  empty = <p>No purchases recorded for this period.</p>;
function Field({ l, v, set, type = "text", opts, ...rest }) {
  return (
    <label>
      {l}
      {opts ? (
        <select value={v} onChange={(e) => set(e.target.value)} {...rest}>
          {opts.map((x) => (
            <option key={x} value={x}>
              {x || "Choose..."}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          value={v}
          onChange={(e) =>
            set(
              type === "number" && e.target.value !== ""
                ? +e.target.value
                : e.target.value,
            )
          }
          {...rest}
        />
      )}
    </label>
  );
}
const num = (l, v, set) => (
  <Field l={l} v={v} set={set} type="number" step=".01" min="0" />
);
function Row({ l, v }) {
  return (
    <div className="row">
      <span>{l}</span>
      <strong>{v}</strong>
    </div>
  );
}
function Card({ title, children, action, cls = "" }) {
  return (
    <section className={cls}>
      <div className="between">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
function Metrics({ data }) {
  return (
    <div className="metrics">
      {Object.entries(data).map(([l, v]) => (
        <div key={l}>
          <small>{l}</small>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
}
function List({ data, count = false }) {
  let max = Math.max(1, ...data.map((x) => x[1]));
  return data.length
    ? data.map(([k, v]) => (
        <div key={k}>
          <Row l={k} v={count ? v : $(v)} />
          <div className="track thin">
            <i style={{ width: pct(v, max) }} />
          </div>
        </div>
      ))
    : empty;
}
function Bars({ a, line = false, stack = false }) {
  if (!a.length) return empty;
  let max = Math.max(1, ...a.map((x) => x[1])),
    n = a.length;
  return (
    <div className="chart">
      {line && (
        <svg viewBox="0 0 300 100" preserveAspectRatio="none">
          <polyline
            points={a
              .map((x, j) =>
                [((j + 0.5) * 300) / n, 95 - (x[1] * 85) / max].join(","),
              )
              .join(" ")}
            fill="none"
            stroke="var(--green)"
            strokeWidth="3"
          />
        </svg>
      )}
      {a.map(([k, v, e], j) => (
        <div key={j} title={k + " " + $(v)}>
          <small>{$(v)}</small>
          <div style={{ height: 100, display: "flex", alignItems: "end" }}>
            <i
              style={{
                height: (100 * v) / max + "%",
                background:
                  line && n > 1
                    ? "transparent"
                    : stack
                      ? "linear-gradient(to bottom,var(--gold) " +
                        pct(e, v) +
                        ",var(--green) 0)"
                      : "var(--green)",
              }}
            />
          </div>
          <small>{k}</small>
        </div>
      ))}
    </div>
  );
}
function Ring({ r }) {
  return (
    <div className="ringbox">
      <div
        className="ring"
        style={{
          background: r.gross
            ? "conic-gradient(var(--green) " +
              pct(r.reg, r.gross) +
              ",var(--gold) 0)"
            : "var(--rail)",
        }}
      >
        <div>
          <small>Total</small>
          <b>{$(r.gross)}</b>
        </div>
      </div>
      <div className="grow">
        {["Regular", "Extras"].map((x, j) => (
          <div className="legend" key={x}>
            <small>
              <em style={{ background: j ? "var(--gold)" : "var(--green)" }} />
              {x}
            </small>
            <div className="between">
              <b>{$(j ? r.extras : r.reg)}</b>
              <small>{pct(j ? r.extras : r.reg, r.gross)}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function Gauge({ l, value, limit, goal = false }) {
  let f = value / limit || 0;
  return (
    <div>
      <Row l={l + " · " + pct(value, limit)} v={$(value) + " / " + $(limit)} />
      <div className="track">
        <i
          style={{
            width: Math.min(100, 100 * f) + "%",
            background:
              !goal && f > 1
                ? "#df5555"
                : !goal && f >= 0.75
                  ? "#de9d2f"
                  : "var(--green)",
          }}
        />
      </div>
      <p>
        {$(Math.abs(limit - value))}{" "}
        {value > limit ? (goal ? "above goal" : "over budget") : "remaining"}
      </p>
    </div>
  );
}
function download(name, body) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([body], {
      type: name.endsWith("csv") ? "text/csv" : "application/json",
    }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function csv(s) {
  let rows = [
      [
        "Receipt",
        "Date",
        "Channel",
        "Store",
        "Receipt total (first row)",
        "Receipt tax (first row)",
        "SKU",
        "Name",
        "Quantity",
        "Gross",
        "Instant",
        "Promo",
        "Allocated tax",
        "Expense",
        "Category",
        "Subcategory",
        "Plan",
        "Package",
        "Refunds (dated)",
        "Claimed (dated)",
        "Original receipt",
        "Gallons",
        "Rate",
      ],
    ],
    seen = new Set();
  for (let i of records(s)) {
    let r = s.receipts.find((x) => x.id === i.rid),
      first = !seen.has(i.rid);
    seen.add(i.rid);
    rows.push([
      i.number,
      i.date,
      i.channel,
      i.store,
      first ? r.total : "",
      first ? r.tax : "",
      i.sku,
      i.name,
      i.qty,
      i.amount,
      i.discount,
      i.promo,
      i.tax,
      i.cost,
      i.kind,
      i.cat,
      i.intent,
      i.pack,
      JSON.stringify(i.returns),
      JSON.stringify(claims(s).filter((x) => x.item === i.id)),
      i.original || "",
      i.gallons || "",
      i.rate || "",
    ]);
  }
  download(
    "Costco.csv",
    rows
      .map((r) =>
        r
          .map(
            (x) =>
              '"' +
              String(x)
                .replace(/^[=+@-]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n"),
  );
}
async function request(data) {
  let res = await fetch(
    "/api",
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  let obj = await res.json();
  if (obj.error) throw Error(obj.error);
  return obj;
}
export default function Page() {
  let [s, S] = use(null),
    [rev, V] = use(0),
    [page, P] = use(0),
    [dark, D] = use(false),
    [menu, M] = use(false),
    [error, E] = use(""),
    [busy, B] = use(false),
    [edit, A] = use(null),
    [offset, O] = use(0),
    [filters, F] = use({}),
    [alert, H] = use(false),
    [toast, T] = use("");
  useEffect(() => {
    D(localStorage.theme === "dark");
    request()
      .then((x) => {
        S(x.state);
        V(x.revision);
      })
      .catch((e) => E(e.message));
  }, []);
  function go(j) {
    P(j);
    M(false);
    H(false);
    F({});
    O(0);
    window.scrollTo(0, 0);
  }
  async function save(next, j) {
    if (busy) return;
    B(true);
    try {
      let x = await request({ state: next, revision: rev });
      S(x.state);
      V(x.revision);
      if (j !== undefined) {
        A(null);
        go(j);
      }
      T("Saved");
      setTimeout(() => T(""), 2300);
    } catch (e) {
      window.alert(e.message);
    } finally {
      B(false);
    }
  }
  if (!s)
    return (
      <main>
        <h1>Cartwise</h1>
        {error ? (
          <p>
            {error} <a href="/">Retry</a>
          </p>
        ) : (
          "Opening your private ledger..."
        )}
      </main>
    );
  let t = today(),
    mo = month(t),
    start = week(t, s.prefs.start),
    all = lines(s),
    w = watch(s),
    ready = sum(w.ready, (x) => x.value),
    dead = w.ready.map((x) => x.deadline).sort()[0],
    l = s.limits,
    now = stats(s, mo, t),
    yr = stats(s, year(t), t),
    wk = stats(s, start, t),
    categories = [...regular, ...extra, ...Object.keys(s.custom)],
    monthStart = mo;
  for (let j = 0; j < offset; j++) monthStart = month(add(monthStart, -1));
  let end = offset ? add(month(add(monthStart, 32)), -1) : t,
    r = stats(s, monthStart, end),
    top = rank(r.a, (i) => i.cat)[0],
    op = rank(r.a.filter(optional), (i) => i.cat)[0],
    used = r.gross / l.Monthly || 0;
  let notices = [];
  for (let [k, x] of Object.entries({
    Monthly: now.gross,
    Weekly: wk.gross,
    Regular: now.reg,
    Extra: now.extras,
    ...Object.fromEntries(rank(now.a, (i) => i.cat)),
  })) {
    let n = [100, 90, 75].find(
      (n) => s.prefs[n] && l[k] > 0 && x >= (l[k] * n) / 100,
    );
    if (n) notices.push(k + " budget reached " + n + "% · " + $(x) + " spent.");
  }
  if (w.ready.length)
    notices.push($(ready) + " ready to claim by " + dead + ".");
  if (s.logs[0]?.failures.length)
    notices.push("Price check issues · " + s.logs[0].failures.join(", "));
  if (!s.logs.length || days(t, s.logs[0].date) > 4)
    notices.push(
      s.logs.length
        ? "Price monitoring overdue. Check the connection."
        : "No automated check recorded yet.",
    );
  let scan = () => {
      A(null);
      go(1);
    },
    button = (
      <button className="primary" onClick={scan}>
        <ScanLine />
        Scan receipt
      </button>
    );
  let list = records(s).filter(
    (i) =>
      (page !== 4 || i.kind === "Regular") &&
      (page !== 5 || i.kind === "Extra") &&
      (!filters.store || filters.store === i.store) &&
      (!filters.kind || filters.kind === i.kind) &&
      (!filters.cat || filters.cat === i.cat) &&
      (!filters.q || norm(i.name + i.sku + i.number).includes(norm(filters.q))),
  );
  let from = valid(filters.from) ? filters.from : list[0]?.date || mo,
    to = valid(filters.to) ? filters.to : t,
    a = range(
      page === 2 ? list : list.filter((i) => i.channel !== "Refund"),
      from,
      to,
    );
  if (from > to) from = to;
  let controls = (
    <section className="fields">
      {[
        ["q", "Product, SKU or receipt"],
        ["from", "From"],
        ["to", "Through"],
        ["store", "Location", ["", ...uniq(all.map((i) => i.store))]],
        ...([4, 5].includes(page)
          ? []
          : [["kind", "Category", ["", "Regular", "Extra"]]]),
        ["cat", "Subcategory", ["", ...categories]],
      ].map(([k, n, o]) => (
        <Field
          key={k}
          l={n}
          type={k === "q" ? "search" : "date"}
          opts={o}
          v={filters[k] || ""}
          set={(x) => F({ ...filters, [k]: x })}
        />
      ))}
      <button onClick={() => F({})}>Reset</button>
    </section>
  );
  function receipts(data) {
    return data.length ? (
      data.map((x) => (
        <button
          className="receipt"
          key={x.id}
          onClick={() => {
            A(x);
            go(1);
          }}
        >
          <span className="tile">
            <ReceiptText />
          </span>
          <span className="grow">
            {x.store} · {x.number}
            <small>
              {x.date} · {x.items.length} lines · {x.channel}
            </small>
          </span>
          <b>
            {x.channel === "Refund" ? "−" : ""}
            {$(x.total)}
          </b>
          <ChevronRight />
        </button>
      ))
    ) : (
      <div className="empty">
        <span className="tile">
          <ReceiptText />
        </span>
        <div>
          <b>No receipts yet</b>
          <p>Scan a receipt to start tracking purchases.</p>
        </div>
      </div>
    );
  }
  let main;
  if (page === 0)
    main = (
      <>
        <div className="duo">
          <section className="hero">
            <img src="/groceries.svg" alt="" />
            <div>Monthly purchases</div>
            <h1>{$(r.gross)}</h1>
            <div className="heroText">
              {$(Math.abs(l.Monthly - r.gross))}{" "}
              {used > 1 ? "over budget" : "remaining"}
            </div>
            <small style={{ color: "white", marginTop: 5 }}>
              Net {$(r.net)} · Refunds {$(r.refund)}
            </small>
            <div className="budget">
              <div className="track">
                <i
                  style={{
                    width: Math.min(100, used * 100) + "%",
                    background:
                      used > 1
                        ? "#ff8981"
                        : used >= 0.75
                          ? "#ffd171"
                          : "#a3efb0",
                  }}
                />
              </div>
              <div className="between">
                <span>{pct(r.gross, l.Monthly)} used</span>
                <span>{$(l.Monthly)} budget</span>
              </div>
            </div>
          </section>
          <Card
            title={
              <>
                <Tags />
                Price watch
              </>
            }
            action={
              <button className="link" onClick={() => go(6)}>
                View all
              </button>
            }
          >
            <h1>{$(ready)}</h1>
            <small>Ready to claim</small>
            <div className="line" />
            <Row
              l={
                <>
                  <Eye />
                  Items watched
                </>
              }
              v={w.watched.length}
            />
            <Row
              l={
                <>
                  <Clock3 />
                  Next claim deadline
                </>
              }
              v={fmt(dead)}
            />
          </Card>
        </div>
        <div className="strip">
          {[
            ["This week", wk.gross, CalendarDays, 3],
            ["Regular", r.reg, ShoppingBasket, 4],
            ["Extras", r.extras, ShoppingBag, 5],
            ["Saved this year", yr.saved, PiggyBank, 9],
          ].map(([k, v, I, j]) => (
            <button key={k} onClick={() => go(j)}>
              <span className="tile">
                <I />
              </span>
              <span>
                <small>{k}</small>
                <b>{$(v)}</b>
              </span>
            </button>
          ))}
        </div>
        <div className="duo">
          <Card title="Spending activity" action={<small>Weekly</small>}>
            <Activity a={r.a} b={monthStart} e={end} s={s} />
          </Card>
          <Card title="Spending split">
            <Ring r={r} />
          </Card>
        </div>
        <div className="duo">
          <Card
            title="Recent receipts"
            action={
              <button className="link" onClick={() => go(2)}>
                View all
              </button>
            }
          >
            {receipts(
              s.receipts
                .filter((x) => x.date >= monthStart && x.date <= end)
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 3),
            )}
          </Card>
          <Card
            title={
              <>
                <Sparkles />
                Savings insights
              </>
            }
          >
            <Row l="Top category" v={top?.[0] || "-"} />
            <p>
              {ready
                ? "Claim " + $(ready) + " before " + dead
                : op
                  ? "Your largest optional category is " +
                    op[0] +
                    ". Spending 10% less could free " +
                    $(op[1] * 0.1) +
                    "."
                  : "No optional spending to trim in this period."}
            </p>
            <button className="link" onClick={() => go(10)}>
              Explore insights
            </button>
          </Card>
        </div>
        <Metrics
          data={{
            "Recovered this month": $(now.claimed),
            "Recovered this year": $(yr.claimed),
            "Lifetime recovered": $(sum(claims(s), (x) => x.value)),
          }}
        />
      </>
    );
  if (page === 1)
    main = (
      <Scan key={edit?.id || "new"} {...{ s, edit, save, categories, busy }} />
    );
  if (page === 2)
    main = (
      <>
        {controls}
        <Card
          title="Receipts"
          action={<button onClick={() => csv(s)}>Export CSV</button>}
        >
          {receipts(
            s.receipts
              .filter((x) => a.some((i) => i.rid === x.id))
              .sort((a, b) => b.date.localeCompare(a.date)),
          )}
        </Card>
      </>
    );
  if ([3, 4, 5, 7, 10].includes(page))
    main = (
      <>
        {controls}
        {page === 7 ? (
          <Products {...{ a, all, t, s }} />
        ) : page === 10 ? (
          <Ideas {...{ a, list, from, to, l, s, save }} />
        ) : (
          <Expenses {...{ s, a, list, from, to, wk, now, yr }} />
        )}
      </>
    );
  if (page === 6) main = <Adjust {...{ s, save, w, t, ready, now, yr }} />;
  if (page === 8)
    main = <Budget {...{ s, save, now, wk, yr, t, categories }} />;
  if (page === 9) main = <Savings {...{ s, t, mo, start, ready, all, l }} />;
  if (page === 11) main = <Reports {...{ s, save }} />;
  if (page === 12) main = <SettingsPage {...{ s, save, dark, toggle }} />;
  function toggle() {
    localStorage.theme = dark ? "light" : "dark";
    D(!dark);
  }
  return (
    <div className={dark ? "dark" : ""}>
      <div className="shell">
        {menu && <div className="shade" onClick={() => M(false)} />}
        <aside className={menu ? "show" : ""}>
          <div className="brand">
            <img src="/favicon.svg" alt="" />
            Cartwise
          </div>
          <nav>
            {names.map((n, j) => {
              let I = icons[j];
              return (
                <React.Fragment key={j}>
                  {[0, 3, 8, 12].includes(j) && (
                    <small>
                      {
                        {
                          0: "Overview",
                          3: "Purchases",
                          8: "Planning",
                          12: "Account",
                        }[j]
                      }
                    </small>
                  )}
                  <button
                    className={page === j ? "active" : ""}
                    onClick={() => (j === 1 ? scan() : go(j))}
                  >
                    <I />
                    {n}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
          <div className="user">
            <b>CW</b>
            <div>
              My account<small>Arizona · USD</small>
            </div>
          </div>
        </aside>
        <main>
          <header>
            <button
              aria-label="Open navigation"
              className="mobile"
              onClick={() => M(true)}
            >
              <Menu />
            </button>
            <div className="grow">
              <h1>{names[page]}</h1>
              {page === 0 && <p>Costco spending and savings</p>}
            </div>
            <button className="icon" aria-label="Toggle theme" onClick={toggle}>
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="icon"
              aria-label="Notifications"
              onClick={() => H(!alert)}
            >
              <Bell />
              {notices.length > 0 && <sup />}
            </button>
            {page === 0 && (
              <label className="month">
                <CalendarDays />
                <select
                  aria-label="Dashboard month"
                  value={offset}
                  onChange={(e) => O(+e.target.value)}
                >
                  {Array.from(
                    {
                      length: Math.max(
                        12,
                        Math.ceil(days(t, all[0]?.date || t) / 30) + 2,
                      ),
                    },
                    (_, j) => (
                      <option key={j} value={j}>
                        {new Date(
                          +t.slice(0, 4),
                          +t.slice(5, 7) - 1 - j,
                          1,
                        ).toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        })}
                      </option>
                    ),
                  )}
                </select>
              </label>
            )}
            {page !== 1 && button}
          </header>
          {(alert ||
            (page === 0 &&
              notices.some(
                (x) =>
                  x.includes("budget") ||
                  x.includes("overdue") ||
                  x.includes("issues"),
              ))) && (
            <Card title="Notifications">
              {notices.length
                ? notices.map((x) => <p key={x}>{x}</p>)
                : "All caught up"}
            </Card>
          )}
          {main}
          <footer>
            <ShieldCheck />
            Private ledger · Arizona time ·{" "}
            {s.logs[0]
              ? "Last check " + s.logs[0].date
              : "No price checks recorded"}
          </footer>
        </main>
        {(busy || toast) && (
          <div className="toast">{busy ? "Saving..." : toast}</div>
        )}
      </div>
    </div>
  );
}
function Activity({ a, b, e, s }) {
  let data = [];
  for (let d = week(b, s.prefs.start); d <= e; d = add(d, 7))
    data.push([fmt(d), total(range(a, d, add(d, 6)))]);
  return (
    <div className="activity">
      {a.length ? (
        <Bars a={data} />
      ) : (
        <>
          <div className="gridlines">
            {["$100", "$75", "$50", "$25", "$0"].map((x) => (
              <small key={x}>
                {x}
                <i />
              </small>
            ))}
            <span>No spending recorded</span>
          </div>
          <div className="between">
            {data.map(([k]) => (
              <small key={k}>{k}</small>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function Scan({ s, edit, save, categories, busy }) {
  let [r, R] = use(() =>
      structuredClone(
        edit || {
          date: "",
          store: "",
          number: "",
          tax: "",
          total: "",
          channel: "Warehouse",
          items: [],
        },
      ),
    ),
    [text, Z] = use(""),
    [progress, G] = use(""),
    [checked, C] = use(false),
    [custom, K] = use(""),
    [kind, Y] = use("Regular"),
    [images, J] = use([]);
  function patch(x) {
    C(false);
    R({ ...r, ...x });
  }
  function update(i, x) {
    patch({ items: r.items.map((v) => (v === i ? { ...v, ...x } : v)) });
  }
  async function read(files) {
    if (!files.length) return;
    G("Loading recognition...");
    let w;
    try {
      if (!window.Tesseract)
        await new Promise((ok, fail) => {
          let el = document.createElement("script");
          el.src = "/tesseract.min.js";
          el.onload = ok;
          el.onerror = fail;
          document.head.append(el);
        });
      w = await window.Tesseract.createWorker("eng", 1, {
        workerPath: location.origin + "/worker.min.js",
        corePath: location.origin + "/tesseract-core-lstm.wasm.js",
        langPath: location.origin,
        workerBlobURL: false,
        logger: (m) => G(m.status + " " + Math.round(100 * m.progress) + "%"),
      });
      await w.setParameters({
        tessedit_pageseg_mode: "6",
        preserve_interword_spaces: "1",
      });
      let raw = text;
      for (let f of files) {
        let url = URL.createObjectURL(f);
        J((a) => [...a, url]);
        let x = await w.recognize(f);
        raw += "\n" + x.data.text;
        Z(raw);
      }
      if (!r.items.length) extract(raw);
      else G("");
    } catch {
      alert(
        "Unable to read this image. Paste copied text or enter items below.",
      );
    } finally {
      w?.terminate();
      G("");
    }
  }
  function extract(t) {
    let x = parse(t, s);
    patch({ ...x, items: x.items.map((i) => ({ ...i, id: uid() })) });
  }
  function submit() {
    try {
      let { warnings, ...receipt } = r;
      receipt.id = r.id || uid();
      validate(s, receipt);
      if (
        !edit &&
        s.receipts.some(
          (x) =>
            x.date === r.date &&
            norm(x.store) === norm(r.store) &&
            x.total === r.total,
        ) &&
        !confirm(
          "Same date, store and total as an existing receipt. Confirm a separate purchase?",
        )
      )
        return;
      if (
        edit &&
        edit.items.some(
          (i) =>
            claims(s).some((c) => c.item === i.id) &&
            !receipt.items.some((x) => x.id === i.id && x.sku === i.sku),
        )
      )
        throw Error(
          "Undo the linked claim before removing or replacing this product.",
        );
      let rules = { ...s.rules };
      if (!["Refund", "Fuel"].includes(r.channel))
        for (let i of r.items) {
          rules[key(i.sku)] = i.cat;
          rules["n" + norm(i.name)] = i.cat;
        }
      save(
        {
          ...s,
          rules,
          receipts: [receipt, ...s.receipts.filter((x) => x.id !== receipt.id)],
        },
        2,
      );
    } catch (e) {
      alert(e.message);
    }
  }
  let diff = round(+r.total - sum(r.items, net) - Number(r.tax));
  return (
    <>
      {!edit && (
        <Card title="Add your receipt">
          <p>
            Photos stay on this device. Only reviewed entries are saved. Select
            multiple pages together or append pages and extract again.
          </p>
          <div className="flex">
            {["Take photo", "Upload images"].map((n, j) => (
              <label key={n} className={j ? "btn" : "btn primary"}>
                {j ? <Upload /> : <Camera />}
                {n}
                <input
                  hidden
                  type="file"
                  accept="image/*"
                  multiple={!!j}
                  capture={j ? undefined : "environment"}
                  disabled={!!progress}
                  onChange={(e) => read([...e.target.files])}
                />
              </label>
            ))}
            {progress}
          </div>
          {images.map((x) => (
            <a href={x} target="_blank" key={x}>
              <img src={x} height="110" alt="Scan" />
            </a>
          ))}
          <details open={!!text}>
            <summary>Paste or review receipt text</summary>
            <textarea value={text} onChange={(e) => Z(e.target.value)} />
            <button
              onClick={() => {
                if (
                  !r.items.length ||
                  confirm("Replace the current draft from this text?")
                )
                  extract(text);
              }}
            >
              Extract items
            </button>
          </details>
        </Card>
      )}
      <Card title="Receipt details">
        <div className="fields">
          {[
            ["date", "Purchase date"],
            ["channel", "Channel"],
            ["store", "Warehouse # or Costco.com"],
            ["number", "Receipt or order number"],
          ].map(([k, n]) => (
            <Field
              key={k}
              l={n}
              type={k === "date" ? "date" : "text"}
              opts={
                k === "channel"
                  ? ["Warehouse", "Online", "Fuel", "Refund"]
                  : null
              }
              v={r[k]}
              set={(x) =>
                patch({
                  [k]: x,
                  ...(k === "channel"
                    ? { store: x === "Online" ? "Costco.com" : "" }
                    : {}),
                })
              }
            />
          ))}
        </div>
        {r.warnings?.map((x, j) => (
          <p className="warn" key={j}>
            Review omitted line · {x}
          </p>
        ))}
      </Card>
      <Card title={"Review products · " + r.items.length}>
        <p>
          Use the line total before discounts. Enter each discount once. Pack
          size helps verify matches, for example 32 oz. Use Refund for a
          separate credit, with positive amounts. Never also add that credit to
          the original line.
        </p>
        {r.items.map((i, j) => (
          <article key={i.id}>
            <div className="between">
              <b>
                {j + 1}. {i.name || "Product"} · {$(net(i))}
              </b>
              <button
                aria-label="Remove item"
                onClick={() => patch({ items: r.items.filter((x) => x !== i) })}
              >
                <Trash2 />
              </button>
            </div>
            <div className="fields">
              {[
                ["sku", "Item number"],
                ["name", "Name"],
                ["pack", "Package size"],
              ].map(([k, n]) => (
                <Field
                  key={k}
                  l={n}
                  v={i[k]}
                  set={(x) => update(i, { [k]: x })}
                  onBlur={() => {
                    if (!i.cat) update(i, { cat: classify(s, i) });
                  }}
                />
              ))}
              {[
                ["qty", "Quantity"],
                ["amount", "Gross line $"],
                ["discount", "Instant savings $"],
                ["promo", "Other promotion $"],
              ].map(([k, n]) => (
                <React.Fragment key={k}>
                  {num(n, i[k], (x) => update(i, { [k]: x }))}
                </React.Fragment>
              ))}
              <Field
                l={
                  i.cat
                    ? regular.includes(i.cat) || s.custom[i.cat] === "Regular"
                      ? "Regular"
                      : "Extra"
                    : "Review category"
                }
                opts={["", ...categories]}
                v={i.cat}
                set={(x) => update(i, { cat: x })}
              />
              <Field
                l="Purchase intent"
                opts={[
                  "Unspecified",
                  "Planned",
                  "Unplanned",
                  "Impulse",
                  "Necessary",
                ]}
                v={i.intent}
                set={(x) => update(i, { intent: x })}
              />
            </div>
            <label className="check">
              <input
                type="checkbox"
                checked={!!i.exclude}
                onChange={(e) => update(i, { exclude: e.target.checked })}
              />
              Exclude from price watch (special order or ineligible)
            </label>
            {i.returns.map((v, n) => (
              <div className="fields" key={n}>
                {["date", "qty", "value"].map((k, h) => (
                  <Field
                    key={k}
                    l={["Refund date", "Returned units", "Actual refund $"][h]}
                    type={h ? "number" : "date"}
                    v={v[k]}
                    set={(x) =>
                      update(i, {
                        returns: i.returns.map((u) =>
                          u === v ? { ...u, [k]: x } : u,
                        ),
                      })
                    }
                  />
                ))}
                <button
                  onClick={() =>
                    update(i, { returns: i.returns.filter((u) => u !== v) })
                  }
                >
                  Remove refund
                </button>
              </div>
            ))}
            {r.channel === "Refund" && (
              <Field
                l="Original receipt (if known)"
                v={i.original || ""}
                set={(x) => update(i, { original: x })}
              />
            )}
            {r.channel === "Fuel" && (
              <div className="fields">
                {num("Gallons", i.gallons || "", (x) =>
                  update(i, { gallons: x }),
                )}
                {num("Price per gallon", i.rate || "", (x) =>
                  update(i, { rate: x }),
                )}
              </div>
            )}
            {edit && r.channel !== "Refund" && (
              <button
                className="link"
                onClick={() =>
                  update(i, {
                    returns: [
                      ...i.returns,
                      { date: today(), qty: 1, value: 0 },
                    ],
                  })
                }
              >
                Add return or refund
              </button>
            )}
          </article>
        ))}
        <button
          onClick={() =>
            patch({ items: [...r.items, { ...blank(), id: uid() }] })
          }
        >
          <Plus />
          Add product
        </button>
        <details>
          <summary>Create subcategory</summary>
          <div className="fields">
            <Field l="Name" v={custom} set={K} />
            <Field l="Category" v={kind} opts={["Regular", "Extra"]} set={Y} />
            <button
              disabled={
                !custom.trim() ||
                categories.includes(custom) ||
                Object.hasOwn(s.limits, custom)
              }
              onClick={() => {
                save({ ...s, custom: { ...s.custom, [custom]: kind } });
                K("");
              }}
            >
              Create
            </button>
          </div>
        </details>
      </Card>
      <Card title="Reconcile">
        <Row l="After discounts" v={$(sum(r.items, net))} />
        <div className="fields">
          {num("Sales tax", r.tax, (x) => patch({ tax: x }))}
          {num("Receipt total", r.total, (x) => patch({ total: x }))}
        </div>
        <Row l="Difference" v={r.total === "" ? "-" : $(diff)} />
        <label className="check">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => C(e.target.checked)}
          />
          I checked every line, void, quantity, category and discount against
          the receipt.
        </label>
        <div className="flex">
          <button
            className="primary"
            disabled={busy || !checked || diff !== 0 || !r.items.length}
            onClick={submit}
          >
            Save receipt
          </button>
          {edit && (
            <button
              className="danger"
              onClick={() => {
                if (
                  confirm("Delete receipt, refunds and related claim records?")
                )
                  save(
                    {
                      ...s,
                      receipts: s.receipts.filter((x) => x.id !== r.id),
                      actions: Object.fromEntries(
                        Object.entries(s.actions).filter(
                          ([, x]) => !edit.items.some((i) => i.id === x.item),
                        ),
                      ),
                    },
                    2,
                  );
              }}
            >
              Delete receipt
            </button>
          )}
        </div>
      </Card>
    </>
  );
}
function Adjust({ s, save, w, t, ready, now, yr }) {
  let [o, U] = use({
    sku: "",
    name: "",
    store: "",
    pack: "",
    channel: "Warehouse",
    price: "",
    start: "",
    end: "",
    source: "",
    limit: 1,
    verified: false,
  });
  function act(m, status) {
    let value = m.value;
    if (status === "Claimed") {
      let x = prompt("Actual credit received in USD", value);
      if (!x || !(+x > 0) || !isFinite(+x)) return;
      value = round(+x);
    }
    let actions = { ...s.actions };
    if (status)
      actions[m.id] = { status, date: t, item: m.item, value, snapshot: m };
    else delete actions[m.id];
    save({ ...s, actions });
  }
  return (
    <>
      <Metrics
        data={{
          "Ready to claim": $(ready),
          "Items watched": w.watched.length,
          "Next claim": w.ready.map((x) => x.deadline).sort()[0] || "-",
          "Recovered this month": $(now.claimed),
          "This year": $(yr.claimed),
          Lifetime: $(sum(claims(s), (x) => x.value)),
        }}
      />
      <p>
        Warehouse purchases go to the original warehouse. For Costco.com use the{" "}
        <a
          href="https://customerservice.costco.com/app/answers/detail/a_id/628"
          target="_blank"
        >
          online request and policy
        </a>
        . Approval is discretionary. We use the earlier of 30 days or sale end,
        adjusted for known warehouse closures. Check local hours.
      </p>
      {[
        "Pending",
        "Upcoming",
        "Potential",
        "Alternative",
        "Claimed",
        "Dismissed",
        "Not a Match",
        "Expired",
      ].map((k) => {
        let data = w.matches.filter((x) => x.status === k);
        return k !== "Pending" && !data.length ? null : (
          <Card key={k} title={k === "Pending" ? "Ready to claim" : k}>
            {!data.length && (
              <p>No verified drops to claim. Check potential matches below.</p>
            )}
            {data.map((m) => (
              <article key={m.id}>
                <h3>
                  {m.product} · #{m.sku}
                </h3>
                <p>
                  {m.channel === "Online"
                    ? "Request online"
                    : "Claim at the Service Desk"}{" "}
                  · {m.store} · {m.name} {m.pack} · Purchased {m.date} ·{" "}
                  {m.number}
                </p>
                <Row
                  l={$(m.original) + " to " + $(m.price) + " × " + m.qty}
                  v={$(k === "Claimed" ? s.actions[m.id].value : m.value)}
                />
                <p>
                  {m.receipt || !m.source?.startsWith("https://") ? (
                    m.source
                  ) : (
                    <a href={m.source} target="_blank" rel="noreferrer">
                      {m.source}
                    </a>
                  )}{" "}
                  {!m.receipt && m.start + " - " + m.end}
                </p>
                {m.note && <p>{m.note}</p>}
                <p>
                  Recommended by {m.deadline} · 30 days on {add(m.date, 30)}
                </p>
                <div className="flex">
                  {s.actions[m.id] ? (
                    <button onClick={() => act(m, null)}>Undo</button>
                  ) : (
                    k !== "Expired" && (
                      <>
                        {["Pending", "Alternative"].includes(k) && (
                          <button
                            className="primary"
                            onClick={() => act(m, "Claimed")}
                          >
                            I Claimed It
                          </button>
                        )}
                        <button onClick={() => act(m, "Not a Match")}>
                          Not a Match
                        </button>
                        <button onClick={() => act(m, "Dismissed")}>
                          Dismiss
                        </button>
                      </>
                    )
                  )}
                </div>
              </article>
            ))}
          </Card>
        );
      })}
      <Card title="Watching">
        {!w.watched.length && <p>No eligible products recorded.</p>}
        {groups(w.watched, (i) => i.rid).map(([id, v]) => (
          <details key={id}>
            <summary>
              {v[0].number} · {v[0].store} · {days(due(v[0], s), t)} days left ·{" "}
              {due(v[0], s)}
            </summary>
            {v.map((i) => (
              <Row
                key={i.id}
                l={i.name + " #" + i.sku + " · " + (i.pack || "Check pack")}
                v={$(i.paid) + " × " + i.left}
              />
            ))}
          </details>
        ))}
      </Card>
      <section>
        <details>
          <summary>Record a lower price</summary>
          <div className="fields">
            {Object.keys(o)
              .filter((k) => k !== "verified")
              .map((k) => (
                <Field
                  key={k}
                  l={k}
                  type={
                    ["price", "limit"].includes(k)
                      ? "number"
                      : ["start", "end"].includes(k)
                        ? "date"
                        : "text"
                  }
                  opts={k === "channel" ? ["Warehouse", "Online"] : null}
                  v={o[k]}
                  set={(x) => U({ ...o, [k]: x })}
                />
              ))}
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={o.verified}
              onChange={(e) => U({ ...o, verified: e.target.checked })}
            />
            I verified identical product, pack, location, price, dates and
            quantity limit.
          </label>
          <button
            onClick={() => {
              if (
                !valid(o.start) ||
                !valid(o.end) ||
                o.start > o.end ||
                !o.sku ||
                !o.name ||
                !o.store ||
                !(o.price > 0) ||
                !Number.isInteger(o.limit) ||
                o.limit < 1 ||
                !o.source.startsWith("https://")
              )
                return alert(
                  "Complete all fields with an HTTPS evidence link.",
                );
              save({ ...s, offers: [...s.offers, o] });
            }}
          >
            Save evidence
          </button>
        </details>
      </section>
      <Card title="Check history">
        {!s.logs.length && <p>No automated checks recorded.</p>}
        {s.logs.map((x, j) => (
          <p key={j}>
            {x.at} · {x.checked.join(", ")} {x.failures.join(", ")}
          </p>
        ))}
      </Card>
    </>
  );
}

function Expenses({ s, a, list, from, to, wk, now, yr }) {
  let r = stats(s, from, to, list),
    weeks = [],
    months = [];
  for (
    let b = week(from, s.prefs.start);
    b <= to && weeks.length < 5200;
    b = add(b, 7)
  )
    weeks.push([b, range(a, b, add(b, 6))]);
  for (
    let b = month(from);
    b <= to && months.length < 1200;
    b = month(add(b, 32))
  )
    months.push([
      b,
      stats(
        s,
        [b, from].sort()[1],
        [add(month(add(b, 32)), -1), to].sort()[0],
        list,
      ),
    ]);
  let avg = r.gross / weeks.length || 0,
    am = months.length || 1;
  return (
    <>
      <Metrics
        data={{
          "Selected spend": $(r.gross),
          Regular: $(r.reg),
          Extras: $(r.extras),
          "Net spend": $(r.net),
          Discounts: $(r.instant + r.promo),
          Trips: r.trips,
          "Average trip": $(r.gross / (r.trips || 1)),
          "Largest trip": $(rank(a, (i) => i.rid)[0]?.[1] || 0),
          "Weekly average": $(avg),
          "Monthly average": $(r.gross / am),
          "Regular / month": $(r.reg / am),
          "Extra / month": $(r.extras / am),
        }}
      />
      <p>
        Tax is allocated proportionally. Averages include partial periods and
        weeks without logged purchases. Net uses credit dates.
      </p>
      <div className="pair">
        <Card title="Spending split">
          <Ring r={r} />
        </Card>
        <Card title="Weekly spending">
          <Bars
            a={weeks
              .filter(([, v]) => v.length)
              .map(([b, v]) => [fmt(b), total(v)])}
          />
        </Card>
        {[
          "Monthly spending",
          "Regular and extras",
          "Monthly savings",
          "Budget vs actual",
        ].map((x, j) => (
          <Card key={x} title={x}>
            <Bars
              line={j === 0 || j === 2}
              stack={j === 1}
              a={months
                .filter(([, v]) => v.trips || v.saved)
                .flatMap(([b, v]) =>
                  j === 3
                    ? [
                        [b.slice(0, 7), v.gross],
                        ["Target", s.limits.Monthly],
                      ]
                    : [[b.slice(0, 7), j === 2 ? v.saved : v.gross, v.extras]],
                )}
            />
          </Card>
        ))}
        <Card title="Subcategories">
          <List data={rank(a, (i) => i.cat)} />
        </Card>
        <Card title="Top 10 products">
          <List data={rank(a, (i) => i.name).slice(0, 10)} />
        </Card>
      </div>
      <Card title="Monthly changes">
        {months.map(([b, v], j) => {
          let p = months[j - 1]?.[1];
          return v.trips ? (
            <Row
              key={b}
              l={b.slice(0, 7) + " · " + $(v.gross)}
              v={
                p?.gross
                  ? $(v.gross - p.gross) +
                    (v.gross > p.gross * 1.2 ? " · up >20%" : "")
                  : "-"
              }
            />
          ) : null;
        })}
      </Card>
      <Card title="Week by week">
        {!a.length && empty}
        {weeks.reverse().map(([b, v]) => {
          let p = range(
              list.filter((i) => i.channel !== "Refund"),
              add(b, -7),
              add(b, -1),
            ),
            n = total(v);
          return (
            <details key={b}>
              <summary>
                {b} - {add(b, 6)} · {v.length ? $(n) : "No entries"}
              </summary>
              <Metrics
                data={{
                  Regular: $(total(v.filter((i) => i.kind === "Regular"))),
                  Extras: $(total(v.filter((i) => i.kind === "Extra"))),
                  "Vs previous": p.length ? $(n - total(p)) : "-",
                  "Vs average": $(n - avg),
                  "Budget balance": $(s.limits.Weekly - n),
                }}
              />
              <List data={rank(v, (i) => i.cat)} />
              {v.map((i) => (
                <Row key={i.id} l={i.name + " × " + i.qty} v={$(i.cost)} />
              ))}
            </details>
          );
        })}
      </Card>
    </>
  );
}
function Products({ a, all, t, s }) {
  return (
    <Card title="Products by purchase frequency">
      {!a.length && empty}
      {groups(a, (i) => i.sku)
        .sort((a, b) => b[1].length - a[1].length)
        .map(([k, v]) => {
          if (v[0].channel === "Fuel")
            return (
              <details key="fuel">
                <summary>
                  Regular gasoline · {v.length} fill-ups · {$(total(v))}
                </summary>
                {v.map((x) => (
                  <Row
                    key={x.id}
                    l={x.date + " · " + x.gallons + " gal at $" + x.rate}
                    v={$(x.cost)}
                  />
                ))}
              </details>
            );
          let i = v.at(-1),
            ds = uniq(v.map((x) => x.date)),
            n = ds.length,
            gap = n > 1 ? days(i.date, ds[0]) / (n - 1) : 0,
            prev = v.at(-2),
            rise = prev && prev.paid < i.paid,
            sale = v.filter((x) => x.discount + x.promo > 0).length,
            annual = range(all, year(t), t),
            share = total(annual.filter((x) => x.sku === k)) / total(annual),
            cadence =
              n < 3
                ? "Learning pattern"
                : gap <= 9
                  ? "Weekly"
                  : gap <= 18
                    ? "Every two weeks"
                    : gap <= 36
                      ? "Monthly"
                      : "Occasional";
          return (
            <details key={k}>
              <summary>
                {i.name} · #{k} · {cadence} {rise ? " · Price up" : ""}{" "}
                {share >= 0.1
                  ? " · " + pct(share, 1) + " of annual spending"
                  : ""}
              </summary>
              <p>
                {i.kind} · {i.cat} · {ds[0]} to {i.date}
              </p>
              <Metrics
                data={{
                  Purchases: uniq(v.map((x) => x.rid)).length,
                  Quantity: sum(v, (x) => x.qty),
                  "Avg gap": gap ? gap.toFixed(1) + " days" : "-",
                  Average: $(sum(v, net) / sum(v, (x) => x.qty)),
                  Low: $(Math.min(...v.map((x) => x.paid))),
                  High: $(Math.max(...v.map((x) => x.paid))),
                  Latest: $(i.paid),
                  Spent: $(total(v)),
                  Discounts: $(sum(v, (x) => x.discount + x.promo)),
                  Sales: sale + " lines",
                  Adjustments: $(
                    sum(
                      claims(s).filter((c) => v.some((x) => x.id === c.item)),
                      (c) => c.value,
                    ),
                  ),
                }}
              />
              {n >= 3 && (
                <p>
                  Estimated next purchase · {add(i.date, Math.round(gap))}{" "}
                  {days(i.date, ds[n - 2]) < 0.7 * gap
                    ? "· Recent purchases are closer together"
                    : ""}
                </p>
              )}
              {v.map((x, j) => {
                let u = x.pack
                  ?.trim()
                  .match(/^(\d+(?:\.\d+)?)\s*(oz|lb|count|ct|kg|g|ml|l)$/i);
                return (
                  <Row
                    key={x.id}
                    l={
                      x.date +
                      " · " +
                      x.pack +
                      (u && +u[1] ? " · " + $(x.paid / +u[1]) + "/" + u[2] : "")
                    }
                    v={
                      $(x.paid) +
                      (j ? " (" + $(x.paid - v[j - 1].paid) + ")" : "")
                    }
                  />
                );
              })}
            </details>
          );
        })}
    </Card>
  );
}
function Budget({ s, save, now, wk, yr, t, categories }) {
  let [l, L] = use(s.limits),
    [cat, C] = use(categories[0]),
    values = {
      Monthly: now.gross,
      Stretch: now.gross,
      Weekly: wk.gross,
      Regular: now.reg,
      Extra: now.extras,
      "Monthly savings": now.saved,
      "Annual savings": yr.saved,
      ...Object.fromEntries(rank(now.a, (i) => i.cat)),
    };
  let field = (k) => (
    <div key={k}>{num(k, l[k] ?? 0, (x) => L({ ...l, [k]: x }))}</div>
  );
  return (
    <>
      <Card title="Budget targets">
        <p>
          Extras are included in the monthly target. Stretch is the overall
          ceiling. Zero disables optional targets. Category budgets are monthly.
        </p>
        <div className="fields">{Object.keys(l).map(field)}</div>
        <div className="fields">
          <Field l="Subcategory" v={cat} opts={categories} set={C} />
          <button onClick={() => L({ ...l, [cat]: l[cat] || 0 })}>
            Add target
          </button>
          <button
            className="primary"
            onClick={() =>
              Object.values(l).some((x) => x === "" || x < 0) ||
              !l.Monthly ||
              l.Stretch < l.Monthly
                ? alert("Check targets and stretch ceiling.")
                : save({ ...s, limits: l })
            }
          >
            Save budgets
          </button>
        </div>
      </Card>
      <Card title="Budget used">
        {Object.entries(s.limits)
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <Gauge
              key={k}
              l={k}
              value={values[k] || 0}
              limit={v}
              goal={k.endsWith("savings")}
            />
          ))}
        <Row
          l="Month-end estimate at current daily pace"
          v={
            now.trips
              ? $(
                  (now.gross * days(month(add(month(t), 32)), month(t))) /
                    +t.slice(8),
                )
              : "-"
          }
        />
      </Card>
    </>
  );
}
function Simulator({ a, from, to, l }) {
  let [cut, C] = use(10),
    [imp, I] = use(0),
    [other, O] = use(0),
    [cap, A] = use(""),
    [budget, B] = use(l.Monthly);
  let weeks = Math.max(1, (days(to, from) + 1) / 7),
    base = total(a.filter(optional)) / weeks,
    impulse =
      total(a.filter((i) => optional(i) && i.intent === "Impulse")) / weeks,
    protectedCost = total(a) / weeks - base;
  let after =
      (impulse * (1 - imp / 100) + (base - impulse) * (1 - other / 100)) *
      (1 - cut / 100),
    saving =
      base -
      Math.min(
        after,
        cap === "" ? Infinity : Math.max(0, cap),
        budget === ""
          ? Infinity
          : Math.max(0, (budget * 12) / 52 - protectedCost),
      );
  return (
    <Card title="Savings simulator">
      <p>
        {from} to {to} · Optional extras average {$(base)} per week. Estimates
        use at least one week. Necessary purchases stay protected. Reductions
        apply sequentially, then the tighter cap applies.
      </p>
      {[
        ["All optional extras", cut, C],
        ["Impulse purchases", imp, I],
        ["Other optional purchases", other, O],
      ].map(([k, v, set]) => (
        <label key={k}>
          {k} · {v}%
          <input
            type="range"
            min="0"
            max="100"
            value={v}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
      ))}
      <div className="fields">
        {num("Weekly optional limit", cap, A)}
        {num("Monthly budget", budget, B)}
      </div>
      {budget !== "" && (budget * 12) / 52 < protectedCost && (
        <p>Protected spending alone exceeds this target.</p>
      )}
      <h3>Projected savings</h3>
      <Metrics
        data={{
          Weekly: $(saving),
          Monthly: $((saving * 52) / 12),
          Annual: $(saving * 52),
          "3 years": $(saving * 156),
          "5 years": $(saving * 260),
        }}
      />
      <p>Annual savings from cutting extras alone</p>
      {[10, 20, 30].map((x) => (
        <Row key={x} l={x + "%"} v={$((base * 52 * x) / 100)} />
      ))}
    </Card>
  );
}
function Ideas({ a, list, from, to, l, s, save }) {
  let p = range(
      list.filter((i) => i.channel !== "Refund"),
      add(from, -days(to, from) - 1),
      add(from, -1),
    ),
    tips = insights(a, p);
  return (
    <>
      <Card title="Spending signals">
        <p>
          Calculated from recorded purchases and the preceding equal-length
          period. Saved report notes appear below.
        </p>
        {tips.length ? (
          tips.map((x, j) => <article key={j}>{x}</article>)
        ) : (
          <p>No discretionary patterns to flag yet.</p>
        )}
        {s.reports.find((x) => x.analysis)?.analysis}
      </Card>
      <Simulator {...{ a, from, to, l }} />
    </>
  );
}
function Savings({ s, t, mo, start, ready, all, l }) {
  let last = add(mo, -1),
    before = stats(s, month(last), last),
    prior = stats(s, month(add(month(last), -1)), add(month(last), -1));
  return (
    <>
      {[
        ["This week", start],
        ["This month", mo],
        ["This year", year(t)],
        ["Lifetime", "0001-01-01"],
      ].map(([k, b]) => {
        let r = stats(s, b, t);
        return (
          <Card key={k} title={k} action={<b>{$(r.saved)} saved</b>}>
            <Metrics
              data={{
                Instant: $(r.instant),
                Promotions: $(r.promo),
                Recovered: $(r.claimed),
                Refunds: $(r.refund),
                "Net spent": $(r.net),
              }}
            />
          </Card>
        );
      })}
      <Card title="Separate from confirmed savings">
        <Row l="Pending adjustments" v={$(ready)} />
        <Row
          l="Recorded discretionary reduction · last full month vs preceding month"
          v={
            before.trips && prior.trips
              ? $(Math.max(0, prior.opt - before.opt))
              : "Insufficient history"
          }
        />
        <p>
          Refunds reduce spending. Discounts are already reflected in receipt
          totals.
        </p>
      </Card>
      <Simulator a={all} from={all[0]?.date || mo} to={t} l={l} />
    </>
  );
}
function Reports({ s, save }) {
  return (
    <>
      <Card title="Completed periods">
        <p>
          Generate a report for the last completed week or month. Scheduled
          reports appear here when saved.
        </p>
        <div className="flex">
          {["weekly", "monthly"].map((k) => (
            <button
              key={k}
              onClick={() => {
                let r = report(s, k);
                save({
                  ...s,
                  reports: [
                    {
                      ...r,
                      analysis: s.reports.find(
                        (x) => x.type === k && x.start === r.start,
                      )?.analysis,
                    },
                    ...s.reports.filter(
                      (x) => x.type !== k || x.start !== r.start,
                    ),
                  ],
                });
              }}
            >
              Generate {k}
            </button>
          ))}
        </div>
      </Card>
      {s.reports.map((r) => (
        <Card key={r.start + r.type} title={r.type + " · " + r.start}>
          <div className="report">
            {r.body}
            {"\n"}
            {r.analysis}
          </div>
        </Card>
      ))}
    </>
  );
}
function SettingsPage({ s, save, dark, toggle }) {
  let [p, P] = use(s.prefs);
  return (
    <>
      <Card title="Preferences">
        <button onClick={toggle}>{dark ? "Light" : "Dark"} mode</button>
        <div className="fields">
          <Field
            l="Week begins"
            opts={[
              "Sunday",
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ]}
            v={
              [
                "Sunday",
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
              ][p.start]
            }
            set={(x) =>
              P({
                ...p,
                start: [
                  "Sunday",
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday",
                ].indexOf(x),
              })
            }
          />
          <Field
            l="Extra closures · YYYY-MM-DD, ..."
            v={p.closed}
            set={(x) => P({ ...p, closed: x })}
          />
        </div>
        <p>In-app budget notices</p>
        {[75, 90, 100, "alerts", "weekly", "monthly"].map((k) => (
          <label key={k} className="check">
            <input
              type="checkbox"
              checked={p[k]}
              onChange={(e) => P({ ...p, [k]: e.target.checked })}
            />
            {typeof k === "number"
              ? k + "%"
              : k === "alerts"
                ? "Email verified drops and deadlines"
                : "Email " + k + " reports"}
          </label>
        ))}
        <p>
          Email delivery requires an external mail service. These settings
          control the outgoing queue.
        </p>
        <button className="primary" onClick={() => save({ ...s, prefs: p })}>
          Save preferences
        </button>
      </Card>
      <Card title="Private data">
        <p>
          Keep backups private. Restoring replaces the ledger. Photos and
          payment details are not stored.
        </p>
        <div className="flex">
          <button onClick={() => csv(s)}>Export CSV</button>
          <button onClick={() => download("Cartwise.json", JSON.stringify(s))}>
            Back up JSON
          </button>
          <label className="btn">
            Restore
            <input
              type="file"
              accept=".json"
              hidden
              onChange={async (e) => {
                try {
                  let v = JSON.parse(await e.target.files[0].text());
                  if (Object.keys(initial()).some((k) => !(k in v)))
                    throw Error();
                  v.receipts.forEach((r) => validate(v, r));
                  watch(v);
                  if (confirm("Replace all data with this backup?")) save(v, 0);
                } catch {
                  alert("Invalid backup");
                }
              }}
            />
          </label>
          <button
            className="danger"
            onClick={() => {
              if (
                prompt(
                  "Type DELETE to erase your ledger, rules and reports.",
                ) === "DELETE"
              )
                save(initial(), 0);
            }}
          >
            Delete my data
          </button>
        </div>
      </Card>
    </>
  );
}
