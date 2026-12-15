
const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

async function analyzeProfile(profile = {}) {
    if (!process.env.GROQ_API_KEY) {
        throw new Error("GROQ_API_KEY is not configured on the server.");
    }

    try {
        const completion = await groq.chat.completions.create(
            {
                model: "openai/gpt-oss-20b",
                messages: [
                    {
                        role: "system",
                        content: `You are an expert university admissions advisor.
Analyze the student's profile and return a structured admissions assessment.

Your response MUST be valid JSON only, with no markdown or additional text.
Include useful, specific, and realistic recommendations based on the student's information.`
                    },
                    {
                        role: "user",
                        content: `Analyze this student profile:\n${JSON.stringify(profile)}`
                    }
                ],
                temperature: 0.2,
                max_tokens: 1500,
                response_format: {
                    type: "json_object"
                }
            },
            {
                signal: AbortSignal.timeout(30000)
            }
        );

        const content = completion.choices?.[0]?.message?.content;

        if (!content) {
            throw new Error("The AI returned an empty response.");
        }

        // Remove accidental Markdown code fences, if present.
        const cleanedContent = content
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/, "")
            .trim();

        // Validate that the response is valid JSON.
        const parsed = JSON.parse(cleanedContent);

        return JSON.stringify(parsed);

    } catch (error) {
        console.error("Profile analysis error:", error);

        if (error.name === "TimeoutError" || error.name === "AbortError") {
            throw new Error("AI analysis timed out. Please try again.");
        }

        if (error.status === 401) {
            throw new Error("AI authentication failed. Check the GROQ_API_KEY.");
        }

        if (error.status === 429) {
            throw new Error("AI rate limit reached. Please try again later.");
        }

        if (error instanceof SyntaxError) {
            throw new Error("The AI returned an invalid response. Please try again.");
        }

        throw new Error(error.message || "Profile analysis failed.");
    }
}

module.exports = { analyzeProfile };
