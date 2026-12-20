
export type ModelPricing = {
  provider: string;
  model: string;
  input: number;
  output: number;
  cachedInput?: number;
  batchDiscount?: number;
  source: string;
  checked: string;
  notes?: string;
};

export const MODEL_PRICING: ModelPricing[] = [
  // OPENAI — USD per 1 million tokens
  {
    provider: "OpenAI",
    model: "GPT-6.3 Astra",
    input: 8,
    output: 40,
    cachedInput: 0.4,
    batchDiscount: 0.5,
    source: "https://developers.openai.com/api/docs/pricing",
    checked: "2026-12-20",
  },
  {
    provider: "OpenAI",
    model: "GPT-6.2 Sol",
    input: 2,
    output: 10,
    cachedInput: 0.1,
    batchDiscount: 0.5,
    source: "https://developers.openai.com/api/docs/pricing",
    checked: "2026-12-20",
  },
  {
    provider: "OpenAI",
    model: "GPT-6.1 Terra",
    input: 1,
    output: 5,
    cachedInput: 0.05,
    batchDiscount: 0.5,
    source: "https://developers.openai.com/api/docs/pricing",
    checked: "2026-12-20",
  },
  {
    provider: "OpenAI",
    model: "GPT-6 Luna",
    input: 0.1,
    output: 0.5,
    cachedInput: 0.01,
    batchDiscount: 0.5,
    source: "https://developers.openai.com/api/docs/pricing",
    checked: "2026-12-20",
  },

  // ANTHROPIC
  {
    provider: "Anthropic",
    model: "Claude Opus 5.5",
    input: 4,
    output: 20,
    cachedInput: 0.2,
    batchDiscount: 0.5,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    checked: "2026-12-20",
  },
  {
    provider: "Anthropic",
    model: "Claude Sonnet 5.5",
    input: 2,
    output: 10,
    cachedInput: 0.1,
    batchDiscount: 0.5,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    checked: "2026-12-20",
  },
  {
    provider: "Anthropic",
    model: "Claude Haiku 5.5",
    input: 0.1,
    output: 0.5,
    cachedInput: 0.01,
    batchDiscount: 0.5,
    source: "https://platform.claude.com/docs/en/about-claude/pricing",
    checked: "2026-12-20",
    notes: "Base input rate applies to prompts up to 100K tokens.",
  },

  // GOOGLE GEMINI — Google Cloud global rates
  {
    provider: "Google",
    model: "Gemini 4 Neon",
    input: 3,
    output: 15,
    cachedInput: 0.15,
    source: "https://cloud.google.com/model-garden/pricing",
    checked: "2026-12-20",
    notes: "Global endpoint rates. No batch discount assumed.",
  },
  {
    provider: "Google",
    model: "Gemini 4 Hydrogen",
    input: 1.5,
    output: 7.5,
    cachedInput: 0.075,
    source: "https://cloud.google.com/model-garden/pricing",
    checked: "2026-12-20",
    notes: "Global endpoint rates. No batch discount assumed.",
  },
  {
    provider: "Google",
    model: "Gemini 4 Carbon",
    input: 4,
    output: 20,
    cachedInput: 0.2,
    source: "https://cloud.google.com/model-garden/pricing",
    checked: "2026-12-20",
    notes: "Global endpoint rates from December 1, 2026.",
  },

  // DEEPSEEK — peak rates
  {
    provider: "DeepSeek",
    model: "DeepSeek V4 Pro",
    input: 1.32,
    output: 3.96,
    cachedInput: 0.044,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    checked: "2026-12-20",
    notes: "Peak rates. Off-peak rates are lower.",
  },
  {
    provider: "DeepSeek",
    model: "DeepSeek Flash",
    input: 0.3,
    output: 1.2,
    cachedInput: 0.006,
    source: "https://api-docs.deepseek.com/quick_start/pricing/",
    checked: "2026-12-20",
    notes: "Peak rates. Off-peak rates are lower.",
  },

  // MISTRAL
  {
    provider: "Mistral",
    model: "Mistral Large 4",
    input: 0.7,
    output: 2.1,
    cachedInput: 0.07,
    source: "https://docs.mistral.ai/inference/pricing",
    checked: "2026-12-20",
  },
  {
    provider: "Mistral",
    model: "Mistral Small 4",
    input: 0.15,
    output: 0.6,
    source: "https://docs.mistral.ai/inference/pricing",
    checked: "2026-12-20",
  },
  {
    provider: "Mistral",
    model: "Mistral 5 Nano",
    input: 0.105,
    output: 0.3,
    cachedInput: 0.0125,
    source: "https://docs.mistral.ai/inference/pricing",
    checked: "2026-12-20",
  },
  {
    provider: "Mistral",
    model: "Mistral 5 Flash",
    input: 0.21,
    output: 0.6,
    cachedInput: 0.025,
    source: "https://docs.mistral.ai/inference/pricing",
    checked: "2026-12-20",
  },

  // GROQ — HOSTED OPEN-WEIGHT MODELS
  {
    provider: "Groq",
    model: "GPT OSS 120B",
    input: 0.33,
    output: 0.71,
    cachedInput: 0.17,
    source: "https://console.groq.com/docs/model/openai/gpt-oss-120b",
    checked: "2026-12-20",
  },
  {
    provider: "Groq",
    model: "GPT OSS 20B",
    input: 0.17,
    output: 0.36,
    cachedInput: 0.09,
    source: "https://console.groq.com/docs/model/openai/gpt-oss-20b",
    checked: "2026-12-20",
  },
  {
    provider: "Groq",
    model: "Qwen 3.8 27B",
    input: 0.8,
    output: 4,
    source: "https://console.groq.com/docs/model/qwen/qwen3.8-27b",
    checked: "2026-12-20",
    notes: "Preview model; availability may change.",
  },
];
