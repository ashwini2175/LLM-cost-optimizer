
import type { Model, WorkloadLine } from "./types";
import { calculateMonthlyCost } from "./cost";

export interface BatchResult {
    currentCost: number;
    optimizedCost: number;
    savings: number;
    batchableRequests: number;
    reason: string;
}

export function estimateBatchSavings(
    line: WorkloadLine,
    model: Model,
): BatchResult {
    // 1. Calculate the original monthly cost.
    const currentCost = calculateMonthlyCost(line, model);

    // 2. Validate the percentage of requests that can wait.
    if (
        !Number.isFinite(line.batchableShare) ||
        line.batchableShare < 0 ||
        line.batchableShare > 1
    ) {
        throw new Error(
            "Batchable share must be between 0 and 1.",
        );
    }

    // 3. Check whether the model has a configured batch discount.
    if (model.batchDiscount === null) {
        return {
            currentCost,
            optimizedCost: currentCost,
            savings: 0,
            batchableRequests: 0,
            reason: "Batch processing is not configured for this model.",
        };
    }

    // 4. Validate the discount.
    if (
        !Number.isFinite(model.batchDiscount) ||
        model.batchDiscount < 0 ||
        model.batchDiscount > 1
    ) {
        throw new Error("Batch discount must be between 0 and 1.");
    }

    // 5. Calculate how many requests can use batch processing.
    const batchableRequests =
        line.requestsPerMonth * line.batchableShare;

    if (batchableRequests === 0 || model.batchDiscount === 0) {
        return {
            currentCost,
            optimizedCost: currentCost,
            savings: 0,
            batchableRequests,
            reason: "No batch savings are available for this workload.",
        };
    }

    // 6. Calculate the portion of monthly cost eligible for batching.
    const batchableCost = currentCost * line.batchableShare;

    // 7. Apply the discount only to eligible requests.
    const savings = batchableCost * model.batchDiscount;

    // 8. Calculate the optimized monthly cost.
    const optimizedCost = currentCost - savings;

    return {
        currentCost,
        optimizedCost,
        savings,
        batchableRequests,
        reason:
            `Batch processing could save approximately $${savings.toFixed(2)} per month.`,
    };
}
