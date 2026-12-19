
import { describe, it, expect } from "vitest";

import { calculateReport } from "../engine/calculate";
import { models } from "../data/models";
import type { WorkloadLine } from "../engine/types";

const testModel = models[0];

const sampleWorkload: WorkloadLine = {
    id: "test-1",
    label: "Customer support chatbot",
    modelId: testModel.id,
    requestsPerMonth: 10000,
    inputTokensPerRequest: 1000,
    outputTokensPerRequest: 500,
    task: "chat",
    quality: "cheapest",
    repeatedPrefixShare: 0.2,
    batchableShare: 0.5,
};

describe("Complete Cost Optimization Pipeline", () => {
    it("calculates a report for one workload", () => {
        const report = calculateReport([sampleWorkload], models);

        expect(report.lines).toHaveLength(1);
        expect(report.currentMonthly).toBeGreaterThanOrEqual(0);
        expect(report.optimisedMonthly).toBeGreaterThanOrEqual(0);
    });

    it("calculates a report for multiple workloads", () => {
        const secondWorkload: WorkloadLine = {
            ...sampleWorkload,
            id: "test-2",
            label: "Text classification",
            task: "classification",
        };

        const report = calculateReport(
            [sampleWorkload, secondWorkload],
            models,
        );

        expect(report.lines).toHaveLength(2);
        expect(report.currentMonthly).toBeGreaterThan(0);
    });

    it("does not double-count optimization savings", () => {
        const report = calculateReport([sampleWorkload], models);
        const result = report.lines[0];

        const totalStepSavings =
            result.savings.modelSelection +
            result.savings.caching +
            result.savings.batch +
            result.savings.committed;

        expect(totalStepSavings).toBeCloseTo(
            result.currentCost - result.afterCommitted,
            8,
        );
    });

    it("handles a zero-cost workload", () => {
        const zeroWorkload: WorkloadLine = {
            ...sampleWorkload,
            requestsPerMonth: 0,
        };

        const report = calculateReport([zeroWorkload], models);

        expect(report.currentMonthly).toBe(0);
        expect(report.optimisedMonthly).toBe(0);
        expect(report.monthlySavings).toBe(0);
        expect(report.annualSavings).toBe(0);
    });

    it("throws an error when the current model is missing", () => {
        const invalidWorkload: WorkloadLine = {
            ...sampleWorkload,
            modelId: "missing-model",
        };

        expect(() =>
            calculateReport([invalidWorkload], models),
        ).toThrow("Model not found");
    });

    it("calculates annual savings correctly", () => {
        const report = calculateReport([sampleWorkload], models);

        expect(report.annualSavings).toBeCloseTo(
            report.monthlySavings * 12,
            8,
        );
    });
});