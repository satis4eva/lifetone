import { test } from "node:test";
import assert from "node:assert/strict";
import { can, homeFor, roleOf } from "../src/lib/permissions.ts";

test("admins with no role are owners", () => assert.equal(roleOf({ staffRole: null }), "OWNER"));
test("unknown role falls back to owner", () => assert.equal(roleOf({ staffRole: "X" }), "OWNER"));
test("agents can't see payouts or settings", () => {
  assert.equal(can("AGENT", "bookings"), true);
  assert.equal(can("AGENT", "payouts"), false);
  assert.equal(can("AGENT", "settings"), false);
});
test("only owners manage the team", () => {
  assert.equal(can("OWNER", "team"), true);
  assert.equal(can("MANAGER", "team"), false);
});
test("finance lands on payouts", () => assert.equal(homeFor("FINANCE"), "/portal/payouts"));
