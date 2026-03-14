import { useState, useCallback } from "react";
import type { AnalysisResult, RoleId, ApiResponse } from "@/types";

interface UseAnalyzeState {
  isLoading: boolean;
  result: AnalysisResult | null;
  error: string | null;
  errorCode: string | null;
}

export function useAnalyze() {
  const [state, setState] = useState<UseAnalyzeState>({
    isLoading: false,
    result: null,
    error: null,
    errorCode: null,
  });

  const analyze = useCallback(async (githubUrl: string, role: RoleId) => {
    setState({ isLoading: true, result: null, error: null, errorCode: null });

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ githubUrl, role }),
      });

      const data = (await res.json()) as ApiResponse;

      if (!data.success) {
        setState({
          isLoading: false,
          result: null,
          error: data.error,
          errorCode: data.code,
        });
        return;
      }

      setState({
        isLoading: false,
        result: data.data,
        error: null,
        errorCode: null,
      });
    } catch {
      setState({
        isLoading: false,
        result: null,
        error: "Network error. Please check your connection and try again.",
        errorCode: "UNKNOWN",
      });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ isLoading: false, result: null, error: null, errorCode: null });
  }, []);

  return { ...state, analyze, reset };
}
