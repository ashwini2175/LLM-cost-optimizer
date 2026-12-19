// ---------- Basic choices (the dropdowns in the form) ----------

export type Provider =
    | "openai"
    | "anthropic"
    | "google"
    | "mistral"
    | "deepseek"
    | "groq"; // Llama (open-weight) served by Groq

export type TaskType =
    | "chat"
    | "classification"
    | "summarisation"
    | "code"
    | "rag"
    | "agentic";

// What the user tells us about quality
export type QualityRequirement =
    | "frontier"      // "must stay frontier"
    | "good_enough"   // "good enough is fine"
    | "cheapest";     // "cheapest that works"

// Quality tier of a model for a task. 1 = best, 3 = basic.
// Rule: "frontier" needs tier 1, "good_enough" needs tier 1-2,
// "cheapest" accepts tier 1-3.
export type QualityTier = 1 | 2 | 3;

// Size class inside one provider (the brief asks for all three)
export type ModelSize = "flagship" | "mid" | "small";

// ---------- Model data (comes from official pricing pages) ----------

export interface Model {
    id: string;          // e.g. "openai-flagship" (our own id)
    provider: Provider;
    name: string;        // name shown to users
    size: ModelSize;

    // All prices are US dollars per 1 MILLION tokens
    inputPerM: number;
    outputPerM: number;

    // Prompt caching. null means the provider has no caching for this model.
    cacheReadPerM: number | null;
    cacheWritePerM: number | null;

    // Batch pricing. 0.5 means 50% off. null means no batch option.
    batchDiscount: number | null;
}

// ---------- What the user enters (one row of the form) ----------

export interface WorkloadLine {
    id: string;
    label: string;                   // e.g. "Support bot"
    modelId: string;                 // the model they use today
    requestsPerMonth: number;
    inputTokensPerRequest: number;
    outputTokensPerRequest: number;
    task: TaskType;
    quality: QualityRequirement;
    repeatedPrefixShare: number;     // 0 to 1, e.g. 0.6 = 60% is the same system prompt
    batchableShare: number;          // 0 to 1, share of requests that can wait 24h
}

// ---------- What the engine returns ----------

// Cost after each lever. Each step starts from the previous step's cost.
export interface LineResult {
    lineId: string;

    // Original monthly cost before optimization.
    currentCost: number;

    // Model selected after comparing downgrade and routing.
    recommendedModelId: string;

    // Cost after selecting the best model.
    afterModelSelection: number;

    // Cost after applying caching.
    afterCaching: number;

    // Cost after applying batch discounts.
    afterBatch: number;

    // Final cost after committed-capacity discount.
    afterCommitted: number;

    // Savings contributed by each optimization.
    savings: {
        modelSelection: number;
        caching: number;
        batch: number;
        committed: number;
    };

    reason: string;
}

export interface Report {
    lines: LineResult[];
    currentMonthly: number;
    optimisedMonthly: number;
    monthlySavings: number;
    annualSavings: number;
}