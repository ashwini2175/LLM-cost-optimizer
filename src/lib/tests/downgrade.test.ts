
import { describe, it, expect } from "vitest";

import { recommendDowngrade } from "../engine/downgrade";
import type {
    Model,
    WorkloadLine,
    TaskType,
    QualityTier,
} from "../engine/types";

// Quality information for our custom test models.
const testQualityMap: Record<
    string,
    Partial<Record<TaskType, QualityTier>>
> = {
    "openai-flagship": { chat: 1 },
    "openai-mid": { chat: 2 },
    "openai-small": { chat: 3 },
    "anthropic-small": { chat: 3 },
};

// Small test catalog with predictable prices.
const testModels: Model[] = [
    {
        id: "openai-flagship",
        provider: "openai",
        name: "OpenAI Flagship",
        size: "flagship",
        inputPerM: 2,
        outputPerM: 8,
        cacheReadPerM: null,
        cacheWritePerM: null,
        batchDiscount: null,
    },
    {
        id: "openai-mid",
        provider: "openai",
        name: "OpenAI Mid",
        size: "mid",
        inputPerM: 1,
        outputPerM: 4,
        cacheReadPerM: null,
        cacheWritePerM: null,
        batchDiscount: null,
    },
    {
        id: "openai-small",
        provider: "openai",
        name: "OpenAI Small",
        size: "small",
        inputPerM: 0.5,
        outputPerM: 2,
        cacheReadPerM: null,
        cacheWritePerM: null,
        batchDiscount: null,
    },
    {
        id: "anthropic-small",
        provider: "anthropic",
        name: "Anthropic Small",
        size: "small",
        inputPerM: 0.1,
        outputPerM: 0.5,
        cacheReadPerM: null,
        cacheWritePerM: null,
        batchDiscount: null,
    },
];

// Base workload.
const testWorkload: WorkloadLine = {
    id: "workload-1",
    label: "Customer Support",
    modelId: "openai-flagship",
    requestsPerMonth: 100_000,
    inputTokensPerRequest: 1_000,
    outputTokensPerRequest: 500,
    task: "chat",
    quality: "good_enough",
    repeatedPrefixShare: 0,
    batchableShare: 0,
};

describe("Model Downgrade Engine", () => {
    it("should recommend a mid model for good_enough quality", () => {
        const result = recommendDowngrade(
            testWorkload,
            testModels,
            testQualityMap,
        );

        expect(result.recommendedModelId).toBe("openai-mid");
    });

    it("should keep the flagship model for frontier quality", () => {
        const result = recommendDowngrade(
            { ...testWorkload, quality: "frontier" },
            testModels,
            testQualityMap,
        );

        expect(result.recommendedModelId).toBe("openai-flagship");
        expect(result.savings).toBe(0);
    });

    it("should recommend the cheapest model for cheapest quality", () => {
        const result = recommendDowngrade(
            { ...testWorkload, quality: "cheapest" },
            testModels,
            testQualityMap,
        );

        expect(result.recommendedModelId).toBe("openai-small");
    });

    it("should never recommend a model from another provider", () => {
        const result = recommendDowngrade(
            { ...testWorkload, quality: "cheapest" },
            testModels,
            testQualityMap,
        );

        expect(result.recommendedModelId).not.toBe("anthropic-small");
    });

    it("should calculate monthly savings correctly", () => {
        const result = recommendDowngrade(
            testWorkload,
            testModels,
            testQualityMap,
        );

        expect(result.currentCost).toBe(600);
        expect(result.recommendedCost).toBe(300);
        expect(result.savings).toBe(300);
    });

    it("should throw an error if the current model does not exist", () => {
        expect(() =>
            recommendDowngrade(
                { ...testWorkload, modelId: "missing-model" },
                testModels,
                testQualityMap,
            ),
        ).toThrow("Current model not found: missing-model");
    });
});
