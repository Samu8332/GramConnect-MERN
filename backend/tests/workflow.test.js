const test = require("node:test");
const assert = require("node:assert");
const { applyAction, scopeFilter, ACTIONS } = require("../src/utils/workflow");

const ward = { role: "ward", name: "W", villageCode: "1", wardNumber: "2" };
const pan = { role: "panchayat", name: "P", villageCode: "1" };
const off = { role: "officer", name: "O", department: "Roads & Buildings", districtCode: "9" };
const fresh = () => ({ status: "Pending Ward Review", history: [] });

test("full happy path reaches Resolved with a complete history", () => {
  const c = fresh();
  applyAction(c, "verify", {}, ward);
  applyAction(c, "forwardPanchayat", {}, ward);
  applyAction(c, "acceptPanchayat", {}, pan);
  applyAction(c, "forwardDepartment", { department: "Roads & Buildings", remarks: "please check" }, pan);
  applyAction(c, "acceptDepartment", {}, off);
  applyAction(c, "assignStaff", { name: "Ramesh", mobile: "9876543210" }, off);
  applyAction(c, "scheduleInspection", { date: "2026-12-10", time: "10:30" }, off);
  applyAction(c, "startWork", {}, off);
  applyAction(c, "resolve", { notes: "Filled with gravel" }, off);
  assert.strictEqual(c.status, "Resolved");
  assert.strictEqual(c.history.length, 9);
  assert.strictEqual(c.departmentName, "Roads & Buildings");
  assert.strictEqual(c.fieldStaffName, "Ramesh");
});

test("wrong role is blocked", () => {
  assert.throws(() => applyAction(fresh(), "verify", {}, pan), e => e.status === 403);
});

test("steps cannot be skipped", () => {
  assert.throws(() => applyAction(fresh(), "forwardPanchayat", {}, ward), e => e.status === 409);
  const c = fresh(); applyAction(c, "verify", {}, ward);
  assert.throws(() => applyAction(c, "verify", {}, ward), e => e.status === 409);
});

test("rejection needs a reason and is final", () => {
  assert.throws(() => applyAction(fresh(), "rejectWard", {}, ward), e => e.status === 400);
  const c = fresh(); applyAction(c, "rejectWard", { reason: "Duplicate" }, ward);
  assert.strictEqual(c.status, "Rejected by Ward Member");
  assert.throws(() => applyAction(c, "forwardPanchayat", {}, ward), e => e.status === 409);
});

test("payload validation", () => {
  const c = { status: "Received by Panchayat Office", history: [] };
  assert.throws(() => applyAction(c, "forwardDepartment", { department: "Nonsense" }, pan), e => e.status === 400);
  const d = { status: "Accepted by Department", history: [] };
  assert.throws(() => applyAction(d, "assignStaff", { name: "X", mobile: "123" }, off), e => e.status === 400);
  const i = { status: "Assigned to Field Staff", history: [] };
  assert.throws(() => applyAction(i, "scheduleInspection", { date: "10-12-2026", time: "10:30" }, off), e => e.status === 400);
});

test("unknown action rejected and scope filters are per role", () => {
  assert.throws(() => applyAction(fresh(), "hack", {}, ward), e => e.status === 400);
  assert.deepStrictEqual(scopeFilter(ward), { villageCode: "1", wardNumber: "2" });
  assert.strictEqual(scopeFilter(off).departmentName, "Roads & Buildings");
  assert.deepStrictEqual(scopeFilter({ role: "superadmin" }), {});
  assert.ok(Object.keys(ACTIONS).length >= 11);
});
