
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Workload } from "@/lib/types";
import {
  calculateTotalCost,
  getTopModelRecommendations,
  type CostAnalysisResult,
  type ModelRecommendation,
} from "@/lib/costEngine";

const providers: Record<string, string[]> = {
  OpenAI: [
    "GPT-6.3 Astra",
    "GPT-6.2 Sol",
    "GPT-6.1 Terra",
    "GPT-6 Luna",
  ],
  Anthropic: [
    "Claude Opus 5.5",
    "Claude Sonnet 5.5",
    "Claude Haiku 5.5",
  ],
  Google: [
    "Gemini 4 Neon",
    "Gemini 4 Hydrogen",
    "Gemini 4 Carbon",
  ],
  DeepSeek: [
    "DeepSeek V4 Pro",
    "DeepSeek Flash",
  ],
  Mistral: [
    "Mistral Large 4",
    "Mistral Small 4",
    "Mistral 5 Nano",
    "Mistral 5 Flash",
  ],
  Groq: [
    "GPT OSS 120B",
    "GPT OSS 20B",
    "Qwen 3.8 27B",
  ],
};

let nextWorkloadId = 1;

function createWorkload(number: number): Workload {
  return {
    id: `workload-${nextWorkloadId++}`,
    name: `Workload ${number}`,
    provider: "OpenAI",
    model: "GPT-6.3 Astra",
    requests: 40000,
    inputTokens: 2000,
    outputTokens: 500,
    task: "Chat",
    quality: "Balanced",
    cache: 30,
    batch: 20,
    committedCapacity: false,
  };
}

const initialWorkload: Workload = {
  id: "workload-initial",
  name: "Workload 1",
  provider: "OpenAI",
  model: "GPT-6.3 Astra",
  requests: 40000,
  inputTokens: 2000,
  outputTokens: 500,
  task: "Chat",
  quality: "Balanced",
  cache: 30,
  batch: 20,
  committedCapacity: false,
};

