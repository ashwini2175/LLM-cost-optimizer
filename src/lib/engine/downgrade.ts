
import type { Model, WorkloadLine } from "./types";

import { calculateMonthlyCost } from "./cost";
import {
    meetsQualityRequirement,
    modelQuality,
} from "./quality";

export interface DowngradeResult {
    recommendedModelId: string;
    currentCost: number;
    recommendedCost: number;
    savings: number;
    reason: string;
}

export function recommendDowngrade(
    line: WorkloadLine,
    models: Model[],
    qualityMap: typeof modelQuality = modelQuality,
): DowngradeResult {
    // 1. Find the current model.
    const currentModel = models.find(
        (model) => model.id === line.modelId,
    );

    if (!currentModel) {
        throw new Error(`Current model not found: ${line.modelId}`);
    }

    // 2. Calculate the current monthly cost.
    const currentCost = calculateMonthlyCost(line, currentModel);

    // 3. Get the current model's quality for this task.
    const currentTier = qualityMap[currentModel.id]?.[line.task];

    // 4. Find suitable alternatives from the same provider.
    const candidates = models
        .filter((model) => {
            const sameProvider =
                model.provider === currentModel.provider;

            const candidateTier = qualityMap[model.id]?.[line.task];

            const acceptableQuality = meetsQualityRequirement(
                candidateTier,
                line.quality,
            );

            const notBetterThanCurrent =
                currentTier !== undefined &&
                candidateTier !== undefined &&
                candidateTier >= currentTier;

            return (
                sameProvider &&
                acceptableQuality &&
                notBetterThanCurrent
            );
        })
        // 5. Calculate candidate costs.
        .map((model) => ({
            model,
            cost: calculateMonthlyCost(line, model),
        }))
        // 6. Keep only cheaper alternatives.
        .filter((candidate) => candidate.cost < currentCost)
        .sort((a, b) => a.cost - b.cost);

    // 7. Keep the current model if no suitable alternative exists.
    if (candidates.length === 0) {
        return {
            recommendedModelId: currentModel.id,
            currentCost,
            recommendedCost: currentCost,
            savings: 0,
            reason:
                "No cheaper model from the same provider meets the selected quality requirement.",
        };
    }

    // 8. Select the cheapest suitable alternative.
    const bestCandidate = candidates[0];
    const savings = currentCost - bestCandidate.cost;

    return {
        recommendedModelId: bestCandidate.model.id,
        currentCost,
        recommendedCost: bestCandidate.cost,
        savings,
        reason:
            `Switching to ${bestCandidate.model.name} could save ` +
            `$${savings.toFixed(2)} per month while respecting your quality setting.`,
    };
}
