
import { describe, it, expect } from "vitest";
import { estimateBatchSavings } from "../engine/batch";
import type { Model, WorkloadLine } from "../engine/types";

const testModel: Model = {
    id: "test-model",
    provider: "openai",
    name: "Test Model",
    size: "mid",
    inputPerM: 2,
    outputPerM: 8,
    cacheReadPerM: null,
    cacheWritePerM: null,
    batchDiscount: 0.5,
};

const testWorkload: WorkloadLine = {
    id: "workload-1",
    label: "Review Classification",
    modelId: "test-model",
    requestsPerMonth: 100_000,
    inputTokensPerRequest: 1_000,
    outputTokensPerRequest: 500,
    task: "classification",
    quality: "good_enough",
    repeatedPrefixShare: 0,
    batchableShare: 0.5,
};

describe("Batch Optimization Engine", () => {
    it("should calculate savings for batchable requests", () => {
        const result = estimateBatchSavings(testWorkload, testModel);

        expect(result.savings).toBe(150);
        expect(result.optimizedCost).toBe(450);
    });

    it("should return zero savings when batch processing is unsupported", () => {
        const modelWithoutBatch: Model = {
            ...testModel,
            batchDiscount: null,
        };

        const result = estimateBatchSavings(
            testWorkload,
            modelWithoutBatch,
        );

        expect(result.savings).toBe(0);
        expect(result.optimizedCost).toBe(result.currentCost);
    });

    it("should return zero savings when no requests are batchable", () => {
        const workloadWithoutBatch: WorkloadLine = {
            ...testWorkload,
            batchableShare: 0,
        };

        const result = estimateBatchSavings(
            workloadWithoutBatch,
            testModel,
        );

        expect(result.savings).toBe(0);
    });

    it("should reject batchable share above 100%", () => {
        expect(() =>
            estimateBatchSavings(
                { ...testWorkload, batchableShare: 1.5 },
                testModel,
            ),
        ).toThrow("Batchable share must be between 0 and 1.");
    });

    it("should reject negative batchable share", () => {
        expect(() =>
            estimateBatchSavings(
                { ...testWorkload, batchableShare: -0.2 },
                testModel,
            ),
        ).toThrow("Batchable share must be between 0 and 1.");
    });

    it("should reject invalid batch discounts", () => {
        const invalidModel: Model = {
            ...testModel,
            batchDiscount: 1.5,
        };

        expect(() =>
            estimateBatchSavings(testWorkload, invalidModel),
        ).toThrow("Batch discount must be between 0 and 1.");
    });

    it("should calculate the number of batchable requests", () => {
        const result = estimateBatchSavings(testWorkload, testModel);

        expect(result.batchableRequests).toBe(50_000);
    });
});
