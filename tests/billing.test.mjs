import assert from "node:assert/strict";
import test from "node:test";
import { splitBill } from "../src/billing.js";

test("supports six participants without a fixed member limit", () => {
  const memberIds = ["a", "b", "c", "d", "e", "f"];
  const items = [
    { amount: 600, members: memberIds, mode: "equal" },
    { amount: 60, members: memberIds, mode: "proportional" },
  ];

  const shares = splitBill(items, memberIds);

  assert.equal(Object.keys(shares).length, 6);
  assert.deepEqual(Object.values(shares), [110, 110, 110, 110, 110, 110]);
  assert.equal(Object.values(shares).reduce((sum, value) => sum + value, 0), 660);
});

test("ignores inactive members and reconciles rounding to the bill total", () => {
  const activeMemberIds = ["a", "b", "c", "d", "e"];
  const items = [
    { amount: 100, members: ["a", "b", "c", "d", "e", "inactive"], mode: "equal" },
    { amount: 7, members: ["a", "b", "c", "d", "e"], mode: "proportional" },
  ];

  const shares = splitBill(items, activeMemberIds);
  const displayedTotal = Object.values(shares).reduce((sum, value) => sum + value, 0);

  assert.equal(Object.hasOwn(shares, "inactive"), false);
  assert.equal(Number(displayedTotal.toFixed(2)), 107);
});
