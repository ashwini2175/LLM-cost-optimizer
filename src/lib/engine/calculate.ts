
import type {
    Model,
    WorkloadLine,
    LineResult,
    Report,
} from "./types";

import { calculateMonthlyCost } from "./cost";
import { recommendDowngrade } from "./downgrade";
import { estimateCachingSavings } from "./caching";
import { estimateBatchSavings } from "./batch";
import { recommendRouting } from "./routing";
import { estimateCommittedSavings } from "./committed";

// Calculates all optimization steps for one workload.
function calculateLine(
    line: WorkloadLine,
    models: Model[],
): LineResult {
    // 1. Find the original model.
    const currentModel = models.find(
        (model) => model.id === line.modelId,
    );

    if (!currentModel) {
        throw new Error(`Model not found: ${line.modelId}`);
    }

    // 2. Calculate the original monthly cost.
    const currentCost = calculateMonthlyCost(line, currentModel);

    // 3. Get both model recommendations.
    const downgrade = recommendDowngrade(line, models);
    const routing = recommendRouting(line, models);

    // 4. Select the cheaper recommendation.
    const useRouting = routing.routedCost < downgrade.recommendedCost;

    const recommendedModelId = useRouting
        ? routing.recommendedModelId
        : downgrade.recommendedModelId;

    const afterModelSelection = useRouting
        ? routing.routedCost
        : downgrade.recommendedCost;

    const reason = useRouting
        ? routing.reason
        : downgrade.reason;

    // 5. Find the model we actually selected.
    const selectedModel = models.find(
        (model) => model.id === recommendedModelId,
    );

    if (!selectedModel) {
        throw new Error(
            `Recommended model not found: ${recommendedModelId}`,
        );
    }

    // Use the selected model for all remaining calculations.
    const selectedLine: WorkloadLine = {
        ...line,
        modelId: selectedModel.id,
    };

    // 6. Apply caching savings.
    const caching = estimateCachingSavings(
        selectedLine,
        selectedModel,
    );

    const afterCaching = Math.max(
        0,
        afterModelSelection - caching.savings,
    );

    // 7. Apply batch savings to the remaining cost.
    const batch = estimateBatchSavings(
        selectedLine,
        selectedModel,
    );

    const batchSavingsRate = batch.currentCost > 0
        ? batch.savings / batch.currentCost
        : 0;

    const afterBatch = afterCaching * (1 - batchSavingsRate);

    // 8. Apply the illustrative committed-capacity discount.
    const committed = estimateCommittedSavings(afterBatch);

    const afterCommitted = committed.optimizedCost;

    // 9. Return the complete result.
    return {
        lineId: line.id,
        currentCost,
        recommendedModelId,
        afterModelSelection,
        afterCaching,
        afterBatch,
        afterCommitted,
        savings: {
            modelSelection: currentCost - afterModelSelection,
            caching: afterModelSelection - afterCaching,
            batch: afterCaching - afterBatch,
            committed: afterBatch - afterCommitted,
        },
        reason,
    };
}

// Calculates the complete report for all workload lines.
export function calculateReport(
    lines: WorkloadLine[],
    models: Model[],
): Report {
    const results = lines.map((line) =>
        calculateLine(line, models),
    );

    const currentMonthly = results.reduce(
        (total, result) => total + result.currentCost,
        0,
    );

    const optimisedMonthly = results.reduce(
        (total, result) => total + result.afterCommitted,
        0,
    );

    const monthlySavings = currentMonthly - optimisedMonthly;

    return {
        lines: results,
        currentMonthly,
        optimisedMonthly,
        monthlySavings,
        annualSavings: monthlySavings * 12,
    };
}