export default function WorkloadForm() {
  const [workloads, setWorkloads] = useState<Workload[]>([
    initialWorkload,
  ]);

  const [message, setMessage] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);

  const [analysis, setAnalysis] =
    useState<CostAnalysisResult | null>(null);

  const [recommendations, setRecommendations] = useState<
    Record<string, ModelRecommendation[]>
  >({});

  // Load saved workloads from browser storage.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("spendlens-workloads");

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed) && parsed.length > 0) {
          const validWorkloads = parsed
            .filter(
              (item): item is Workload =>
                item !== null &&
                typeof item === "object" &&
                typeof item.id === "string" &&
                typeof item.name === "string" &&
                typeof item.provider === "string"
            )
            .map((item) => {
              const availableModels = providers[item.provider];

              if (
                !availableModels ||
                !availableModels.includes(item.model)
              ) {
                const fallbackProvider = availableModels
                  ? item.provider
                  : "OpenAI";

                return {
                  ...item,
                  provider: fallbackProvider,
                  model: providers[fallbackProvider][0],
                  committedCapacity:
                    item.committedCapacity ?? false,
                };
              }

              return {
                ...item,
                committedCapacity:
                  item.committedCapacity ?? false,
              };
            });

          if (validWorkloads.length > 0) {
  // This effect restores previously saved form data from localStorage.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  setWorkloads(validWorkloads);
}
        }
      }
    } catch {
      localStorage.removeItem("spendlens-workloads");
    }

    setHasLoaded(true);
  }, []);

  // Save workloads after initial loading.
  useEffect(() => {
    if (!hasLoaded) return;

    localStorage.setItem(
      "spendlens-workloads",
      JSON.stringify(workloads)
    );
  }, [workloads, hasLoaded]);

  // Update individual workload fields.
  const updateWorkload = (
    id: string,
    field: keyof Workload,
    value: string | number | boolean
  ) => {
    setWorkloads((current) =>
      current.map((workload) =>
        workload.id === id
          ? { ...workload, [field]: value }
          : workload
      )
    );

    setMessage("");
    setAnalysis(null);
    setRecommendations({});
  };

  // Add another workload.
  const addWorkload = () => {
    setWorkloads((current) => [
      ...current,
      createWorkload(current.length + 1),
    ]);

    setMessage("");
    setAnalysis(null);
    setRecommendations({});
  };

  // Remove workload.
  const removeWorkload = (id: string) => {
    if (workloads.length === 1) {
      setMessage("At least one workload is required.");
      return;
    }

    setWorkloads((current) =>
      current.filter((workload) => workload.id !== id)
    );

    setMessage("");
    setAnalysis(null);
    setRecommendations({});
  };

  // Change provider and automatically select its first model.
  const handleProviderChange = (
    id: string,
    provider: string
  ) => {
    const firstModel = providers[provider]?.[0];

    if (!firstModel) return;

    setWorkloads((current) =>
      current.map((workload) =>
        workload.id === id
          ? {
              ...workload,
              provider,
              model: firstModel,
            }
          : workload
      )
    );

    setMessage("");
    setAnalysis(null);
    setRecommendations({});
  };

  // Calculate workload costs and model recommendations.
  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const invalid = workloads.some(
      (workload) =>
        !workload.name.trim() ||
        !providers[workload.provider]?.includes(workload.model) ||
        !Number.isFinite(workload.requests) ||
        !Number.isFinite(workload.inputTokens) ||
        !Number.isFinite(workload.outputTokens) ||
        workload.requests <= 0 ||
        workload.inputTokens < 0 ||
        workload.outputTokens < 0
    );

    if (invalid) {
      setAnalysis(null);
      setRecommendations({});
      setMessage(
        "Please check your workload names, provider, model, requests, and token counts."
      );
      return;
    }

    try {
      const result = calculateTotalCost(workloads);

      const recommendationResults: Record<
        string,
        ModelRecommendation[]
      > = {};

      workloads.forEach((workload) => {
        recommendationResults[workload.id] =
          getTopModelRecommendations(workload, 3);
      });

      setAnalysis(result);
      setRecommendations(recommendationResults);

      setMessage("Your AI workload cost analysis is ready!");

      setTimeout(() => {
        document
          .getElementById("analysis-results")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }, 100);
    } catch (error) {
      setAnalysis(null);
      setRecommendations({});

      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to calculate your workload costs."
      );
    }
  };

  const inputClass =
    "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "text-sm font-medium text-slate-700";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* Workload forms */}
      {workloads.map((workload) => (
        <section
          key={workload.id}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {workload.name}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Configure your AI workload details.
              </p>
            </div>

            <button
              type="button"
              onClick={() => removeWorkload(workload.id)}
              className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              Remove
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            {/* Workload name */}
            <div>
              <label className={labelClass}>
                Workload name
              </label>

              <input
                className={inputClass}
                value={workload.name}
                onChange={(e) =>
                  updateWorkload(
                    workload.id,
                    "name",
                    e.target.value
                  )
                }
                placeholder="e.g. Customer support chatbot"
                required
              />
            </div>

            {/* Provider */}
            <div>
              <label className={labelClass}>
                AI provider
              </label>

              <select
                className={inputClass}
                value={workload.provider}
                onChange={(e) =>
                  handleProviderChange(
                    workload.id,
                    e.target.value
                  )
                }
              >
                {Object.keys(providers).map((provider) => (
                  <option key={provider} value={provider}>
                    {provider}
                  </option>
                ))}
              </select>
            </div>

            {/* Model */}
            <div>
              <label className={labelClass}>
                Current model
              </label>

              <select
                className={inputClass}
                value={workload.model}
                onChange={(e) =>
                  updateWorkload(
                    workload.id,
                    "model",
                    e.target.value
                  )
                }
              >
                {providers[workload.provider]?.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </select>
            </div>

            {/* Task */}
            <div>
              <label className={labelClass}>
                Task type
              </label>

              <select
                className={inputClass}
                value={workload.task}
                onChange={(e) =>
                  updateWorkload(
                    workload.id,
                    "task",
                    e.target.value
                  )
                }
              >
                <option>Chat</option>
                <option>Text classification</option>
                <option>Summarization</option>
                <option>Code generation</option>
                <option>Data extraction</option>
                <option>Question answering</option>
              </select>
            </div>

            {/* Monthly requests */}
            <div>
              <label className={labelClass}>
                Monthly requests
              </label>

              <input
                className={inputClass}
                type="number"
                min="1"
                step="1"
                value={workload.requests}
                onChange={(e) =>
                  updateWorkload(
                    workload.id,
                    "requests",
                    Number(e.target.value)
                  )
                }
                required
              />
            </div>

            {/* Input tokens */}
            <div>
              <label className={labelClass}>
                Average input tokens per request
              </label>

              <input
                className={inputClass}
                type="number"
                min="0"
                step="1"
                value={workload.inputTokens}
                onChange={(e) =>
                  updateWorkload(
                    workload.id,
                    "inputTokens",
                    Number(e.target.value)
                  )
                }
                required
              />
            </div>

            {/* Output tokens */}
            <div>
              <label className={labelClass}>
                Average output tokens per request
              </label>

              <input
                className={inputClass}
                type="number"
                min="0"
                step="1"
                value={workload.outputTokens}
                onChange={(e) =>
                  updateWorkload(
                    workload.id,
                    "outputTokens",
                    Number(e.target.value)
                  )
                }
                required
              />
            </div>

            {/* Quality */}
            <div>
              <label className={labelClass}>
                Quality requirement
              </label>

              <select
                className={inputClass}
                value={workload.quality}
                onChange={(e) =>
                  updateWorkload(
                    workload.id,
                    "quality",
                    e.target.value
                  )
                }
              >
                <option>Maximum quality</option>
                <option>Balanced</option>
                <option>Cost efficient</option>
              </select>
            </div>
          </div>

          {/* Caching and batch percentages */}
          <div className="mt-6 grid gap-6 sm:grid-cols-2">

            {/* Caching */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className={labelClass}>
                  Repeated input prefix
                </label>

                <span className="text-sm font-semibold text-blue-600">
                  {workload.cache}%
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={workload.cache}
                onChange={(e) =>
                  updateWorkload(
                    workload.id,
                    "cache",
                    Number(e.target.value)
                  )
                }
                className="mt-4 w-full accent-blue-600"
              />

              <p className="mt-1 text-xs text-slate-500">
                Estimated share of input tokens that repeat across requests.
              </p>
            </div>

            {/* Batch */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className={labelClass}>
                  Batch-eligible requests
                </label>

                <span className="text-sm font-semibold text-blue-600">
                  {workload.batch}%
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={workload.batch}
                onChange={(e) =>
                  updateWorkload(
                    workload.id,
                    "batch",
                    Number(e.target.value)
                  )
                }
                className="mt-4 w-full accent-blue-600"
              />

              <p className="mt-1 text-xs text-slate-500">
                Estimated share of requests that can be processed in batches.
              </p>
            </div>
          </div>

          {/* Committed capacity */}
          <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={workload.committedCapacity ?? false}
                onChange={(e) =>
                  updateWorkload(
                    workload.id,
                    "committedCapacity",
                    e.target.checked
                  )
                }
                className="mt-1 h-4 w-4 accent-blue-600"
              />

              <span>
                <span className="block text-sm font-semibold text-slate-900">
                  Enable committed capacity discount
                </span>

                <span className="mt-1 block text-xs text-slate-600">
                  Apply a flat 20% discount to the remaining cost after
                  caching and batch processing.
                </span>
              </span>
            </label>
          </div>
        </section>
      ))}

      {/* Add workload */}
      <button
        type="button"
        onClick={addWorkload}
        className="w-full rounded-xl border-2 border-dashed border-blue-300 px-4 py-4 font-semibold text-blue-700 transition hover:border-blue-500 hover:bg-blue-50"
      >
        + Add another workload
      </button>

      {/* Analyze button */}
      <button
        type="submit"
        className="w-full rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white shadow-sm transition hover:bg-blue-700"
      >
        Analyze AI spending →
      </button>

      {/* Status message */}
      {message && (
        <p
          role="status"
          className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800"
        >
          {message}
        </p>
      )}

      {/* Cost analysis results */}
      {analysis && (
        <section
          id="analysis-results"
          className="scroll-mt-8 space-y-6 rounded-2xl border border-blue-200 bg-white p-5 shadow-sm sm:p-7"
        >
          <div>
            <p className="text-sm font-semibold text-blue-600">
              SPENDLENS ANALYSIS
            </p>

            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              Your AI cost optimization results
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Estimated monthly costs based on your workload inputs.
            </p>
          </div>

          {/* Summary cards */}
          <div className="grid gap-4 sm:grid-cols-2">

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">
                Current monthly cost
              </p>

              <p className="mt-2 text-2xl font-bold text-slate-900">
                ${analysis.currentMonthlyCost.toFixed(2)}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-sm text-blue-700">
                Optimized monthly cost
              </p>

              <p className="mt-2 text-2xl font-bold text-blue-700">
                ${analysis.optimizedMonthlyCost.toFixed(2)}
              </p>
            </div>

            <div className="rounded-xl bg-green-50 p-4">
              <p className="text-sm text-green-700">
                Monthly savings
              </p>

              <p className="mt-2 text-2xl font-bold text-green-700">
                ${analysis.monthlySavings.toFixed(2)}
              </p>
            </div>

            <div className="rounded-xl bg-purple-50 p-4">
              <p className="text-sm text-purple-700">
                Annual savings
              </p>

              <p className="mt-2 text-2xl font-bold text-purple-700">
                ${analysis.annualSavings.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Savings percentage */}
          <div className="rounded-xl bg-slate-900 p-5 text-white">
            <p className="text-sm text-slate-300">
              Estimated cost reduction
            </p>

            <p className="mt-2 text-3xl font-bold">
              {analysis.savingsPercentage.toFixed(2)}%
            </p>
          </div>

          {/* Total savings by optimization */}
          <div>
            <h3 className="mb-4 text-lg font-bold text-slate-900">
              Optimization savings breakdown
            </h3>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-green-50 p-4">
                <p className="text-sm text-green-700">
                  Prompt caching
                </p>
                <p className="mt-2 text-xl font-bold text-green-700">
                  ${analysis.totalCachingSavings.toFixed(2)}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-4">
                <p className="text-sm text-blue-700">
                  Batch processing
                </p>
                <p className="mt-2 text-xl font-bold text-blue-700">
                  ${analysis.totalBatchSavings.toFixed(2)}
                </p>
              </div>

              <div className="rounded-xl bg-purple-50 p-4">
                <p className="text-sm text-purple-700">
                  Committed capacity
                </p>
                <p className="mt-2 text-xl font-bold text-purple-700">
                  ${analysis.totalCommittedCapacitySavings.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Workload breakdown */}
          <div>
            <h3 className="mb-4 text-lg font-bold text-slate-900">
              Workload cost breakdown
            </h3>

            <div className="space-y-4">
              {analysis.workloads.map((item) => (
                <div
                  key={item.workloadId}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <h4 className="font-semibold text-slate-900">
                    {item.workloadName}
                  </h4>

                  <p className="mt-1 text-sm text-slate-500">
                    {item.provider} · {item.model}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">

                    <div>
                      <p className="text-slate-500">
                        Current cost
                      </p>
                      <p className="mt-1 font-semibold">
                        ${item.currentMonthlyCost.toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">
                        Optimized cost
                      </p>
                      <p className="mt-1 font-semibold text-blue-700">
                        ${item.optimizedMonthlyCost.toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">
                        Caching savings
                      </p>
                      <p className="mt-1 font-semibold text-green-700">
                        ${item.cachingSavings.toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">
                        Batch savings
                      </p>
                      <p className="mt-1 font-semibold text-green-700">
                        ${item.batchSavings.toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-slate-500">
                        Committed capacity savings
                      </p>
                      <p className="mt-1 font-semibold text-green-700">
                        ${item.committedCapacitySavings.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Model recommendations */}
          {analysis.workloads.map((workload) => {
            const items = recommendations[workload.workloadId] ?? [];

            return (
              <div key={workload.workloadId}>
                <h3 className="mb-2 text-lg font-bold text-slate-900">
                  Top 3 cheaper model alternatives
                </h3>

                <p className="mb-4 text-sm text-slate-500">
                  Compared using the same workload, caching, batch and
                  committed capacity assumptions.
                </p>

                {items.length === 0 ? (
                  <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                    No cheaper alternatives were found for this workload.
                  </p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-3">
                    {items.map((item, index) => (
                      <div
                        key={`${item.provider}-${item.model}`}
                        className="rounded-xl border border-slate-200 p-4"
                      >
                        <p className="text-xs font-semibold text-blue-600">
                          Recommendation {index + 1}
                        </p>

                        <h4 className="mt-2 font-bold text-slate-900">
                          {item.model}
                        </h4>

                        <p className="mt-1 text-sm text-slate-500">
                          {item.provider}
                        </p>

                        <p className="mt-4 text-sm font-semibold text-green-700">
                          Save {item.savingsPercentage.toFixed(1)}%
                        </p>

                        <div className="mt-4 space-y-2 text-sm">
                          <div>
                            <p className="text-slate-500">
                              Estimated monthly cost
                            </p>
                            <p className="font-bold text-slate-900">
                              ${item.recommendedModelCost.toFixed(2)}
                            </p>
                          </div>

                          <div>
                            <p className="text-slate-500">
                              Monthly savings
                            </p>
                            <p className="font-semibold text-green-700">
                              ${item.monthlySavings.toFixed(2)}
                            </p>
                          </div>

                          <div>
                            <p className="text-slate-500">
                              Current model cost
                            </p>
                            <p className="font-semibold">
                              ${item.currentModelCost.toFixed(2)}
                            </p>
                          </div>

                          <div>
                            <p className="text-slate-500">
                              Annual savings
                            </p>
                            <p className="font-semibold">
                              ${item.annualSavings.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <p className="text-xs text-slate-500">
            These are estimates based on the pricing data in SpendLens.
            Actual provider invoices may vary. Caching, batch processing
            and committed capacity are applied sequentially to avoid
            double-counting. Committed capacity discounts are modeled
            assumptions and depend on provider contract eligibility.
            Recommendations are ranked by estimated price, not verified
            model quality. Test accuracy, latency, context limits and
            task performance before switching.
          </p>
        </section>
      )}

      <p className="text-center text-xs text-slate-500">
        Your workload inputs are currently saved in this browser.
      </p>
    </form>
  );
}
