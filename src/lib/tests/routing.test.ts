
import { describe, it, expect } from "vitest";
import { recommendRouting } from "../engine/routing";
import type { Model, WorkloadLine } from "../engine/types";

// Three artificial models used only for testing.
const testModels: Model[] = [
    {
        id: "flagship-model",
        provider: "openai",
        name: "Flagship Model",
        size: "flagship",
        inputPerM: 2,
        outputPerM: 8,
        cacheReadPerM: 0.1,
        cacheWritePerM: 2.5,
        batchDiscount: 0.5,
    },
    {
        id: "mid-model",
        provider: "anthropic",
        name: "Mid Model",
        size: "mid",
        inputPerM: 1,
        outputPerM: 4,
        cacheReadPerM: 0.05,
        cacheWritePerM: 1.25,
        batchDiscount: 0.5,
    },
    {
        id: "small-model",
        provider: "google",
        name: "Small Model",
        size: "small",
        inputPerM: 0.2,
        outputPerM: 0.8,
        cacheReadPerM: 0.01,
        cacheWritePerM: 0.25,
        batchDiscount: 0.5,
    },
];

// The workload currently uses the flagship model.
const testLine: WorkloadLine = {
    id: "line-1",
    label: "Customer support",
    modelId: "flagship-model",
    requestsPerMonth: 1000,
    inputTokensPerRequest: 1000,
    outputTokensPerRequest: 500,
    task: "classification",
    quality: "cheapest",
    repeatedPrefixShare: 0.3,
    batchableShare: 0.2,
};

describe("Intelligent Model Routing", () => {
    it("should recommend a cheaper model for simple classification", () => {
        const result = recommendRouting(testLine, testModels);

        expect(result.recommendedModelId).toBe("small-model");
    });

    it("should calculate routing savings correctly", () => {
        const result = recommendRouting(testLine, testModels);

        expect(result.currentCost).toBeCloseTo(6);
        expect(result.routedCost).toBeCloseTo(0.6);
        expect(result.savings).toBeCloseTo(5.4);
    });

    it("should keep the flagship model for frontier quality", () => {
        const frontierLine: WorkloadLine = {
            ...testLine,
            quality: "frontier",
        };

        const result = recommendRouting(frontierLine, testModels);

        expect(result.recommendedModelId).toBe("flagship-model");
        expect(result.savings).toBe(0);
    });

    it("should select a mid model when good enough is required", () => {
        const line: WorkloadLine = {
            ...testLine,
            quality: "good_enough",
        };

        const result = recommendRouting(line, testModels);

        expect(result.recommendedModelId).toBe("mid-model");
    });

    it("should never recommend a more expensive model", () => {
        const line: WorkloadLine = {
            ...testLine,
            modelId: "small-model",
        };

        const result = recommendRouting(line, testModels);

        expect(result.recommendedModelId).toBe("small-model");
        expect(result.savings).toBe(0);
    });

    it("should throw an error when the current model is missing", () => {
        const line: WorkloadLine = {
            ...testLine,
            modelId: "unknown-model",
        };

        expect(() =>
            recommendRouting(line, testModels),
        ).toThrow("Model not found: unknown-model");
    });
});
