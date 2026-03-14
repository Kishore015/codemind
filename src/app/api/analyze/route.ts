import { NextRequest, NextResponse } from "next/server";
import { parseGithubUrl, buildRepoContext, GithubError } from "@/lib/github";
import { analyzeRepoWithGemini } from "@/lib/gemini";
import type { AnalyzeRequest, ApiResponse } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function errorResponse(
  code: string,
  message: string,
  status: number,
): NextResponse<ApiResponse> {
  return NextResponse.json(
    { success: false, error: message, code } as ApiResponse,
    { status },
  );
}

export async function POST(
  req: NextRequest,
): Promise<NextResponse<ApiResponse>> {
  try {
    const body = (await req.json()) as Partial<AnalyzeRequest>;

    const { githubUrl, role } = body;

    if (!githubUrl || typeof githubUrl !== "string") {
      return errorResponse("INVALID_URL", "GitHub URL is required", 400);
    }

    if (!role || typeof role !== "string") {
      return errorResponse("INVALID_URL", "Role is required", 400);
    }

    const parsed = parseGithubUrl(githubUrl);
    if (!parsed) {
      return errorResponse(
        "INVALID_URL",
        "Invalid GitHub URL. Expected format: https://github.com/owner/repo",
        400,
      );
    }

    const repoContext = await buildRepoContext(parsed.owner, parsed.repo);

    const analysis = await analyzeRepoWithGemini(
      role as import("@/types").RoleId,
      repoContext.rawContext,
      repoContext.meta.fullName,
    );

    const response: ApiResponse = { success: true, data: analysis };

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": "no-store",
        "X-Token-Estimate": repoContext.tokenEstimate.toString(),
      },
    });
  } catch (error) {
    if (error instanceof GithubError) {
      const statusMap: Record<string, number> = {
        REPO_NOT_FOUND: 404,
        REPO_PRIVATE: 403,
        REPO_TOO_LARGE: 413,
        RATE_LIMITED: 429,
      };
      return errorResponse(
        error.code,
        error.message,
        statusMap[error.code] || 400,
      );
    }

    if (error instanceof Error) {
      if (error.message.includes("API_KEY")) {
        return errorResponse("AI_ERROR", "AI service configuration error", 500);
      }
      if (error.message.includes("quota") || error.message.includes("429")) {
        return errorResponse(
          "RATE_LIMITED",
          "AI service rate limit reached. Try again in a moment.",
          429,
        );
      }
    }

    console.error("[/api/analyze] Unhandled error:", error);
    return errorResponse(
      "UNKNOWN",
      "An unexpected error occurred. Please try again.",
      500,
    );
  }
}
