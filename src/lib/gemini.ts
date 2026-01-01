import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";

export interface GeneratedFile {
    path: string;
    content: string;
}

export interface GeneratedProject {
    projectName: string;
    files: GeneratedFile[];
}

const SYSTEM_PROMPT = `You are an expert full-stack developer. You are analyzing a Next.js project.

Your task is to modify the existing project or create new files based on the user's request.

IMPORTANT: You must respond with ONLY valid JSON in the following format (no markdown, no explanation):
{
  "projectName": "project-name-here",
  "files": [
    { "path": "src/app/page.tsx", "content": "..." },
    { "path": "package.json", "content": "..." }
  ]
}

Rules:
1. You will be provided with a list of existing files. Use this context.
2. Return ONLY the files that need to be created or modified. DO NOT return files that haven't changed.
3. If the user asks for a new project, assume we are starting from the provided template. Modify the template to fit the request.
4. Ensure the code is valid React/Next.js/TypeScript.
5. Use tailwindcss for styling (it is already set up in the template).

Return ONLY the JSON, nothing else.`;

// Models to try in order of preference
const MODELS = [
    "gemini-2.5-flash"
];

export async function generateProjectFromPrompt(
    prompt: string,
    apiKey: string,
    existingFiles: { path: string; content: string }[] = []
): Promise<GeneratedProject> {
    // Use v1beta explicitly if needed, but @google/genai usually handles it.
    // The error "models/gemini-1.5-flash is not found for API version v1beta" implies we might need to stick to models known to work or check the model string.
    // "gemini-1.5-flash" IS supported but maybe the SDK default version is strictly checking.
    // Let's stick to the 2.0 ones first which are definitely v1beta features usually.

    const ai = new GoogleGenAI({ apiKey });

    const config = {
        thinkingConfig: {
            includeThoughts: false, // We only need the final JSON
        },
        safetySettings: [
            {
                category: HarmCategory.HARM_CATEGORY_HARASSMENT,
                threshold: HarmBlockThreshold.BLOCK_NONE,
            },
            {
                category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
                threshold: HarmBlockThreshold.BLOCK_NONE,
            },
            {
                category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
                threshold: HarmBlockThreshold.BLOCK_NONE,
            },
            {
                category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
                threshold: HarmBlockThreshold.BLOCK_NONE,
            },
        ],
    };

    // Create a context string listing existing files (abbreviated content to save tokens if needed)
    const fileContext = existingFiles.map(f => `File: ${f.path}\nContent:\n${f.content.substring(0, 1000)}...`).join("\n\n");
    const fullPrompt = `${SYSTEM_PROMPT}\n\nEXISTING PROJECT CONTEXT:\n${fileContext}\n\nUSER REQUEST: ${prompt}`;

    let lastError: Error | null = null;

    for (const modelName of MODELS) {
        try {
            const contents = [
                {
                    role: "user",
                    parts: [{ text: fullPrompt }],
                },
            ];

            const result = await ai.models.generateContent({
                model: modelName,
                config,
                contents,
            });

            // Handle response text safely
            let responseText = "";
            if (typeof result.text === 'function') {
                responseText = (result as any).text();
            } else {
                responseText = (result as any).text;
            }

            if (!responseText && (result as any).candidates && (result as any).candidates.length > 0) {
                responseText = (result as any).candidates[0].content.parts[0].text;
            }

            if (!responseText) {
                throw new Error("Empty response from AI");
            }

            // Extract JSON from markdown code blocks if present
            let jsonText = responseText;
            const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
                jsonText = jsonMatch[1];
            }

            try {
                const parsed = JSON.parse(jsonText.trim());
                return parsed as GeneratedProject;
            } catch {
                // console.error(`Failed to parse response from ${modelName}:`, responseText);
                throw new Error("AI response was not valid JSON. Please try again.");
            }
        } catch (error: any) {
            console.warn(`Error on ${modelName}:`, error);
            lastError = error;

            if (
                error.message?.includes("429") ||
                error.message?.includes("quota") ||
                error.status === 429
            ) {
                // console.warn(`Rate limited on ${modelName}, trying next model...`);
                continue;
            }

            if (error.message?.includes("thinking")) {
                continue;
            }
        }
    }

    throw lastError || new Error("Failed to generate project. Please check your API key.");
}
