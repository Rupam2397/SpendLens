
import type { Workload } from "./types.ts";
import { MODEL_PRICING } from "./pricing.ts";

const COMMITTED_CAPACITY_DISCOUNT = 0.20;

export type WorkloadCostResult = {
  workloadId: string;
  workloadName: string;
  provider: string;
  model: string;
  currentMonthlyCost: number;
  cachingSavings: number;
  batchSavings: number;
  committedCapacitySavings: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
};

export type CostAnalysisResult = {
  workloads: WorkloadCostResult[];
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
  totalCachingSavings: number;
  totalBatchSavings: number;
  totalCommittedCapacitySavings: number;
};

export type ModelRecommendation = {
  provider: string;
  model: string;
  currentModelCost: number;
  recommendedModelCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercentage: number;
};

const roundMoney = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

function findPricing(provider: string, model: string) {
  return MODEL_PRICING.find(
    (item) => item.provider === provider && item.model === model
  );
}

function calculateModelMonthlyCost(
  workload: Workload,
  pricing: (typeof MODEL_PRICING)[number]
) {
  const cachePercentage =
    Math.min(100, Math.max(0, Number(workload.cache) || 0)) / 100;

  const batchPercentage =
    Math.min(100, Math.max(0, Number(workload.batch) || 0)) / 100;

  const inputCost =
    (workload.requests * workload.inputTokens / 1_000_000) *
    pricing.input;

  const outputCost =
    (workload.requests * workload.outputTokens / 1_000_000) *
    pricing.output;

  const currentCost = inputCost + outputCost;

  // Step 1: Calculate caching savings.
  const cachingSavings =
    pricing.cachedInput !== undefined && pricing.input > 0
      ? inputCost *
        cachePercentage *
        (1 - pricing.cachedInput / pricing.input)
      : 0;

  // Step 2: Calculate batch savings only on tokens
  // that were not already counted as cached.
  const nonCachedInputCost =
    pricing.cachedInput !== undefined
      ? inputCost * (1 - cachePercentage)
      : inputCost;

  const batchSavings =
    (nonCachedInputCost + outputCost) *
    batchPercentage *
    (pricing.batchDiscount ?? 0);

  // Step 3: Apply caching and batch savings.
  const savingsBeforeCommittedCapacity = Math.min(
    currentCost,
    cachingSavings + batchSavings
  );

  const costAfterOtherSavings = Math.max(
    0,
    currentCost - savingsBeforeCommittedCapacity
  );

  // Step 4: Apply committed capacity discount
  // to the remaining cost only.
  const committedCapacitySavings = workload.committedCapacity
    ? costAfterOtherSavings * COMMITTED_CAPACITY_DISCOUNT
    : 0;

  const totalSavings = Math.min(
    currentCost,
    savingsBeforeCommittedCapacity + committedCapacitySavings
  );

  const optimizedCost = Math.max(0, currentCost - totalSavings);

  return {
    currentCost: roundMoney(currentCost),
    cachingSavings: roundMoney(cachingSavings),
    batchSavings: roundMoney(batchSavings),
    committedCapacitySavings: roundMoney(committedCapacitySavings),
    optimizedCost: roundMoney(optimizedCost),
  };
}

export function calculateWorkloadCost(
  workload: Workload
): WorkloadCostResult {
  const pricing = findPricing(workload.provider, workload.model);

  if (!pricing) {
    throw new Error(`Pricing not found for ${workload.model}.`);
  }

  if (
    !Number.isFinite(workload.requests) ||
    workload.requests <= 0 ||
    !Number.isFinite(workload.inputTokens) ||
    workload.inputTokens < 0 ||
    !Number.isFinite(workload.outputTokens) ||
    workload.outputTokens < 0
  ) {
    throw new Error(
      `Please check the token and request values for ${workload.name}.`
    );
  }

  const result = calculateModelMonthlyCost(workload, pricing);

  const monthlySavings = roundMoney(
    result.currentCost - result.optimizedCost
  );

  return {
    workloadId: workload.id,
    workloadName: workload.name,
    provider: workload.provider,
    model: workload.model,
    currentMonthlyCost: result.currentCost,
    cachingSavings: result.cachingSavings,
    batchSavings: result.batchSavings,
    committedCapacitySavings: result.committedCapacitySavings,
    optimizedMonthlyCost: result.optimizedCost,
    monthlySavings,
    annualSavings: roundMoney(monthlySavings * 12),
    savingsPercentage:
      result.currentCost > 0
        ? roundMoney((monthlySavings / result.currentCost) * 100)
        : 0,
  };
}

