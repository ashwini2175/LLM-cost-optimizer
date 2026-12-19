
import type { Model, WorkloadLine } from "./types";

/**
 * Calculate the current monthly cost of one workload.
 * Model prices are expressed in USD per 1 million tokens.
 */
export function calculateMonthlyCost(
    line: WorkloadLine,
    model: Model
): number {
    const values = [
        line.requestsPerMonth,
        line.inputTokensPerRequest,
        line.outputTokensPerRequest,
        model.inputPerM,
        model.outputPerM,
    ];

    if (values.some((value) => !Number.isFinite(value) || value < 0)) {
        throw new Error("Requests, tokens and prices must be valid non-negative numbers.");
    }

    const totalInputTokens =
        line.requestsPerMonth * line.inputTokensPerRequest;

    const totalOutputTokens =
        line.requestsPerMonth * line.outputTokensPerRequest;

    const inputCost = (totalInputTokens / 1_000_000) * model.inputPerM;

    const outputCost = (totalOutputTokens / 1_000_000) * model.outputPerM;

    return inputCost + outputCost;
}

/**
 * Calculate the total monthly cost of multiple workloads.
 */
export function calculateTotalMonthlyCost(
    lines: WorkloadLine[],
    models: Model[]
): number {
    return lines.reduce((total, line) => {
        const model = models.find((item) => item.id === line.modelId);

        if (!model) {
            throw new Error(`Model not found: ${line.modelId}`);
        }

        return total + calculateMonthlyCost(line, model);
    }, 0);
}
