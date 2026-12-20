import test from "node:test";
import assert from "node:assert/strict";
import { calculateWorkloadCost, calculateTotalCost, getTopModelRecommendations } from "./costEngine.ts";
import type { Workload } from "./types.ts";

const base: Workload = {
  id: "test-1", name: "Support chat", provider: "Anthropic", model: "Claude Opus 5.5",
  requests: 40_000, inputTokens: 2_000, outputTokens: 500, task: "Chat",
  quality: "Balanced", cache: 0, batch: 0, committedCapacity: false,
};

test("calculates current monthly input and output token spend", () => {
  const result = calculateWorkloadCost(base);
  assert.equal(result.currentMonthlyCost, 720);
  assert.equal(result.optimizedMonthlyCost, 720);
});

test("caching savings are zero when no prefix is repeated", () => {
  const result = calculateWorkloadCost({ ...base, cache: 0 });
  assert.equal(result.cachingSavings, 0);
});

test("caching reduces repeated input cost only", () => {
  const result = calculateWorkloadCost({ ...base, cache: 50 });
  assert.equal(result.cachingSavings, 152);
});

test("batch discount is zero when no requests are batch eligible", () => {
  const result = calculateWorkloadCost({ ...base, batch: 0 });
  assert.equal(result.batchSavings, 0);
});

test("committed capacity applies 20 percent to remaining spend", () => {
  const result = calculateWorkloadCost({ ...base, committedCapacity: true });
  assert.equal(result.committedCapacitySavings, 144);
  assert.equal(result.optimizedMonthlyCost, 576);
});

test("optimization levers do not produce savings greater than original spend", () => {
  const result = calculateWorkloadCost({ ...base, cache: 100, batch: 100, committedCapacity: true });
  assert.ok(result.optimizedMonthlyCost >= 0);
  assert.ok(result.cachingSavings + result.batchSavings + result.committedCapacitySavings <= result.currentMonthlyCost + 0.01);
  assert.ok(Math.abs(result.currentMonthlyCost - result.optimizedMonthlyCost - result.monthlySavings) <= 0.01);
});

test("aggregates multiple workloads", () => {
  const result = calculateTotalCost([base, { ...base, id: "test-2", name: "Nightly summary" }]);
  assert.equal(result.currentMonthlyCost, 1440);
  assert.equal(result.workloads.length, 2);
});

test("returns at most three cheaper price alternatives", () => {
  const result = getTopModelRecommendations(base, 3);
  assert.ok(result.length <= 3);
  assert.ok(result.every((item) => item.monthlySavings > 0));
});

test("rejects invalid request counts", () => {
  assert.throws(() => calculateWorkloadCost({ ...base, requests: 0 }), /check the token and request values/i);
});