export function calculateTotalCost(
  workloads: Workload[]
): CostAnalysisResult {
  if (workloads.length === 0) {
    throw new Error("Please add at least one workload.");
  }

  const results = workloads.map(calculateWorkloadCost);

  const currentMonthlyCost = results.reduce(
    (sum, item) => sum + item.currentMonthlyCost,
    0
  );

  const optimizedMonthlyCost = results.reduce(
    (sum, item) => sum + item.optimizedMonthlyCost,
    0
  );

  const totalCachingSavings = results.reduce(
    (sum, item) => sum + item.cachingSavings,
    0
  );

  const totalBatchSavings = results.reduce(
    (sum, item) => sum + item.batchSavings,
    0
  );

  const totalCommittedCapacitySavings = results.reduce(
    (sum, item) => sum + item.committedCapacitySavings,
    0
  );

  const monthlySavings = roundMoney(
    Math.max(0, currentMonthlyCost - optimizedMonthlyCost)
  );

  return {
    workloads: results,
    currentMonthlyCost: roundMoney(currentMonthlyCost),
    optimizedMonthlyCost: roundMoney(optimizedMonthlyCost),
    monthlySavings,
    annualSavings: roundMoney(monthlySavings * 12),
    savingsPercentage:
      currentMonthlyCost > 0
        ? roundMoney((monthlySavings / currentMonthlyCost) * 100)
        : 0,
    totalCachingSavings: roundMoney(totalCachingSavings),
    totalBatchSavings: roundMoney(totalBatchSavings),
    totalCommittedCapacitySavings: roundMoney(
      totalCommittedCapacitySavings
    ),
  };
}

export function getTopModelRecommendations(
  workload: Workload,
  limit = 3
): ModelRecommendation[] {
  if (
    !Number.isFinite(workload.requests) ||
    workload.requests <= 0 ||
    !Number.isFinite(workload.inputTokens) ||
    workload.inputTokens < 0 ||
    !Number.isFinite(workload.outputTokens) ||
    workload.outputTokens < 0
  ) {
    throw new Error("Invalid workload values for model comparison.");
  }

  const currentPricing = findPricing(
    workload.provider,
    workload.model
  );

  if (!currentPricing) {
    throw new Error(`Pricing not found for ${workload.model}.`);
  }

  const currentCost = calculateModelMonthlyCost(
    workload,
    currentPricing
  ).optimizedCost;

  return MODEL_PRICING
    .filter(
      (item) =>
        item.provider !== workload.provider ||
        item.model !== workload.model
    )
    .map((item) => {
      const recommendedCost = calculateModelMonthlyCost(
        workload,
        item
      ).optimizedCost;

      const monthlySavings = roundMoney(
        currentCost - recommendedCost
      );

      return {
        provider: item.provider,
        model: item.model,
        currentModelCost: currentCost,
        recommendedModelCost: recommendedCost,
        monthlySavings,
        annualSavings: roundMoney(monthlySavings * 12),
        savingsPercentage:
          currentCost > 0
            ? roundMoney((monthlySavings / currentCost) * 100)
            : 0,
      };
    })
    .filter((item) => item.monthlySavings > 0)
    .sort(
      (a, b) =>
        a.recommendedModelCost - b.recommendedModelCost
    )
    .slice(0, Math.max(0, Math.floor(limit)));
}
