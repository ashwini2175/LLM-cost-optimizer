
import type { Model } from "../engine/types";

// All prices are USD per 1 million tokens.
// These are standard text-token prices, not special priority rates.

export const models: Model[] = [
    // -------------------------
    // OpenAI
    // -------------------------
    {
        id: "openai-gpt-6-luna",
        provider: "openai",
        name: "GPT-6 Luna",
        size: "small",
        inputPerM: 0.1,
        outputPerM: 0.5,
        cacheReadPerM: 0.01,
        cacheWritePerM: 0.125,
        batchDiscount: 0.5,
    },
    {
        id: "openai-gpt-6-sol",
        provider: "openai",
        name: "GPT-6 Sol",
        size: "flagship",
        inputPerM: 2,
        outputPerM: 10,
        cacheReadPerM: 0.1,
        cacheWritePerM: 2.5,
        batchDiscount: 0.5,
    },

    // -------------------------
    // Anthropic
    // -------------------------
    {
        id: "anthropic-claude-sonnet-5-5",
        provider: "anthropic",
        name: "Claude Sonnet 5.5",
        size: "mid",
        inputPerM: 2,
        outputPerM: 10,
        cacheReadPerM: 0.1,
        cacheWritePerM: 2.5,
        batchDiscount: null,
    },
    {
        id: "anthropic-claude-opus-5-5",
        provider: "anthropic",
        name: "Claude Opus 5.5",
        size: "flagship",
        inputPerM: 4,
        outputPerM: 20,
        cacheReadPerM: 0.2,
        cacheWritePerM: 5,
        batchDiscount: null,
    },

    // -------------------------
    // Google
    // -------------------------
    {
        id: "google-gemini-3-flash",
        provider: "google",
        name: "Gemini 3 Flash Preview",
        size: "small",
        inputPerM: 0.5,
        outputPerM: 3,
        cacheReadPerM: 0.05,
        cacheWritePerM: null,
        batchDiscount: 0.5,
    },
    {
        id: "google-gemini-3-1-pro",
        provider: "google",
        name: "Gemini 3.1 Pro Preview",
        size: "flagship",
        inputPerM: 2,
        outputPerM: 12,
        cacheReadPerM: 0.2,
        cacheWritePerM: null,
        batchDiscount: 0.5,
    },

    // -------------------------
    // Mistral
    // -------------------------
    {
        id: "mistral-small-4",
        provider: "mistral",
        name: "Mistral Small 4",
        size: "small",
        inputPerM: 0.15,
        outputPerM: 0.6,
        cacheReadPerM: 0.015,
        cacheWritePerM: null,
        batchDiscount: null,
    },
    {
        id: "mistral-large-4",
        provider: "mistral",
        name: "Mistral Large 4",
        size: "flagship",
        inputPerM: 0.7,
        outputPerM: 2.1,
        cacheReadPerM: 0.07,
        cacheWritePerM: null,
        batchDiscount: null,
    },

    // -------------------------
    // DeepSeek
    // -------------------------
    {
        id: "deepseek-flash",
        provider: "deepseek",
        name: "DeepSeek Flash",
        size: "small",
        inputPerM: 0.3,
        outputPerM: 1.2,
        cacheReadPerM: 0.006,
        cacheWritePerM: null,
        batchDiscount: null,
    },
    {
        id: "deepseek-v4-pro",
        provider: "deepseek",
        name: "DeepSeek V4 Pro",
        size: "flagship",
        inputPerM: 1.32,
        outputPerM: 3.96,
        cacheReadPerM: 0.044,
        cacheWritePerM: null,
        batchDiscount: null,
    },

    // -------------------------
    // Groq
    // -------------------------
    {
        id: "groq-gpt-oss-20b",
        provider: "groq",
        name: "GPT-OSS 20B (Groq)",
        size: "small",
        inputPerM: 0.17,
        outputPerM: 0.36,
        cacheReadPerM: null,
        cacheWritePerM: null,
        batchDiscount: 0.5,
    },
    {
        id: "groq-gpt-oss-120b",
        provider: "groq",
        name: "GPT-OSS 120B (Groq)",
        size: "flagship",
        inputPerM: 0.33,
        outputPerM: 0.71,
        cacheReadPerM: null,
        cacheWritePerM: null,
        batchDiscount: 0.5,
    },
];
