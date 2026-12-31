import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { initial, validate, lines, sum, claims } from "./core.mjs";
mkdirSync("data", { recursive: true, mode: 0o700 });
const db = new DatabaseSync(process.env.LEDGER_PATH || "data/cartwise.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS ledger (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, body TEXT NOT NULL)",
);
export async function open() {
  const row = db.prepare("SELECT body,revision FROM ledger WHERE id=1").get();
  const revision = row?.revision || 0,
    state = row ? JSON.parse(row.body) : initial();
  async function save(s, v = revision) {
    if (v !== revision)
      throw Error("Ledger changed. Reload before continuing.");
    let ids = new Set();
    for (let r of s.receipts) {
      validate(s, r);
      for (let i of [r, ...r.items]) {
        if (!i.id || ids.has(i.id)) throw Error("Invalid or duplicate record");
        ids.add(i.id);
      }
    }
    for (let i of lines(s))
      if (
        i.left < 0 ||
        sum(i.returns, (x) => x.value) +
          sum(
            claims(s).filter((a) => a.item === i.id),
            (a) => a.value,
          ) >
          i.cost + 0.001
      )
        throw Error(
          "Credits exceed amount paid. Enter refund after adjustments.",
        );

    delete s.ownerId;
    const body = JSON.stringify(s);
    if (Buffer.byteLength(body) > 1900000)
      throw Error("Ledger is full. Export a backup first.");
    const result = v
      ? db
          .prepare(
            "UPDATE ledger SET body=?,revision=revision+1 WHERE id=1 AND revision=?",
          )
          .run(body, v)
      : db.prepare("INSERT OR IGNORE INTO ledger VALUES (1,1,?)").run(body);
    if (!result.changes) throw Error("Concurrent update. Reload and retry.");
    return revision + 1;
  }
  return { revision, state, save };
}
