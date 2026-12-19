
import { describe, it, expect } from "vitest";

import {
    estimateCommittedSavings,
    METERLINE_COMMITTED_DISCOUNT,
} from "../engine/committed";

describe("Meterline Committed Capacity", () => {
    it("should apply a 20% discount", () => {
        const result = estimateCommittedSavings(1000);

        expect(result.optimizedCost).toBe(800);
        expect(result.savings).toBe(200);
    });

    it("should use the required 20% discount rate", () => {
        expect(METERLINE_COMMITTED_DISCOUNT).toBe(0.2);
    });

    it("should handle zero monthly cost", () => {
        const result = estimateCommittedSavings(0);

        expect(result.optimizedCost).toBe(0);
        expect(result.savings).toBe(0);
    });

    it("should handle decimal monthly costs", () => {
        const result = estimateCommittedSavings(125.5);

        expect(result.savings).toBeCloseTo(25.1);
        expect(result.optimizedCost).toBeCloseTo(100.4);
    });

    it("should reject negative monthly costs", () => {
        expect(() => estimateCommittedSavings(-100)).toThrow();
    });

    it("should reject invalid monthly costs", () => {
        expect(() => estimateCommittedSavings(Infinity)).toThrow();
        expect(() => estimateCommittedSavings(NaN)).toThrow();
    });
});
