
import type { QualityTier, TaskType } from "./types";

/**
 * Maps each model ID to its estimated quality tier
 * for each supported task.
 *
 * Tier 1 = strongest
 * Tier 2 = suitable for many workloads
 * Tier 3 = basic
 *
 * IMPORTANT:
 * These are provisional demo assumptions, not
 * verified benchmark scores.
 */
export const modelQuality: Record<
    string,
    Partial<Record<TaskType, QualityTier>>
> = {
    "openai-gpt-6-luna": {
        chat: 2,
        classification: 1,
        summarisation: 2,
        code: 2,
        rag: 2,
        agentic: 2,
    },

    "openai-gpt-6-sol": {
        chat: 1,
        classification: 1,
        summarisation: 1,
        code: 1,
        rag: 1,
        agentic: 1,
    },

    "anthropic-claude-sonnet-5-5": {
        chat: 1,
        classification: 1,
        summarisation: 1,
        code: 1,
        rag: 1,
        agentic: 1,
    },

    "anthropic-claude-opus-5-5": {
        chat: 1,
        classification: 1,
        summarisation: 1,
        code: 1,
        rag: 1,
        agentic: 1,
    },

    "google-gemini-3-flash": {
        chat: 2,
        classification: 1,
        summarisation: 2,
        code: 2,
        rag: 2,
        agentic: 2,
    },

    "google-gemini-3-1-pro": {
        chat: 1,
        classification: 1,
        summarisation: 1,
        code: 1,
        rag: 1,
        agentic: 1,
    },

    "mistral-small-4": {
        chat: 2,
        classification: 2,
        summarisation: 2,
        code: 2,
        rag: 2,
        agentic: 2,
    },

    "mistral-large-4": {
        chat: 1,
        classification: 1,
        summarisation: 1,
        code: 1,
        rag: 1,
        agentic: 1,
    },

    "deepseek-flash": {
        chat: 2,
        classification: 2,
        summarisation: 2,
        code: 2,
        rag: 2,
        agentic: 2,
    },

    "deepseek-v4-pro": {
        chat: 1,
        classification: 1,
        summarisation: 1,
        code: 1,
        rag: 1,
        agentic: 1,
    },

    "groq-gpt-oss-20b": {
        chat: 2,
        classification: 2,
        summarisation: 2,
        code: 2,
        rag: 2,
        agentic: 2,
    },

    "groq-gpt-oss-120b": {
        chat: 1,
        classification: 1,
        summarisation: 1,
        code: 1,
        rag: 1,
        agentic: 1,
    },
};

/**
 * Returns the quality tier of a model for a particular task.
 */
export function getModelQuality(
    modelId: string,
    task: TaskType,
): QualityTier | undefined {
    return modelQuality[modelId]?.[task];
}

/**
 * Checks whether a model satisfies the user's quality requirement.
 */
export function meetsQualityRequirement(
    tier: QualityTier | undefined,
    requirement: "frontier" | "good_enough" | "cheapest",
): boolean {
    if (tier === undefined) {
        return false;
    }

    switch (requirement) {
        case "frontier":
            return tier === 1;

        case "good_enough":
            return tier <= 2;

        case "cheapest":
            return tier <= 3;
    }
}
