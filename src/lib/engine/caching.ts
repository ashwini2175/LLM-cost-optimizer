
import type { Model, WorkloadLine } from "./types";
import { calculateMonthlyCost } from "./cost";

export interface CachingResult {
    currentCost: number;
    optimizedCost: number;
    savings: number;
    cachedTokensPerMonth: number;
    reason: string;
}

export function estimateCachingSavings(
    line: WorkloadLine,
    model: Model,
): CachingResult {
    // 1. Calculate the original monthly cost.
    const currentCost = calculateMonthlyCost(line, model);

    // 2. Validate the repeated prompt percentage.
    if (
        !Number.isFinite(line.repeatedPrefixShare) ||
        line.repeatedPrefixShare < 0 ||
        line.repeatedPrefixShare > 1
    ) {
        throw new Error(
            "Repeated prefix share must be between 0 and 1.",
        );
    }

    // 3. Check whether the model supports prompt caching.
    if (model.cacheReadPerM === null) {
        return {
            currentCost,
            optimizedCost: currentCost,
            savings: 0,
            cachedTokensPerMonth: 0,
            reason: "This model does not have a configured cache-read price.",
        };
    }

    // 4. Calculate how many repeated tokens can be cached.
    const cachedTokensPerRequest =
        line.inputTokensPerRequest * line.repeatedPrefixShare;

    const cachedTokensPerMonth =
        cachedTokensPerRequest * line.requestsPerMonth;

    if (cachedTokensPerMonth === 0 || line.requestsPerMonth <= 1) {
        return {
            currentCost,
            optimizedCost: currentCost,
            savings: 0,
            cachedTokensPerMonth: 0,
            reason: "There are not enough repeated requests to estimate caching savings.",
        };
    }

    // 5. Separate repeated tokens from new input tokens.
    const uncachedTokensPerRequest =
        line.inputTokensPerRequest - cachedTokensPerRequest;

    const uncachedInputCost =
        (uncachedTokensPerRequest * line.requestsPerMonth / 1_000_000) *
        model.inputPerM;

    // 6. Assume one cache write per month.
    // If no separate write price is configured, use the normal input price.
    const cacheWritePrice =
        model.cacheWritePerM ?? model.inputPerM;

    const cacheWriteCost =
        (cachedTokensPerRequest / 1_000_000) *
        cacheWritePrice;

    // 7. Remaining requests read the cached prompt.
    const cacheReadCost =
        (
            cachedTokensPerRequest *
            (line.requestsPerMonth - 1) /
            1_000_000
        ) * model.cacheReadPerM;

    // 8. Output tokens are not affected by prompt caching.
    const outputCost =
        (
            line.outputTokensPerRequest *
            line.requestsPerMonth /
            1_000_000
        ) * model.outputPerM;

    // 9. Calculate the estimated optimized cost.
    const optimizedCost =
        uncachedInputCost +
        cacheWriteCost +
        cacheReadCost +
        outputCost;

    // 10. Calculate savings.
    const savings = Math.max(0, currentCost - optimizedCost);

    return {
        currentCost,
        optimizedCost,
        savings,
        cachedTokensPerMonth,
        reason:
            savings > 0
                ? `Caching could save approximately $${savings.toFixed(2)} per month.`
                : "Caching does not reduce the estimated monthly cost.",
    };
}
