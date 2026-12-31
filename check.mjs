import assert from "node:assert/strict";
import {
  parse,
  initial,
  validate,
  watch,
  stats,
  due,
  inbox,
  lines,
  today,
} from "./lib/core.mjs";
let s = initial(),
  r = parse(
    "11/25/24\nWarehouse #123\nReceipt #456\nE 2023427 ORG MILK 11.99 A\n0000399128 / 2023427 3.30-\nTAX 0.00\nTOTAL 8.69\nVISA 8.69",
    s,
  );
r.id = "r";
Object.assign(r.items[0], { id: "a", pack: "1 gallon" });
validate(s, r);
s.receipts.push(r);
assert.throws(() => validate(s, { ...r, id: "duplicate" }));
assert.equal(due(r, s), "2024-12-24");
let o = {
  sku: "2023427",
  price: 6,
  start: "2024-12-01",
  end: "2024-12-15",
  pack: "1 gallon",
  limit: 1,
  verified: true,
  channel: "Warehouse",
  store: "#123",
  source: "https://example.org",
  name: "ORG MILK",
};
s.offers = [
  o,
  o,
  { ...o, price: 7 },
  { ...o, price: 4, store: "#567" },
  { ...o, price: 1, channel: "Online" },
];
assert.equal(watch(s, "2024-11-30").ready.length, 0);
let w = watch(s, "2024-12-05");
assert.equal(w.ready.length, 1);
assert.equal(w.ready[0].value, 2.69);
assert.equal(watch(s, "2024-12-16").ready.length, 0);
s.actions[w.ready[0].id] = {
  item: "a",
  date: "2024-12-05",
  value: 2.69,
  status: "Claimed",
};
r.items[0].returns = [{ date: "2024-12-07", qty: 1, value: 6 }];
let x = stats(s, "2024-11-01", "2024-12-31");
assert.equal(x.net, 0);
assert.equal(x.saved, 5.99);
console.log("Checks passed");
let h = initial();
h.custom.Fuel = "Regular";
let fuel = {
  ...r,
  id: "fuel",
  channel: "Fuel",
  number: "test",
  items: [{ ...r.items[0], id: "fuelitem", sku: "", cat: "Fuel", returns: [] }],
};
validate(h, fuel);
h.receipts.push(fuel);
let credit = {
  ...r,
  id: "credit",
  channel: "Refund",
  number: "test2",
  items: [{ ...r.items[0], id: "ci", returns: [] }],
};
validate(h, credit);
h.receipts.push(credit);
assert.equal(watch(h, r.date).watched.length, 0);
assert.equal(stats(h, r.date, r.date).net, 0);
assert.equal(stats(h, r.date, r.date).trips, 1);
