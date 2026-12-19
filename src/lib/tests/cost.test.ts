
import { describe, it, expect } from "vitest";

import type { Model, WorkloadLine } from "../engine/types";

import {
    calculateMonthlyCost,
    calculateTotalMonthlyCost,
} from "../engine/cost";

// Sample AI model for testing
const testModel: Model = {
    id: "test-model",
    provider: "openai",
    name: "Test Model",
    size: "flagship",

    inputPerM: 2,
    outputPerM: 8,

    cacheReadPerM: 0.5,
    cacheWritePerM: 2.5,

    batchDiscount: 0.5,
};

// Sample company workload
const testWorkload: WorkloadLine = {
    id: "workload-1",
    label: "Customer Support Bot",

    modelId: "test-model",

    requestsPerMonth: 100_000,
    inputTokensPerRequest: 1_000,
    outputTokensPerRequest: 500,

    task: "chat",
    quality: "good_enough",

    repeatedPrefixShare: 0.6,
    batchableShare: 0.3,
};

describe("Cost Calculation Engine", () => {

    it("should calculate the correct monthly cost", () => {
        const result = calculateMonthlyCost(testWorkload, testModel);

        // Input cost = $200
        // Output cost = $400
        // Total = $600

        expect(result).toBeCloseTo(600);
    });

    it("should return zero when there are no requests", () => {
        const workload = {
            ...testWorkload,
            requestsPerMonth: 0,
        };

        const result = calculateMonthlyCost(workload, testModel);

        expect(result).toBe(0);
    });

    it("should reject negative token values", () => {
        const workload = {
            ...testWorkload,
            inputTokensPerRequest: -100,
        };

        expect(() =>
            calculateMonthlyCost(workload, testModel)
        ).toThrow("Requests, tokens and prices must be valid non-negative numbers.");
    });

    it("should calculate the combined cost of multiple workloads", () => {
        const secondWorkload = {
            ...testWorkload,
            id: "workload-2",
            requestsPerMonth: 200_000,
        };

        const result = calculateTotalMonthlyCost(
            [testWorkload, secondWorkload],
            [testModel]
        );

        // First workload = $600
        // Second workload = $1200
        // Total = $1800

        expect(result).toBeCloseTo(1800);
    });

    it("should throw an error when a model is missing", () => {
        expect(() =>
            calculateTotalMonthlyCost(
                [testWorkload],
                []
            )
        ).toThrow("Model not found: test-model");
    });

});
