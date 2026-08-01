// services/sectionLLMExtractor.js

import { askLLM } from "./llm.js";

function normalizeArray(value) {
    if (!Array.isArray(value)) return [];

    return value
        .map((item) => {
            if (typeof item === "string") return item.trim();

            if (typeof item === "object") {
                return Object.values(item)
                    .filter(Boolean)
                    .join(", ");
            }

            return "";
        })
        .filter(Boolean);
}

export async function extractSection({
    sectionName,
    sectionContent,
    instructions,
    example = [],
}) {
    if (
        !sectionContent ||
        !Array.isArray(sectionContent) ||
        sectionContent.length === 0
    ) {
        return [];
    }

    const prompt = `
You are an expert ATS Resume Parser.

Your job is to extract ONLY the ${sectionName} section.

Rules:

${instructions}

Return ONLY valid JSON.

Example Output:

${JSON.stringify(example, null, 2)}

Resume ${sectionName} Section:

${sectionContent.join("\n")}

Remember:

- Return ONLY JSON.
- No markdown.
- No explanation.
- No extra text.
`;

    try {
        const response = await askLLM({
            prompt,
            model: "qwen2.5:14b"
        });
        const json = JSON.parse(response);

        return normalizeArray(json);
    } catch (err) {
        console.error(`${sectionName} extractor`, err);

        return [];
    }
}
