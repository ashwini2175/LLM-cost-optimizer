
import type { Model, WorkloadLine } from "./types";
import type { QualityTier, TaskType } from "./types";
import { calculateMonthlyCost } from "./cost";
import { meetsQualityRequirement } from "./quality";
const testQualityMap: Record<
    string,
    Partial<Record<TaskType, QualityTier>>
> = {
    "flagship-model": {
        classification: 1,
    },
    "mid-model": {
        classification: 2,
    },
    "small-model": {
        classification: 3,
    },
};
export interface RoutingResult {
    currentModelId: string;
    recommendedModelId: string;
    currentCost: number;
    routedCost: number;
    savings: number;
    reason: string;
}

export function recommendRouting(
    line: WorkloadLine,
    models: Model[],
): RoutingResult {
    // Find the model currently used by this workload.
    const currentModel = models.find(
        (model) => model.id === line.modelId,
    );

    if (!currentModel) {
        throw new Error(`Model not found: ${line.modelId}`);
    }
    const currentCost = calculateMonthlyCost(line, currentModel);

    // Find cheaper alternatives from different providers.
    const candidates = models
        .filter((model) => {
            const isDifferentProvider =
                model.provider !== currentModel.provider;

            const qualityTier = testQualityMap[model.id]?.[line.task];

            const meetsQuality = meetsQualityRequirement(
                qualityTier,
                line.quality,
            );

            return isDifferentProvider && meetsQuality;
        })
        .map((model) => ({
            model,
            cost: calculateMonthlyCost(line, model),
        }))
        .filter((candidate) => candidate.cost < currentCost)
        .sort((a, b) => a.cost - b.cost);

    // If no suitable cheaper alternative exists, keep the current model.
    if (candidates.length === 0) {
        return {
            currentModelId: currentModel.id,
            recommendedModelId: currentModel.id,
            currentCost,
            routedCost: currentCost,
            savings: 0,
            reason:
                "No cheaper model from a different provider meets the selected quality requirement.",
        };
    }

    // Select the cheapest suitable alternative.
    const bestCandidate = candidates[0];

    const savings = currentCost - bestCandidate.cost;

    return {
        currentModelId: currentModel.id,
        recommendedModelId: bestCandidate.model.id,
        currentCost,
        routedCost: bestCandidate.cost,
        savings,
        reason:
            `Switching to ${bestCandidate.model.name} from ${bestCandidate.model.provider} could save $${savings.toFixed(2)} per month while meeting your quality requirement.`,
    };
}
