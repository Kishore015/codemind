import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildRolePrompt, SYSTEM_PROMPT } from "./prompts";
import type { AnalysisResult, RoleId } from "@/types";

function getGeminiClient(): GoogleGenerativeAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey)
    throw new Error("GEMINI_API_KEY environment variable is not set");
  return new GoogleGenerativeAI(apiKey);
}

function repairJson(text: string): string {
  // Strip markdown code fences if present
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
  if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
  if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
  return cleaned.trim();
}

export async function analyzeRepoWithGemini(
  role: RoleId,
  repoContext: string,
  repoName: string,
): Promise<AnalysisResult> {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 8192,
      responseMimeType: "application/json",
    },
  });

  const userPrompt = buildRolePrompt(role, repoContext, repoName);

  const result = await model.generateContent(userPrompt);
  const responseText = result.response.text();

  let parsed: AnalysisResult;
  try {
    parsed = JSON.parse(repairJson(responseText)) as AnalysisResult;
  } catch {
    throw new Error(
      `Gemini returned invalid JSON. Raw response length: ${responseText.length}`,
    );
  }

  // Validate required fields
  if (!parsed.sections || !Array.isArray(parsed.sections)) {
    throw new Error("Invalid response structure: missing sections array");
  }

  return {
    ...parsed,
    role,
    repoName,
    generatedAt: new Date().toISOString(),
  };
}
