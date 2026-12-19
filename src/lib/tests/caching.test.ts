
import { describe, it, expect } from "vitest";
import { estimateCachingSavings } from "../engine/caching";
import type { Model, WorkloadLine } from "../engine/types";

const testModel: Model = {
    id: "test-model",
    provider: "openai",
    name: "Test Model",
    size: "mid",
    inputPerM: 2,
    outputPerM: 8,
    cacheReadPerM: 0.1,
    cacheWritePerM: 2.5,
    batchDiscount: null,
};

const testWorkload: WorkloadLine = {
    id: "workload-1",
    label: "Customer Support",
    modelId: "test-model",
    requestsPerMonth: 100_000,
    inputTokensPerRequest: 1_000,
    outputTokensPerRequest: 500,
    task: "chat",
    quality: "good_enough",
    repeatedPrefixShare: 0.6,
    batchableShare: 0,
};

describe("Prompt Caching Engine", () => {
    it("should calculate savings when repeated prompts are cached", () => {
        const result = estimateCachingSavings(testWorkload, testModel);

        expect(result.savings).toBeGreaterThan(0);
        expect(result.optimizedCost).toBeLessThan(result.currentCost);
    });

    it("should return zero savings when caching is unsupported", () => {
        const modelWithoutCache: Model = {
            ...testModel,
            cacheReadPerM: null,
        };

        const result = estimateCachingSavings(
            testWorkload,
            modelWithoutCache,
        );

        expect(result.savings).toBe(0);
        expect(result.optimizedCost).toBe(result.currentCost);
    });

    it("should return zero savings when there is no repeated prefix", () => {
        const workloadWithoutRepeatedPrefix: WorkloadLine = {
            ...testWorkload,
            repeatedPrefixShare: 0,
        };

        const result = estimateCachingSavings(
            workloadWithoutRepeatedPrefix,
            testModel,
        );

        expect(result.savings).toBe(0);
    });

    it("should return zero savings for a single request", () => {
        const singleRequestWorkload: WorkloadLine = {
            ...testWorkload,
            requestsPerMonth: 1,
        };

        const result = estimateCachingSavings(
            singleRequestWorkload,
            testModel,
        );

        expect(result.savings).toBe(0);
    });

    it("should reject a repeated prefix share above 100%", () => {
        expect(() =>
            estimateCachingSavings(
                { ...testWorkload, repeatedPrefixShare: 1.5 },
                testModel,
            ),
        ).toThrow("Repeated prefix share must be between 0 and 1.");
    });

    it("should reject a negative repeated prefix share", () => {
        expect(() =>
            estimateCachingSavings(
                { ...testWorkload, repeatedPrefixShare: -0.2 },
                testModel,
            ),
        ).toThrow("Repeated prefix share must be between 0 and 1.");
    });

    it("should calculate the number of repeated tokens per month", () => {
        const result = estimateCachingSavings(testWorkload, testModel);

        // 100,000 requests × 1,000 tokens × 60% = 60 million.
        expect(result.cachedTokensPerMonth).toBe(60_000_000);
    });
});
