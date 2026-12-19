
export const METERLINE_COMMITTED_DISCOUNT = 0.20;

export interface CommittedResult {
    currentCost: number;
    optimizedCost: number;
    savings: number;
    discountRate: number;
    reason: string;
}

export function estimateCommittedSavings(
    monthlyCost: number,
): CommittedResult {
    if (!Number.isFinite(monthlyCost) || monthlyCost < 0) {
        throw new Error(
            "Monthly cost must be a valid non-negative number.",
        );
    }

    const discountRate = METERLINE_COMMITTED_DISCOUNT;

    const savings = monthlyCost * discountRate;

    const optimizedCost = monthlyCost - savings;

    return {
        currentCost: monthlyCost,
        optimizedCost,
        savings,
        discountRate,
        reason:
            `Meterline's assumed 20% committed-capacity discount ` +
            `could save $${savings.toFixed(2)} per month.`,
    };
}
