// services/llm.js

const OLLAMA_URL = "http://127.0.0.1:11434/api/generate";

const DEFAULT_MODEL = "qwen2.5:14b";

const DEFAULT_OPTIONS = {
    temperature: 0.1,
    top_p: 0.9,
    num_predict: 1024,
};

export async function askLLM({
    prompt,
    model = DEFAULT_MODEL,
    options = {},
}) {
    if (!prompt) {
        throw new Error("Prompt is required.");
    }

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 120000); // 2 minutes

    try {
        const response = await fetch(OLLAMA_URL, {
            method: "POST",
            signal: controller.signal,
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model,
                prompt,
                stream: false,
                options: {
                    ...DEFAULT_OPTIONS,
                    ...options,
                },
            }),
        });

        clearTimeout(timeout);

        if (!response.ok) {
            throw new Error(
                `Ollama request failed (${response.status})`
            );
        }

        const data = await response.json();

        let output = String(data.response || "").trim();

        // Remove markdown code fences
        output = output
            .replace(/^```json/i, "")
            .replace(/^```/i, "")
            .replace(/```$/i, "")
            .trim();

        return output;
    } catch (err) {
        clearTimeout(timeout);

        console.error("LLM Error:", err.message);

        throw err;
    }
}